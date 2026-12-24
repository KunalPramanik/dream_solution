import test from "node:test";
import assert from "node:assert/strict";
import "./test-env.js";
import { resetDataDir, resetStorageDir, readJson } from "./helpers.js";
import { encryptFileBuffer, decryptFileBuffer, isEncryptedBuffer } from "../lib/security/file-encryption.js";
import {
  validateMagicBytes,
  validateFileSize,
  scanBufferSafety,
  MAX_FILE_SIZE_BYTES,
} from "../lib/security/file-validator.js";
import {
  validateFileContent,
  stripExif,
  savePrivateFile,
  readPrivateFile,
  readRawPrivateFile,
  readPrivateFileMeta,
  deletePrivateFile,
  canAccessPrivateFile,
  generateSignedDocUrl,
  verifySignedDocToken,
} from "../lib/storage.js";
import { signToken } from "../lib/auth/jwt-session.js";
import { registerUser, _resetUserStore } from "../lib/auth/user-store.js";
import { GateState } from "../lib/auth/gate-state-machine.js";
import { POST as uploadPost } from "../app/api/upload/route.js";
import { GET as downloadGet } from "../app/api/v1/storage/file/[fileId]/route.js";

const PDF_BYTES = Buffer.from("%PDF-1.4\n% test document content\n%%EOF", "utf8");
const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_BYTES = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);

test("File encryption: AES-256-GCM envelope roundtrip, authentication, and fail-closed behavior", () => {
  const first = encryptFileBuffer(PDF_BYTES);
  const second = encryptFileBuffer(PDF_BYTES);
  assert.equal(isEncryptedBuffer(first), true);
  assert.notDeepEqual(first, second);
  assert.equal(isEncryptedBuffer(PDF_BYTES), false);
  assert.ok(!first.includes(Buffer.from("%PDF")));
  assert.deepEqual(decryptFileBuffer(first), PDF_BYTES);
  assert.deepEqual(decryptFileBuffer(second), PDF_BYTES);

  const tampered = Buffer.from(first);
  tampered[tampered.length - 1] ^= 0xff;
  assert.throws(() => decryptFileBuffer(tampered));
  assert.throws(() => decryptFileBuffer(PDF_BYTES), /Invalid or corrupted/);
  const legacyPlaintext = Buffer.concat([PDF_BYTES, Buffer.alloc(128, 0x41)]);
  assert.throws(() => decryptFileBuffer(legacyPlaintext), /plaintext legacy/i);
  assert.throws(() => decryptFileBuffer(Buffer.from("short")), /Invalid or corrupted/);

  const savedKey = process.env.STORAGE_ENCRYPTION_KEY;
  try {
    delete process.env.STORAGE_ENCRYPTION_KEY;
    assert.throws(() => encryptFileBuffer(PDF_BYTES), /STORAGE_ENCRYPTION_KEY/);
    assert.throws(() => decryptFileBuffer(first), /STORAGE_ENCRYPTION_KEY/);
  } finally {
    process.env.STORAGE_ENCRYPTION_KEY = savedKey;
  }
});

