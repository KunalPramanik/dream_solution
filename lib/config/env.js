import { z } from "zod";

const isProduction = process.env.NODE_ENV === "production";
const isTest = process.env.NODE_ENV === "test";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3005),
  AUTH_SECRET: z.string().min(
    isProduction ? 32 : 16,
    isProduction
      ? "AUTH_SECRET must be at least 32 characters in production."
      : "AUTH_SECRET must be configured."
  ),
  CRON_SECRET: z.string().default("ds-dev-cron-secret"),
  DATA_DIR: z.string().default("./data"),
  STORAGE_DIR: z.string().default("./data/storage"),
  STORAGE_ENCRYPTION_KEY: z.string().min(32, "STORAGE_ENCRYPTION_KEY must be at least 32 characters.").default("ds-dev-storage-encryption-key-32c-secret!"),
  OWNER_EMAIL: z.string().email().default("owner@dreamsolutions.in"),
  OWNER_PHONE: z.string().default("919832000000"),
  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  PORTAL_BASE_PATH: z.string().default("/p-8f3k2x9q"),
  NEXT_PUBLIC_SITE_URL: z.string().default("http://localhost:3005"),
});

function parseEnv() {
  const rawAuthSecret =
    process.env.AUTH_SECRET ||
    process.env.JWT_SECRET ||
    (!isProduction ? "ds-dev-auth-secret-for-local-testing-only-32c" : undefined);

  const raw = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: process.env.PORT,
    AUTH_SECRET: rawAuthSecret,
    CRON_SECRET: process.env.CRON_SECRET || (!isProduction ? "ds-dev-cron-secret" : undefined),
    DATA_DIR: process.env.DATA_DIR || "./data",
    STORAGE_DIR: process.env.STORAGE_DIR || "./data/storage",
    STORAGE_ENCRYPTION_KEY: process.env.STORAGE_ENCRYPTION_KEY || (!isProduction ? "ds-dev-storage-encryption-key-32c-secret!" : undefined),
    OWNER_EMAIL: process.env.OWNER_EMAIL || "owner@dreamsolutions.in",
    OWNER_PHONE: process.env.OWNER_PHONE || "919832000000",
    DATABASE_URL: process.env.DATABASE_URL,
    REDIS_URL: process.env.REDIS_URL,
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: process.env.RAZORPAY_WEBHOOK_SECRET,
    PORTAL_BASE_PATH: process.env.PORTAL_BASE_PATH || "/p-8f3k2x9q",
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3005",
  };

  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    const message = `[FATAL] Environment configuration validation failed:\n${issues}`;
    if (isProduction) {
      throw new Error(message);
    } else {
      console.warn(message);
    }
    // Return best-effort in non-production
    return raw;
  }

  return parsed.data;
}

export const env = parseEnv();
export default env;
