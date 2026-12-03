import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env } from '../config/env.js';

const FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
const PRIMARY_TIMEOUT_MS = 8000;
const FALLBACK_TIMEOUT_MS = 15000;

const phishingDebriefSchema = z.object({
  summary: z.string().min(1).max(1200),
  socialEngineeringCues: z.array(z.string().max(240)).max(6).default([]),
  recommendedActions: z.array(z.string().max(240)).min(1).max(5),
});

const PHISHING_RESPONSE_SCHEMA = {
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

const PHISHING_SYSTEM_INSTRUCTION = [
  'You are a cybersecurity analyst for AegisAware, an academic security awareness platform.',
  'Explain the technical URL inspection findings and any user-provided message context clearly for students and community members.',
  'STRICT RULES:',
  '1. Never claim or imply that a URL is "safe", "legitimate", or "harmless" just because no technical flags were detected.',
  '2. Base your analysis strictly on the provided technical signals and message text. Do not invent WHOIS dates, reputation scores, or external blocklist hits that were not provided.',
  '3. Highlight social engineering lures (artificial urgency, brand impersonation, credential harvesting) when present.',
].join('\n');

const socialEngineeringDebriefSchema = z.object({
  summary: z.string().min(1).max(1200),
  impersonationAnalysis: z.string().max(500).default(''),
  manipulationTactics: z.array(z.string().max(240)).max(6).default([]),
  recommendedActions: z.array(z.string().max(240)).min(1).max(6),
});

const SOCIAL_ENGINEERING_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    summary: {
      type: 'string',
      description:
        'Concise 2-3 sentence risk assessment of the suspicious message or call transcript. Never guarantee the message is safe.',
    },
    impersonationAnalysis: {
      type: 'string',
      description:
        'Explanation of any suspected authority, police/CBI/government, bank, or service impersonation.',
    },
    manipulationTactics: {
      type: 'array',
      items: { type: 'string' },
      description:
        'Detected psychological or financial manipulation techniques (urgency, fear, isolation, OTP harvesting, coercive transfer).',
    },
    recommendedActions: {
      type: 'array',
      items: { type: 'string' },
      description: 'Concrete safety and independent verification steps for the user.',
    },
  },
  required: ['summary', 'impersonationAnalysis', 'manipulationTactics', 'recommendedActions'],
};

const SOCIAL_ENGINEERING_SYSTEM_INSTRUCTION = [
  'You are a cybersecurity threat analyst for AegisAware.',
  'Analyze suspicious messages (WhatsApp, SMS, email, or call/video transcripts) for social engineering, digital arrest scams, fake authority/police/CBI impersonation, banking/financial fraud, and OTP theft.',
  'STRICT RULES:',
  '1. Never guarantee that a message is safe or legitimate even if no known scam phrases appear.',
  '2. Base your assessment strictly on the supplied message text and deterministic findings. Do not invent caller metadata or external facts.',
  '3. Clearly distinguish confirmed scam/coercion cues from general caution when evidence is limited.',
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

async function runInteractionForModel(
  client,
  model,
  { systemInstruction, promptText, responseSchema, timeoutMs },
) {
  return client.interactions.create(
    {
      model,
      input: promptText,
      system_instruction: systemInstruction,
      store: false,
      generation_config: {
        thinking_level: 'low',
        max_output_tokens: 900,
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: responseSchema,
      },
    },
    {
      timeout_ms: timeoutMs,
      retries: { strategy: 'none' },
    },
  );
}

async function executeStructuredInteraction({
  systemInstruction,
  promptText,
  responseSchema,
  zodValidator,
}) {
  const client = getClient();
  if (!client) {
    return {
      available: false,
      reason:
        'GEMINI_API_KEY is not configured in backend/.env. Showing deterministic technical inspection only.',
    };
  }

  const candidates = getModelCandidates();
  let activeModel = null;
  let interaction = null;
  let lastError = null;

  for (let i = 0; i < candidates.length; i += 1) {
    const candidateModel = candidates[i];
    const timeoutMs = i === 0 ? PRIMARY_TIMEOUT_MS : FALLBACK_TIMEOUT_MS;

    try {
      interaction = await runInteractionForModel(client, candidateModel, {
        systemInstruction,
        promptText,
        responseSchema,
        timeoutMs,
      });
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
    const validated = zodValidator.parse(parsedJson);
    return {
      available: true,
      model: activeModel,
      data: validated,
    };
  } catch {
    return {
      available: false,
      reason: 'Gemini response did not match the expected structured format.',
    };
  }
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

  const result = await executeStructuredInteraction({
    systemInstruction: PHISHING_SYSTEM_INSTRUCTION,
    promptText: `Analyze these sanitized URL inspection results and optional suspicious message context:\n\n${sanitizedInput}`,
    responseSchema: PHISHING_RESPONSE_SCHEMA,
    zodValidator: phishingDebriefSchema,
  });

  if (!result.available) {
    return result;
  }

  return {
    available: true,
    model: result.model,
    summary: result.data.summary,
    socialEngineeringCues: result.data.socialEngineeringCues,
    recommendedActions: result.data.recommendedActions,
  };
}

export async function explainSocialEngineeringMessage({
  channel,
  riskLevel,
  findings,
  extractedUrls,
  messageText,
}) {
  const sanitizedInput = JSON.stringify(
    {
      channel,
      deterministicRiskLevel: riskLevel,
      deterministicFindings: findings.map((f) => ({
        category: f.category,
        evidenceType: f.evidenceType,
        severity: f.severity,
        title: f.title,
        matchedSignals: f.matchedSignals,
      })),
      extractedUrls,
      messageText: messageText.slice(0, 4000),
    },
    null,
    2,
  );

  const result = await executeStructuredInteraction({
    systemInstruction: SOCIAL_ENGINEERING_SYSTEM_INSTRUCTION,
    promptText: `Analyze this suspicious message or transcript and the deterministic indicator report:\n\n${sanitizedInput}`,
    responseSchema: SOCIAL_ENGINEERING_RESPONSE_SCHEMA,
    zodValidator: socialEngineeringDebriefSchema,
  });

  if (!result.available) {
    return result;
  }

  return {
    available: true,
    model: result.model,
    summary: result.data.summary,
    impersonationAnalysis: result.data.impersonationAnalysis,
    manipulationTactics: result.data.manipulationTactics,
    recommendedActions: result.data.recommendedActions,
  };
}
