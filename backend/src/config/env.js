import 'dotenv/config';
import { z } from 'zod';

function parseCorsOrigins(rawValue) {
  const origins = String(rawValue || '')
    .split(',')
    .map((item) => item.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  for (const origin of origins) {
    let parsedUrl;
    try {
      parsedUrl = new URL(origin);
    } catch {
      return null;
    }
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return null;
    }
  }

  return origins;
}

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CORS_ORIGIN: z
    .string()
    .trim()
    .default('http://localhost:5173')
    .refine((val) => {
      const list = parseCorsOrigins(val);
      return Array.isArray(list) && list.length > 0;
    }, 'CORS_ORIGIN must contain one or more valid http(s) origins separated by commas.'),
  FIREBASE_PROJECT_ID: z.string().trim().min(1).default('aegisaware'),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().trim().optional().default(''),
  FIREBASE_SERVICE_ACCOUNT_JSON: z.string().trim().optional().default(''),
  GEMINI_API_KEY: z.string().trim().optional().default(''),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-3.8-flash'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');
  throw new Error(`Invalid backend environment configuration: ${formatted}`);
}

export const env = {
  ...parsed.data,
  ALLOWED_CORS_ORIGINS: parseCorsOrigins(parsed.data.CORS_ORIGIN),
};