test("File validation: magic bytes, size limits, executable detection, and EXIF stripping", () => {
  assert.equal(validateMagicBytes(JPEG_BYTES).mime, "image/jpeg");
  assert.equal(validateMagicBytes(PNG_BYTES).mime, "image/png");
  assert.equal(validateMagicBytes(PDF_BYTES).mime, "application/pdf");
  assert.equal(validateMagicBytes(Buffer.from("not a valid file")).valid, false);
  assert.equal(validateMagicBytes(Buffer.from("abc")).valid, false);
  assert.equal(validateMagicBytes(null).valid, false);
  assert.equal(validateFileSize(Buffer.alloc(MAX_FILE_SIZE_BYTES)).valid, true);
  assert.equal(validateFileSize(Buffer.alloc(MAX_FILE_SIZE_BYTES + 1)).valid, false);
  assert.equal(validateFileSize(null).valid, false);
  assert.equal(scanBufferSafety(Buffer.from([0x4d, 0x5a, 0x90, 0x00])).clean, false);
  assert.equal(scanBufferSafety(Buffer.from([0x7f, 0x45, 0x4c, 0x46])).clean, false);
  assert.equal(scanBufferSafety(PDF_BYTES).clean, true);

  assert.equal(validateFileContent(JPEG_BYTES).ext, "jpg");
  assert.equal(validateFileContent(PNG_BYTES).ext, "png");
  assert.equal(validateFileContent(PDF_BYTES).ext, "pdf");
  assert.equal(validateFileContent(Buffer.from("MZ")).valid, false);

  const jpegWithExif = Buffer.from([
    0xff, 0xd8, 0xff, 0xe1, 0x00, 0x08, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, 0xff, 0xd9,
  ]);
  const stripped = stripExif(jpegWithExif, "image/jpeg");
  assert.deepEqual(Array.from(stripped), [0xff, 0xd8, 0xff, 0xd9]);
  assert.equal(stripExif(PDF_BYTES, "application/pdf"), PDF_BYTES);
});

test("Storage: encrypted persistence, metadata ownership checks, deletion, and path traversal rejection", async () => {
  resetStorageDir();
  const saved = await savePrivateFile("DOC-ownership-test", PDF_BYTES, "application/pdf", "pdf", {
    ownerId: "user-owner",
    uploaderId: "user-uploader",
    category: "doc",
    originalName: "test.pdf",
  });
  assert.equal(saved.fileId, "DOC-ownership-test");
  assert.equal(saved.meta.ownerId, "user-owner");
  const raw = readRawPrivateFile("DOC-ownership-test");
  assert.equal(isEncryptedBuffer(raw), true);
  assert.ok(!raw.includes(Buffer.from("%PDF")));
  const read = readPrivateFile("DOC-ownership-test");
  assert.deepEqual(read.buffer, PDF_BYTES);
  assert.equal(read.mime, "application/pdf");
  assert.equal(read.meta.uploaderId, "user-uploader");
  assert.equal(readPrivateFileMeta("DOC-ownership-test").category, "doc");

  assert.equal(canAccessPrivateFile(saved.meta, { id: "user-owner", role: "technician" }), true);
  assert.equal(canAccessPrivateFile(saved.meta, { id: "user-uploader", role: "technician" }), true);
  assert.equal(canAccessPrivateFile(saved.meta, { id: "someone-else", role: "technician" }), false);
  assert.equal(canAccessPrivateFile(saved.meta, { id: "admin", role: "technical_admin" }), true);
  assert.equal(canAccessPrivateFile(null, { id: "admin", role: "owner" }), true);
  assert.equal(canAccessPrivateFile(null, { id: "legacy-viewer", role: "technician" }), false);
  assert.equal(canAccessPrivateFile(saved.meta, null), false);

  await assert.rejects(
    () => savePrivateFile("../escape", PDF_BYTES, "application/pdf", "pdf"),
    /Invalid file identifier/
  );
  assert.throws(() => readPrivateFile("..\\escape"), /Invalid file identifier/);
  assert.equal(readPrivateFile("DOC-missing"), null);

  deletePrivateFile("DOC-ownership-test");
  assert.equal(readPrivateFile("DOC-ownership-test"), null);
  assert.equal(readPrivateFileMeta("DOC-ownership-test"), null);
});

