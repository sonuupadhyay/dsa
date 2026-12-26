import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { z } from 'zod';

const nodeEnv = process.env.NODE_ENV || 'development';
const envFileCandidates = [
  path.resolve(process.cwd(), `.env.${nodeEnv}`),
  path.resolve(process.cwd(), '.env'),
];

for (const candidate of envFileCandidates) {
  if (fs.existsSync(candidate)) {
    dotenv.config({ path: candidate });
    break;
  }
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  TEST_MONGODB_URI: z.string().optional(),
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  ADMIN_URL: z.string().optional(),
  DSA_URL: z.string().optional(),
  LENDER_URL: z.string().optional(),
  COOKIE_DOMAIN: z.string().optional(),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  OTP_PROVIDER: z.enum(['unconfigured', 'smtp', 'webhook', 'local_log']).default('unconfigured'),
  OTP_EXPIRY_MINUTES: z.coerce.number().int().min(1).max(60).default(10),
  OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().min(10).max(600).default(60),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(5),
  SMS_WEBHOOK_URL: z.string().optional(),
  SMS_API_KEY: z.string().optional(),
  SMS_SENDER_ID: z.string().default('NSCFIN'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().optional(),
  SMTP_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().optional(),
  MAX_LOGIN_ATTEMPTS: z.coerce.number().int().min(3).max(20).default(5),
  LOGIN_LOCK_MINUTES: z.coerce.number().int().min(1).max(120).default(15),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),
  TERMS_VERSION: z.string().default('2026.1'),
  PRIVACY_VERSION: z.string().default('2026.1'),
  DATA_SHARING_CONSENT_VERSION: z.string().default('2026.1'),
  MARKETING_CONSENT_VERSION: z.string().default('2026.1'),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  const details = parsed.error.issues
    .map((i: z.ZodIssue) => `${i.path.join('.')}: ${i.message}`)
    .join('; ');
  throw new Error(`Invalid environment configuration: ${details}`);
}

if (parsed.data.NODE_ENV === 'production' && parsed.data.OTP_PROVIDER === 'local_log') {
  throw new Error('OTP_PROVIDER=local_log is strictly forbidden in production.');
}

export const env = parsed.data;

const PRODUCTION_FRONTEND_ORIGINS = [
  'https://client-vert-six-66.vercel.app',
  'https://client-qppooap9e-sonu-dc54.vercel.app',
];

// Strictly allow preview deployments belonging to THIS Vercel project only
const PROJECT_VERCEL_PREVIEW_REGEX = /^https:\/\/client-[a-z0-9-]+-sonu-dc54\.vercel\.app$/i;

export const allowedOrigins = Array.from(
  new Set(
    [
      ...PRODUCTION_FRONTEND_ORIGINS,
      env.FRONTEND_URL,
      env.ADMIN_URL,
      env.DSA_URL,
      env.LENDER_URL,
    ]
      .filter((v): v is string => Boolean(v && v.trim()))
      .flatMap((v) => v.split(',').map((s) => s.trim().replace(/\/+$/, '')))
      .filter(Boolean)
  )
);

export function isOriginAllowed(origin: string): boolean {
  const normalized = origin.replace(/\/+$/, '');
  if (allowedOrigins.includes(normalized)) return true;
  if (PROJECT_VERCEL_PREVIEW_REGEX.test(normalized)) return true;
  if (env.NODE_ENV !== 'production' && /^http:\/\/localhost:\d+$/.test(normalized)) {
    return true;
  }
  return false;
}
