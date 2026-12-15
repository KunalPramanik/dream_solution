import { z } from "zod";

export const testEnvSchema = z.object({
  NODE_ENV: z.literal("test").or(z.string()).default("test"),
  AUTH_SECRET: z.string().min(16).default("ds-test-auth-secret-key-32-chars-min"),
  CRON_SECRET: z.string().min(8).default("ds-test-cron-secret"),
  STORAGE_ENCRYPTION_KEY: z.string().min(32).default("ds-test-storage-encryption-key-32c!!"),
  PASSWORD_PEPPER: z.string().min(8).default("ds_test_pepper_16c"),
  IS_TEST_SUITE: z.string().default("true"),
});

export const envTest = testEnvSchema.parse({
  NODE_ENV: process.env.NODE_ENV || "test",
  AUTH_SECRET: process.env.AUTH_SECRET || "ds-test-auth-secret-key-32-chars-min",
  CRON_SECRET: process.env.CRON_SECRET || "ds-test-cron-secret",
  STORAGE_ENCRYPTION_KEY: process.env.STORAGE_ENCRYPTION_KEY || "ds-test-storage-encryption-key-32c!!",
  PASSWORD_PEPPER: process.env.PASSWORD_PEPPER || "ds_test_pepper_16c",
  IS_TEST_SUITE: process.env.IS_TEST_SUITE || "true",
});

export default envTest;
