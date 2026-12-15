import fs from "fs";
import path from "path";
import crypto from "crypto";
import { encryptFileBuffer, decryptFileBuffer } from "./security/file-encryption.js";

const storageDir = process.env.STORAGE_DIR || path.join(process.cwd(), "data", "storage");

/**
 * Validates magic bytes of uploaded buffer.
 * Accepts:
 * - JPEG (FF D8 FF)
 * - PNG (89 50 4E 47)
 * - PDF (%PDF = 25 50 44 46)
 */
export function validateFileContent(buffer) {
  if (!buffer || buffer.length < 4) return { valid: false, error: "File is empty or too small" };

  // Check JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { valid: true, mime: "image/jpeg", ext: "jpg" };
  }

  // Check PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { valid: true, mime: "image/png", ext: "png" };
  }

  // Check PDF
  if (
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46
  ) {
    return { valid: true, mime: "application/pdf", ext: "pdf" };
  }

  return { valid: false, error: "Unsupported file type. Only JPG, PNG, and PDF are accepted." };
}

/**
 * Strips basic EXIF metadata from JPEG buffer
 */
export function stripExif(buffer, mime) {
  if (mime !== "image/jpeg") return buffer;
  try {
    let offset = 2;
    const pieces = [buffer.slice(0, 2)];
    while (offset < buffer.length) {
      if (buffer[offset] !== 0xff) break;
      const marker = buffer[offset + 1];
      if (marker === 0xd9 || marker === 0xda) {
        pieces.push(buffer.slice(offset));
        break;
      }
      const len = buffer.readUInt16BE(offset + 2);
      // Skip APP1 (EXIF = 0xE1) and APP2 (0xE2)
      if (marker !== 0xe1 && marker !== 0xe2) {
        pieces.push(buffer.slice(offset, offset + 2 + len));
      }
      offset += 2 + len;
    }
    return Buffer.concat(pieces);
  } catch {
    return buffer;
  }
}

/**
 * Saves file to private disk storage with AES-256-GCM envelope encryption (SEC-06)
 */
export async function savePrivateFile(fileId, buffer, mime, ext) {
  fs.mkdirSync(storageDir, { recursive: true });
  const filename = `${fileId}.${ext}`;
  const filepath = path.join(storageDir, filename);
  const encrypted = encryptFileBuffer(buffer);
  fs.writeFileSync(filepath, encrypted);
  return { fileId, filename, filepath, mime, size: buffer.length, encryptedSize: encrypted.length };
}

/**
 * Reads and decrypts private file by fileId
 */
export function readPrivateFile(fileId) {
  if (!fs.existsSync(storageDir)) return null;
  const files = fs.readdirSync(storageDir);
  const match = files.find((f) => f.startsWith(fileId + "."));
  if (!match) return null;
  const filepath = path.join(storageDir, match);
  const raw = fs.readFileSync(filepath);
  const buffer = decryptFileBuffer(raw);
  const ext = path.extname(match).slice(1);
  const mime = ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : "image/jpeg";
  return { buffer, mime, filename: match };
}

/**
 * Reads raw bytes on disk without decryption for security verification
 */
export function readRawPrivateFile(fileId) {
  if (!fs.existsSync(storageDir)) return null;
  const files = fs.readdirSync(storageDir);
  const match = files.find((f) => f.startsWith(fileId + "."));
  if (!match) return null;
  const filepath = path.join(storageDir, match);
  return fs.readFileSync(filepath);
}

/**
 * Deletes private file by fileId
 */
export function deletePrivateFile(fileId) {
  if (!fs.existsSync(storageDir)) return;
  const files = fs.readdirSync(storageDir);
  const match = files.find((f) => f.startsWith(fileId + "."));
  if (match) {
    try {
      fs.unlinkSync(path.join(storageDir, match));
    } catch {}
  }
}

/**
 * Generates a signed URL token valid for 5 minutes
 */
export function generateSignedDocUrl(fileId, viewerName, ttlSeconds = 300) {
  const exp = Date.now() + ttlSeconds * 1000;
  const sec = process.env.AUTH_SECRET || "dev-storage-secret";
  const payload = `${fileId}:${exp}:${viewerName}`;
  const sig = crypto.createHmac("sha256", sec).update(payload).digest("hex");
  const token = Buffer.from(JSON.stringify({ fileId, exp, viewerName, sig })).toString("base64url");
  return `/api/v1/storage/file/${encodeURIComponent(fileId)}?token=${token}`;
}

/**
 * Verifies signed URL token
 */
export function verifySignedDocToken(token) {
  try {
    const json = JSON.parse(Buffer.from(token, "base64url").toString());
    const { fileId, exp, viewerName, sig } = json;
    if (Date.now() > exp) return null;
    const sec = process.env.AUTH_SECRET || "dev-storage-secret";
    const payload = `${fileId}:${exp}:${viewerName}`;
    const expected = crypto.createHmac("sha256", sec).update(payload).digest("hex");
    if (sig !== expected) return null;
    return { fileId, viewerName };
  } catch {
    return null;
  }
}
