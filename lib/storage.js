import fs from "fs";
import path from "path";
import crypto from "crypto";
import { encryptFileBuffer, decryptFileBuffer } from "./security/file-encryption.js";

const storageDir = process.env.STORAGE_DIR || path.join(process.cwd(), "data", "storage");
const SAFE_FILE_ID = /^[A-Za-z0-9_-]{1,128}$/;

function assertSafeFileId(fileId) {
  if (!SAFE_FILE_ID.test(String(fileId || ""))) {
    throw new Error("Invalid file identifier.");
  }
}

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
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { valid: true, mime: "image/png", ext: "png" };
  }

  // Check PDF
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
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

function metaPath(fileId) {
  return path.join(storageDir, `${fileId}.meta.json`);
}

export function readPrivateFileMeta(fileId) {
  try {
    assertSafeFileId(fileId);
    const metaFile = metaPath(fileId);
    if (!fs.existsSync(metaFile)) return null;
    return JSON.parse(fs.readFileSync(metaFile, "utf8"));
  } catch {
    return null;
  }
}

/**
 * Saves file to private disk storage with AES-256-GCM envelope encryption (SEC-06)
 * and persists ownership metadata used for authorization checks on download.
 */
export async function savePrivateFile(fileId, buffer, mime, ext, metadata = {}) {
  assertSafeFileId(fileId);
  fs.mkdirSync(storageDir, { recursive: true });
  const filename = `${fileId}.${ext}`;
  const filepath = path.join(storageDir, filename);
  const encrypted = encryptFileBuffer(buffer);
  fs.writeFileSync(filepath, encrypted);

  const meta = {
    fileId,
    mime,
    ext,
    size: buffer.length,
    ownerId: metadata.ownerId || null,
    uploaderId: metadata.uploaderId || null,
    category: metadata.category || "doc",
    originalName: metadata.originalName || null,
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(metaPath(fileId), JSON.stringify(meta, null, 2), "utf8");

  return {
    fileId,
    filename,
    filepath,
    mime,
    size: buffer.length,
    encryptedSize: encrypted.length,
    meta,
  };
}

/**
 * Reads and decrypts private file by fileId
 */
export function readPrivateFile(fileId) {
  assertSafeFileId(fileId);
  if (!fs.existsSync(storageDir)) return null;
  const files = fs.readdirSync(storageDir);
  const match = files.find((f) => f.startsWith(fileId + ".") && !f.endsWith(".meta.json"));
  if (!match) return null;
  const filepath = path.join(storageDir, match);
  const raw = fs.readFileSync(filepath);
  const buffer = decryptFileBuffer(raw);
  const ext = path.extname(match).slice(1);
  const meta = readPrivateFileMeta(fileId);
  const mime = meta?.mime || (ext === "pdf" ? "application/pdf" : ext === "png" ? "image/png" : "image/jpeg");
  return { buffer, mime, filename: match, meta };
}

/**
 * Reads raw bytes on disk without decryption for security verification
 */
export function readRawPrivateFile(fileId) {
  assertSafeFileId(fileId);
  if (!fs.existsSync(storageDir)) return null;
  const files = fs.readdirSync(storageDir);
  const match = files.find((f) => f.startsWith(fileId + ".") && !f.endsWith(".meta.json"));
  if (!match) return null;
  const filepath = path.join(storageDir, match);
  return fs.readFileSync(filepath);
}

/**
 * Deletes private file and its metadata by fileId
 */
export function deletePrivateFile(fileId) {
  assertSafeFileId(fileId);
  if (!fs.existsSync(storageDir)) return;
  for (const f of fs.readdirSync(storageDir)) {
    if (f.startsWith(fileId + ".") || f === `${fileId}.meta.json`) {
      try {
        fs.unlinkSync(path.join(storageDir, f));
      } catch {
        // Best-effort cleanup; ignore missing files.
      }
    }
  }
}

/**
 * Authorization check for private document downloads.
 * - Owner and Technical Admin may view any stored document.
 * - Other users may view only files they own or uploaded.
 * - Legacy files without metadata are restricted to Owner/Technical Admin.
 */
export function canAccessPrivateFile(meta, user) {
  if (!user || !user.id) return false;
  if (user.role === "owner" || user.role === "technical_admin") return true;
  if (!meta) return false;
  return meta.ownerId === user.id || meta.uploaderId === user.id;
}

function getStorageSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error("AUTH_SECRET is required for signed document URLs.");
  }
  return secret;
}

/**
 * Generates a signed URL token valid for 5 minutes, bound to the file, subject, and role.
 */
export function generateSignedDocUrl(fileId, viewerName, ttlSeconds = 300, subject = "", role = "") {
  assertSafeFileId(fileId);
  const exp = Date.now() + ttlSeconds * 1000;
  const sec = getStorageSecret();
  const payload = `${fileId}:${exp}:${viewerName}:${subject}:${role}`;
  const sig = crypto.createHmac("sha256", sec).update(payload).digest("hex");
  const token = Buffer.from(JSON.stringify({ fileId, exp, viewerName, sub: subject, role, sig })).toString("base64url");
  return `/api/v1/storage/file/${encodeURIComponent(fileId)}?token=${token}`;
}

/**
 * Verifies signed URL token with constant-time signature comparison.
 */
export function verifySignedDocToken(token) {
  try {
    if (!token || typeof token !== "string" || token.length > 4096) return null;
    const json = JSON.parse(Buffer.from(token, "base64url").toString("utf8"));
    const { fileId, exp, viewerName, sub, role, sig } = json || {};
    if (!fileId || typeof fileId !== "string" || !SAFE_FILE_ID.test(fileId)) return null;
    if (!Number.isFinite(exp) || Date.now() > exp) return null;
    if (!sub || typeof sub !== "string" || !role || typeof role !== "string") return null;
    if (!sig || typeof sig !== "string") return null;
    const sec = getStorageSecret();
    const payload = `${fileId}:${exp}:${viewerName || ""}:${sub}:${role}`;
    const expected = crypto.createHmac("sha256", sec).update(payload).digest("hex");
    const sigBuf = Buffer.from(sig, "hex");
    const expBuf = Buffer.from(expected, "hex");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    return { fileId, viewerName: viewerName || "", sub, role };
  } catch {
    return null;
  }
}
