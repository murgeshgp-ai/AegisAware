import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env } from '../config/env.js';

const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
const PRIMARY_TIMEOUT_MS = 8000;
const FALLBACK_TIMEOUT_MS = 15000;

const aiDebriefSchema = z.object({
  summary: z.string().min(1).max(1200),
  socialEngineeringCues: z.array(z.string().max(240)).max(6).default([]),
  recommendedActions: z.array(z.string().max(240)).min(1).max(5),
});

const RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    summary: {
      type: 'string',
      description:
        'Concise 2-3 sentence cybersecurity awareness explanation of the observed URL/context indicators. Never claim the URL is safe.',
    },
    socialEngineeringCues: {
      type: 'array',
      items: { type: 'string' },
      description: 'Observed deception or urgency cues from the URL structure or message context.',
    },
    recommendedActions: {
      type: 'array',
      items: { type: 'string' },
      description: 'Concrete, non-destructive verification steps the user should take.',
    },
  },
  required: ['summary', 'socialEngineeringCues', 'recommendedActions'],
};

const SYSTEM_INSTRUCTION = [
  'You are a cybersecurity analyst for AegisAware, an academic security awareness platform.',
  'Explain the technical URL inspection findings and any user-provided message context clearly for students and community members.',
  'STRICT RULES:',
  '1. Never claim or imply that a URL is "safe", "legitimate", or "harmless" just because no technical flags were detected.',
  '2. Base your analysis strictly on the provided technical signals and message text. Do not invent WHOIS dates, reputation scores, or external blocklist hits that were not provided.',
  '3. Highlight social engineering lures (artificial urgency, brand impersonation, credential harvesting) when present.',
].join('\n');

let cachedClient = null;

export function isGeminiConfigured() {
  return Boolean(env.GEMINI_API_KEY);
}

function getClient() {
  if (!isGeminiConfigured()) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }
  return cachedClient;
}

function getModelCandidates() {
  return [...new Set([env.GEMINI_MODEL, ...FALLBACK_MODELS].filter(Boolean))];
}

function isNonRetryableAuthOrInputError(error) {
  const status = error?.status || error?.statusCode;
  return status === 400 || status === 401 || status === 403;
}

function extractResponseText(interaction) {
  if (interaction?.output_text && interaction.output_text.trim()) {
    return interaction.output_text.trim();
  }

  if (Array.isArray(interaction?.steps)) {
    for (let i = interaction.steps.length - 1; i >= 0; i -= 1) {
      const step = interaction.steps[i];
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        const text = step.content
          .filter((part) => part?.type === 'text' && typeof part.text === 'string')
          .map((part) => part.text)
          .join('');
        if (text.trim()) {
          return text.trim();
        }
      }
    }
  }

  return '';
}

function stripJsonCodeFence(text) {
  const trimmed = text.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
  }
  return trimmed;
}

async function runInteractionForModel(client, model, promptText, timeoutMs) {
  return client.interactions.create(
    {
      model,
      input: promptText,
      system_instruction: SYSTEM_INSTRUCTION,
      store: false,
      generation_config: {
        thinking_level: 'low',
        max_output_tokens: 900,
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: RESPONSE_JSON_SCHEMA,
      },
    },
    {
      timeout_ms: timeoutMs,
      retries: { strategy: 'none' },
    },
  );
}

export async function explainPhishingIndicators({
  normalizedUrl,
  hostname,
  verdict,
  findings,
  dnsSummary,
  redirectChain,
  contextText,
}) {
  const client = getClient();
  if (!client) {
    return {
      available: false,
      reason:
        'GEMINI_API_KEY is not configured in backend/.env. Showing deterministic technical inspection only.',
    };
  }

  const sanitizedInput = JSON.stringify(
    {
      normalizedUrl,
      hostname,
      verdict,
      findings: findings.map((f) => ({
        severity: f.severity,
        code: f.code,
        title: f.title,
        detail: f.detail,
      })),
      dnsSummary,
      redirectChain,
      userMessageContext: contextText ? contextText.slice(0, 1500) : null,
    },
    null,
    2,
  );

  const promptText = `Analyze these sanitized URL inspection results and optional suspicious message context:\n\n${sanitizedInput}`;

  const candidates = getModelCandidates();
  let activeModel = null;
  let interaction = null;
  let lastError = null;

  for (let i = 0; i < candidates.length; i += 1) {
    const candidateModel = candidates[i];
    const timeoutMs = i === 0 ? PRIMARY_TIMEOUT_MS : FALLBACK_TIMEOUT_MS;

    try {
      interaction = await runInteractionForModel(client, candidateModel, promptText, timeoutMs);
      activeModel = candidateModel;
      break;
    } catch (error) {
      lastError = error;
      if (isNonRetryableAuthOrInputError(error)) {
        break;
      }
    }
  }

  if (!interaction || !activeModel) {
    const message = lastError?.message || 'Gemini request failed.';
    return {
      available: false,
      reason: `Gemini explanation unavailable: ${message}`,
    };
  }

  const rawText = extractResponseText(interaction);
  if (!rawText) {
    return {
      available: false,
      reason: 'Gemini returned an empty response.',
    };
  }

  try {
    const parsedJson = JSON.parse(stripJsonCodeFence(rawText));
    const validated = aiDebriefSchema.parse(parsedJson);
    return {
      available: true,
      model: activeModel,
      summary: validated.summary,
      socialEngineeringCues: validated.socialEngineeringCues,
      recommendedActions: validated.recommendedActions,
    };
  } catch {
    return {
      available: false,
      reason: 'Gemini response did not match the expected structured format.',
    };
  }
}
