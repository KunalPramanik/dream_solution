import crypto from "crypto";
import { logAudit, readDB, writeDB } from "../../../lib/server.js";
import { requireAuth } from "../../../lib/auth/require-auth.js";
import { findUserById } from "../../../lib/auth/user-store.js";
import { Roles } from "../../../lib/auth/rbac-rls.js";
import { validateFileContent, stripExif, savePrivateFile, generateSignedDocUrl } from "../../../lib/storage.js";
import { scanBufferSafety } from "../../../lib/security/file-validator.js";

export const dynamic = "force-dynamic";

const ALLOWED_CATEGORIES = new Set(["doc", "profile_photo", "doc_proof"]);

export async function POST(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.response;
    const s = auth.user;

    const formData = await req.formData();
    const file = formData.get("file");
    const targetUserId = String(formData.get("userId") || s.id);
    const rawCategory = String(formData.get("category") || "doc");
    const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : "doc";

    // Only owner or technical_admin can upload for other users
    if (s.role !== Roles.OWNER && s.role !== Roles.TECHNICAL_ADMIN && targetUserId !== s.id) {
      return Response.json({ error: "Access denied" }, { status: 403 });
    }

    // Ensure the target account exists before persisting ownership metadata
    if (targetUserId !== s.id && !findUserById(targetUserId)) {
      return Response.json({ error: "Target user not found." }, { status: 404 });
    }

    if (!file || typeof file === "string") {
      return Response.json({ error: "No file provided" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Enforce 5 MB limit
    if (buffer.length > 5 * 1024 * 1024) {
      return Response.json({ error: "File exceeds 5 MB limit." }, { status: 400 });
    }

    // Validate magic bytes
    const check = validateFileContent(buffer);
    if (!check.valid) {
      return Response.json({ error: check.error }, { status: 400 });
    }

    // Strip EXIF metadata
    const cleanBuffer = stripExif(buffer, check.mime);

    // Safety scan for embedded executables. NOTE: this is a lightweight signature check,
    // not a replacement for antivirus/EDR scanning of uploaded content.
    const scan = scanBufferSafety(cleanBuffer);
    if (!scan.clean) {
      return Response.json({ error: "Malware signature detected in uploaded file." }, { status: 400 });
    }

    // Log to audit trail with sanitized filename
    const safeOriginalName = String(file.name || "file")
      .replace(/[\r\n\t"\\]/g, "_")
      .slice(0, 120);

    // CSPRNG file ID (128 bits of entropy)
    const fileId = `DOC-${crypto.randomBytes(16).toString("hex")}`;

    // Save to private storage (AES-256-GCM envelope encrypted) with ownership metadata
    await savePrivateFile(fileId, cleanBuffer, check.mime, check.ext, {
      ownerId: targetUserId,
      uploaderId: s.id,
      category,
      originalName: safeOriginalName,
    });

    // Signed URL for temporary viewing, bound to uploader identity/role
    const signedUrl = generateSignedDocUrl(fileId, s.name, 300, s.id, s.role);

    const db = readDB();
    logAudit(db, {
      userId: s.id,
      userName: s.name,
      action: "upload_file",
      targetId: fileId,
      details: `Uploaded ${safeOriginalName} (${check.mime}, ${cleanBuffer.length} bytes) for user ${targetUserId}`,
    });
    writeDB(db);

    return Response.json({
      ok: true,
      fileId,
      mime: check.mime,
      url: signedUrl,
      size: cleanBuffer.length,
      originalName: safeOriginalName,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return Response.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
}
