/**
 * AES-256-GCM Envelope File Encryption Engine
 * Satisfies SEC-06: Per-file Data Encryption Key (DEK) wrapped with Master Key (KEK)
 * Guarantees zero plaintext sensitive files on disk.
 */

import crypto from "crypto";

const MAGIC_HEADER = Buffer.from("DSENC1", "utf8"); // 6 bytes
const KEY_IV_LEN = 12;
const KEY_TAG_LEN = 16;
const DEK_LEN = 32;
const FILE_IV_LEN = 12;
const FILE_TAG_LEN = 16;
const HEADER_LEN = MAGIC_HEADER.length + KEY_IV_LEN + KEY_TAG_LEN + DEK_LEN + FILE_IV_LEN + FILE_TAG_LEN; // 94 bytes

/**
 * Derives the 32-byte master Key Encryption Key (KEK) from environment.
 * Fails closed: there is no hardcoded development/master key fallback.
 */
function getMasterKek() {
  const secret = process.env.STORAGE_ENCRYPTION_KEY;
  if (!secret || secret.length < 32) {
    throw new Error("STORAGE_ENCRYPTION_KEY must be configured with at least 32 characters.");
  }
  return crypto.createHash("sha256").update(secret).digest();
}

/**
 * Encrypts a raw file buffer using AES-256-GCM envelope encryption.
 * Returns a binary Buffer ready to be persisted to disk.
 */
export function encryptFileBuffer(plainBuffer) {
  if (!plainBuffer || plainBuffer.length === 0) {
    throw new Error("Cannot encrypt empty buffer.");
  }

  const kek = getMasterKek();

  // 1. Generate unique per-file Data Encryption Key (DEK)
  const dek = crypto.randomBytes(DEK_LEN);

  // 2. Encrypt plaintext buffer with DEK
  const fileIv = crypto.randomBytes(FILE_IV_LEN);
  const fileCipher = crypto.createCipheriv("aes-256-gcm", dek, fileIv);
  const encryptedFile = Buffer.concat([fileCipher.update(plainBuffer), fileCipher.final()]);
  const fileTag = fileCipher.getAuthTag();

  // 3. Wrap (encrypt) the DEK using the master KEK
  const keyIv = crypto.randomBytes(KEY_IV_LEN);
  const keyCipher = crypto.createCipheriv("aes-256-gcm", kek, keyIv);
  const encryptedDek = Buffer.concat([keyCipher.update(dek), keyCipher.final()]);
  const keyTag = keyCipher.getAuthTag();

  // 4. Pack into unified envelope
  return Buffer.concat([MAGIC_HEADER, keyIv, keyTag, encryptedDek, fileIv, fileTag, encryptedFile]);
}

/**
 * Decrypts an envelope-encrypted file buffer using AES-256-GCM.
 * Validates cryptographic authenticity tags for both DEK and payload.
 * Fails closed for malformed or unencrypted legacy payloads.
 */
export function decryptFileBuffer(envelopeBuffer) {
  if (!envelopeBuffer || envelopeBuffer.length < HEADER_LEN) {
    throw new Error("Invalid or corrupted encrypted file envelope.");
  }

  // Check magic header
  const magic = envelopeBuffer.slice(0, MAGIC_HEADER.length);
  if (!magic.equals(MAGIC_HEADER)) {
    throw new Error("Unsupported file envelope: plaintext legacy storage is not accepted.");
  }

  const kek = getMasterKek();

  let offset = MAGIC_HEADER.length;

  const keyIv = envelopeBuffer.slice(offset, offset + KEY_IV_LEN);
  offset += KEY_IV_LEN;

  const keyTag = envelopeBuffer.slice(offset, offset + KEY_TAG_LEN);
  offset += KEY_TAG_LEN;

  const encryptedDek = envelopeBuffer.slice(offset, offset + DEK_LEN);
  offset += DEK_LEN;

  const fileIv = envelopeBuffer.slice(offset, offset + FILE_IV_LEN);
  offset += FILE_IV_LEN;

  const fileTag = envelopeBuffer.slice(offset, offset + FILE_TAG_LEN);
  offset += FILE_TAG_LEN;

  const encryptedFile = envelopeBuffer.slice(offset);

  // 1. Unwrap DEK with KEK
  const keyDecipher = crypto.createDecipheriv("aes-256-gcm", kek, keyIv);
  keyDecipher.setAuthTag(keyTag);
  const dek = Buffer.concat([keyDecipher.update(encryptedDek), keyDecipher.final()]);

  // 2. Decrypt file with DEK
  const fileDecipher = crypto.createDecipheriv("aes-256-gcm", dek, fileIv);
  fileDecipher.setAuthTag(fileTag);
  return Buffer.concat([fileDecipher.update(encryptedFile), fileDecipher.final()]);
}

/**
 * Checks whether a buffer on disk is encrypted with the DSENC1 envelope.
 */
export function isEncryptedBuffer(buffer) {
  if (!buffer || buffer.length < MAGIC_HEADER.length) return false;
  return buffer.slice(0, MAGIC_HEADER.length).equals(MAGIC_HEADER);
}

export default {
  encryptFileBuffer,
  decryptFileBuffer,
  isEncryptedBuffer,
};
