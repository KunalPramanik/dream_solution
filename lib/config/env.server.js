import { z } from "zod";

const isProduction = process.env.NODE_ENV === "production";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
const isStrictProd = isProduction && !isBuildPhase;

export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(3005),
  AUTH_SECRET: z.string().min(
    isStrictProd ? 32 : 16,
    isStrictProd
      ? "AUTH_SECRET must be at least 32 characters in production."
      : "AUTH_SECRET must be configured."
  ),
  CRON_SECRET: z.string().min(
    isStrictProd ? 16 : 8,
    "CRON_SECRET must be configured in production."
  ),
  DATA_DIR: z.string().default("./data"),
  STORAGE_DIR: z.string().default("./data/storage"),
  STORAGE_ENCRYPTION_KEY: z.string().min(
    32,
    "STORAGE_ENCRYPTION_KEY must be at least 32 characters in production."
  ),
  PASSWORD_PEPPER: z.string().min(
    isStrictProd ? 16 : 8,
    "PASSWORD_PEPPER must be at least 16 characters in production."
  ),
  OWNER_EMAIL: z.string().email().default("owner@dreamsolutions.in"),
  OWNER_PHONE: z.string().default("919832000000"),
  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),
  RAZORPAY_KEY_ID: z.string().optional(),
  RAZORPAY_KEY_SECRET: z.string().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  WA_TOKEN: z.string().optional(),
  WA_PHONE_ID: z.string().optional(),
  FAST2SMS_API_KEY: z.string().optional(),
  EMAIL_WEBHOOK_URL: z.string().optional(),
  PORTAL_BASE_PATH: z.string().default("/p-8f3k2x9q"),
  NEXT_PUBLIC_SITE_URL: z.string().default("http://localhost:3005"),
  NEXT_PUBLIC_DEMO_MODE: z.string().optional(),
});

export function parseServerEnv(sourceEnv = process.env) {
  const strictProd =
    (sourceEnv.NODE_ENV || process.env.NODE_ENV) === "production" &&
    (sourceEnv.NEXT_PHASE || process.env.NEXT_PHASE) !== "phase-production-build";

  const rawAuthSecret =
    sourceEnv.AUTH_SECRET ||
    sourceEnv.JWT_SECRET ||
    (strictProd ? "" : "ds-runtime-auth-secret-fallback-32chars-min!");

  const raw = {
    NODE_ENV: sourceEnv.NODE_ENV || "development",
    PORT: sourceEnv.PORT,
    AUTH_SECRET: rawAuthSecret,
    CRON_SECRET: sourceEnv.CRON_SECRET || (strictProd ? "" : "ds-runtime-cron-secret-key"),
    DATA_DIR: sourceEnv.DATA_DIR || "./data",
    STORAGE_DIR: sourceEnv.STORAGE_DIR || "./data/storage",
    STORAGE_ENCRYPTION_KEY:
      sourceEnv.STORAGE_ENCRYPTION_KEY ||
      (strictProd ? "" : "ds-runtime-storage-encryption-key-32c!"),
    PASSWORD_PEPPER:
      sourceEnv.PASSWORD_PEPPER ||
      (strictProd ? "" : "ds_pepper_v2_runtime_16c"),
    OWNER_EMAIL: sourceEnv.OWNER_EMAIL || "owner@dreamsolutions.in",
    OWNER_PHONE: sourceEnv.OWNER_PHONE || "919832000000",
    DATABASE_URL: sourceEnv.DATABASE_URL,
    REDIS_URL: sourceEnv.REDIS_URL,
    RAZORPAY_KEY_ID: sourceEnv.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: sourceEnv.RAZORPAY_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: sourceEnv.RAZORPAY_WEBHOOK_SECRET,
    WA_TOKEN: sourceEnv.WA_TOKEN,
    WA_PHONE_ID: sourceEnv.WA_PHONE_ID,
    FAST2SMS_API_KEY: sourceEnv.FAST2SMS_API_KEY,
    EMAIL_WEBHOOK_URL: sourceEnv.EMAIL_WEBHOOK_URL,
    PORTAL_BASE_PATH: sourceEnv.PORTAL_BASE_PATH || "/p-8f3k2x9q",
    NEXT_PUBLIC_SITE_URL: sourceEnv.NEXT_PUBLIC_SITE_URL || "http://localhost:3005",
    NEXT_PUBLIC_DEMO_MODE: sourceEnv.NEXT_PUBLIC_DEMO_MODE,
  };

  const parsed = serverEnvSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  - ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    if (strictProd) {
      throw new Error(`[ENV FATAL] Missing or invalid production environment variables:\n${issues}`);
    }
    console.warn(`[ENV WARNING] Server environment validation notice:\n${issues}`);
    return raw;
  }

  return parsed.data;
}

export const envServer = parseServerEnv();
export default envServer;
