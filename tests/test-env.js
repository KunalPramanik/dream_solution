// Sets deterministic, isolated environment variables before application modules are imported.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.NODE_ENV = "test";
process.env.IS_TEST_SUITE = "true";
process.env.TEST_MODE = "true";

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "dream-solutions-tests-"));

process.env.AUTH_SECRET = process.env.AUTH_SECRET || "test-auth-secret-key-at-least-32-characters-long";
process.env.CRON_SECRET = process.env.CRON_SECRET || "test-cron-secret-16-chars";
process.env.STORAGE_ENCRYPTION_KEY =
  process.env.STORAGE_ENCRYPTION_KEY || "test-storage-encryption-key-at-least-32-chars";
process.env.PASSWORD_PEPPER = process.env.PASSWORD_PEPPER || "test-password-pepper-16-chars";
process.env.PIN_PEPPER = process.env.PIN_PEPPER || "test-pin-pepper-16-chars";
process.env.FIELD_ENCRYPTION_KEY =
  process.env.FIELD_ENCRYPTION_KEY || "test-field-encryption-key-at-least-32-characters";
process.env.FIELD_ENCRYPTION_KEYS = process.env.FIELD_ENCRYPTION_KEYS || "";
process.env.BLIND_INDEX_KEY = process.env.BLIND_INDEX_KEY || "test-blind-index-key-16";
process.env.OWNER_EMAIL = "owner@dreamsolutions.in";
process.env.OWNER_PHONE = "919832000000";
process.env.TENANT_TERMS_VERSION = "1.0";
process.env.PORTAL_BASE_PATH = "/p-8f3k2x9q";
process.env.DATA_DIR = path.join(tmpRoot, "data");
process.env.STORAGE_DIR = path.join(tmpRoot, "storage");

fs.mkdirSync(process.env.DATA_DIR, { recursive: true });
fs.mkdirSync(process.env.STORAGE_DIR, { recursive: true });

export const TEST_TMP_ROOT = tmpRoot;
export const TEST_DATA_DIR = process.env.DATA_DIR;
export const TEST_STORAGE_DIR = process.env.STORAGE_DIR;

process.once("exit", () => {
  try {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  } catch {
    // Best-effort cleanup of temp test directory.
  }
});