test("Signed document URLs: bind file/subject/role, reject tampering and expiry", () => {
  const url = generateSignedDocUrl("DOC-abc123", "Viewer", 300, "user-1", "technician");
  const token = new URL(url, "https://app.example.test").searchParams.get("token");
  const verified = verifySignedDocToken(token);
  assert.deepEqual(verified, { fileId: "DOC-abc123", viewerName: "Viewer", sub: "user-1", role: "technician" });

  const tampered = Buffer.from(
    JSON.stringify({ ...JSON.parse(Buffer.from(token, "base64url").toString("utf8")), role: "owner" })
  ).toString("base64url");
  assert.equal(verifySignedDocToken(tampered), null);

  const expired = generateSignedDocUrl("DOC-abc123", "Viewer", -1, "user-1", "technician");
  const expiredToken = new URL(expired, "https://app.example.test").searchParams.get("token");
  assert.equal(verifySignedDocToken(expiredToken), null);
  assert.equal(verifySignedDocToken("garbage"), null);
});

test("Upload and download routes: encrypted save, signed access, and cross-user IDOR denial", async () => {
  resetDataDir();
  resetStorageDir();
  _resetUserStore();
  const uploader = {
    id: "TECH-UPLOAD-1",
    name: "Uploader Tech",
    role: "technician",
    accountState: GateState.ACTIVE,
    email: "uploader@example.com",
  };
  const other = {
    id: "TECH-OTHER-2",
    name: "Other Tech",
    role: "technician",
    accountState: GateState.ACTIVE,
    email: "other@example.com",
  };
  registerUser(uploader);
  registerUser(other);
  const uploaderToken = signToken(
    {
      sub: uploader.id,
      name: uploader.name,
      role: uploader.role,
      accountState: GateState.ACTIVE,
      sessionId: "sid-uploader",
    },
    900,
    "access"
  );
  const otherToken = signToken(
    {
      sub: other.id,
      name: other.name,
      role: other.role,
      accountState: GateState.ACTIVE,
      sessionId: "sid-other",
    },
    900,
    "access"
  );

  const form = new FormData();
  form.append("file", new Blob([PDF_BYTES], { type: "application/pdf" }), "kyc-proof.pdf");
  form.append("category", "doc_proof");
  const uploadRes = await uploadPost(
    new Request("https://app.example.test/api/upload", {
      method: "POST",
      headers: { authorization: `Bearer ${uploaderToken}` },
      body: form,
    })
  );
  assert.equal(uploadRes.status, 200);
  const uploaded = await readJson(uploadRes);
  assert.equal(uploaded.ok, true);
  assert.equal(uploaded.mime, "application/pdf");
  assert.match(uploaded.fileId, /^DOC-[a-f0-9]{32}$/);
  assert.ok(uploaded.url.includes("token="));

  const raw = readRawPrivateFile(uploaded.fileId);
  assert.equal(isEncryptedBuffer(raw), true);

  const signedRes = await downloadGet(new Request(`https://app.example.test${uploaded.url}`), {
    params: Promise.resolve({ fileId: uploaded.fileId }),
  });
  assert.equal(signedRes.status, 200);
  assert.equal(signedRes.headers.get("content-type"), "application/pdf");
  assert.equal(signedRes.headers.get("x-content-type-options"), "nosniff");
  assert.deepEqual(Buffer.from(await signedRes.arrayBuffer()), PDF_BYTES);

  const otherRes = await downloadGet(
    new Request(`https://app.example.test/api/v1/storage/file/${uploaded.fileId}`, {
      headers: { authorization: `Bearer ${otherToken}` },
    }),
    { params: Promise.resolve({ fileId: uploaded.fileId }) }
  );
  assert.equal(otherRes.status, 403);

  const ownerRes = await downloadGet(
    new Request(`https://app.example.test/api/v1/storage/file/${uploaded.fileId}`, {
      headers: { authorization: `Bearer ${uploaderToken}` },
    }),
    { params: Promise.resolve({ fileId: uploaded.fileId }) }
  );
  assert.equal(ownerRes.status, 200);

  const missingRes = await downloadGet(
    new Request("https://app.example.test/api/v1/storage/file/DOC-does-not-exist", {
      headers: { authorization: `Bearer ${uploaderToken}` },
    }),
    { params: Promise.resolve({ fileId: "DOC-does-not-exist" }) }
  );
  assert.equal(missingRes.status, 404);
});
