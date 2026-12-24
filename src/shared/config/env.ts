import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const optional = z.string().min(1).optional();

export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    REDIS_URL: z.url(),
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url(),
    PASSKEY_RP_ID: z.string().min(1),
    ADMIN_EMAILS: optional,
    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,
    LINKEDIN_CLIENT_ID: optional,
    LINKEDIN_CLIENT_SECRET: optional,
    EMAIL_PROVIDER: z.enum(["smtp", "resend", "ses"]),
    EMAIL_FROM: z.string().min(3),
    SMTP_URL: z.url().optional(),
    RESEND_API_KEY: optional,
    AWS_SES_REGION: optional,
    AWS_SES_ACCESS_KEY_ID: optional,
    AWS_SES_SECRET_ACCESS_KEY: optional,
    S3_ENDPOINT: z.url(),
    S3_REGION: z.string().min(1),
    S3_BUCKET: z.string().min(1),
    S3_ACCESS_KEY_ID: z.string().min(1),
    S3_SECRET_ACCESS_KEY: z.string().min(1),
    STRIPE_SECRET_KEY: optional,
    STRIPE_WEBHOOK_SECRET: optional,
    STRIPE_PRICE_PRO_MONTHLY: optional,
    WOOVI_APP_ID: optional,
    WOOVI_WEBHOOK_SECRET: optional,
    WOOVI_API_URL: z.url().default("https://api.woovi-sandbox.com"),
    PRO_PIX_PRICE_CENTS: z.coerce.number().int().positive().default(2990),
    // E2E only: many sign-ups from one IP would hit the auth rate limit.
    DISABLE_RATE_LIMIT: z.enum(["0", "1"]).default("0"),
    PRO_PIX_DAYS: z.coerce.number().int().positive().default(30),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.url(),
    NEXT_PUBLIC_APP_NAME: z.string().min(1),
    NEXT_PUBLIC_SENTRY_DSN: optional,
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  },
  emptyStringAsUndefined: true,
  // Unit tests import modules that read env without a full .env.
  skipValidation: process.env.SKIP_ENV_VALIDATION === "1",
});

export const features = {
  google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  linkedin: Boolean(env.LINKEDIN_CLIENT_ID && env.LINKEDIN_CLIENT_SECRET),
  stripe: Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET && env.STRIPE_PRICE_PRO_MONTHLY),
  woovi: Boolean(env.WOOVI_APP_ID),
} as const;
