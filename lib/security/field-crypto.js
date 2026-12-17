import crypto from "node:crypto";

const DEFAULT_KEY_VERSION = "v1";

function resolveKeyMap() {
  const raw = process.env.FIELD_ENCRYPTION_KEYS;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    } catch {}
  }
  const single = process.env.FIELD_ENCRYPTION_KEY || process.env.BACKUP_ENCRYPTION_KEY || "";
  if (single) {
    return { [DEFAULT_KEY_VERSION]: single };
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("FIELD_ENCRYPTION_KEY must be configured in production.");
  }
  return { [DEFAULT_KEY_VERSION]: "dev-only-field-encryption-key-32b" };
}

function deriveAesKey(secret) {
  return crypto.createHash("sha256").update(String(secret)).digest();
}

export function encryptField(plaintext, version = process.env.FIELD_ENCRYPTION_KEY_VERSION || DEFAULT_KEY_VERSION) {
  if (plaintext === null || plaintext === undefined || plaintext === "") return "";
  const keys = resolveKeyMap();
  const secret = keys[version];
  if (!secret) {
    throw new Error(`Unknown encryption key version: ${version}`);
  }
  const key = deriveAesKey(secret);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${version}:${iv.toString("base64url")}:${tag.toString("base64url")}:${encrypted.toString("base64url")}`;
}

export function decryptField(ciphertext) {
  if (!ciphertext || typeof ciphertext !== "string") return "";
  const parts = ciphertext.split(":");
  if (parts.length !== 4) {
    throw new Error("Malformed encrypted field payload.");
  }
  const [version, ivB64, tagB64, dataB64] = parts;
  const keys = resolveKeyMap();
  const secret = keys[version];
  if (!secret) {
    throw new Error(`Missing key version "${version}" for field decryption.`);
  }
  const key = deriveAesKey(secret);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64url"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(dataB64, "base64url")), decipher.final()]);
  return decrypted.toString("utf8");
}

export function rotateEncryptedField(ciphertext, targetVersion = process.env.FIELD_ENCRYPTION_KEY_VERSION || DEFAULT_KEY_VERSION) {
  const plain = decryptField(ciphertext);
  return encryptField(plain, targetVersion);
}

export function computeBlindIndex(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return "";
  const hmacKey = process.env.BLIND_INDEX_KEY || process.env.PASSWORD_PEPPER || "dev-only-blind-index-key";
  return crypto.createHmac("sha256", hmacKey).update(normalized).digest("hex");
}
