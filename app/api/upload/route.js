import { uid, logAudit, readDB, writeDB } from "../../../lib/server";
import { requireAuth } from "../../../lib/auth/require-auth.js";
import { Roles } from "../../../lib/auth/rbac-rls.js";
import { validateFileContent, stripExif, savePrivateFile, generateSignedDocUrl } from "../../../lib/storage";
import { scanBufferSafety } from "../../../lib/security/file-validator.js";

export const dynamic = "force-dynamic";

export async function POST(req) {
  try {
    const auth = await requireAuth(req);
    if (!auth.ok) return auth.response;
    const s = auth.user;

    const formData = await req.formData();
    const file = formData.get("file");
    const targetUserId = formData.get("userId") || s.id;
    const category = formData.get("category") || "doc"; // "profile_photo" | "doc_proof"

    // Only owner or technical_admin can upload for other users
    if (s.role !== Roles.OWNER && s.role !== Roles.TECHNICAL_ADMIN && targetUserId !== s.id) {
      return Response.json({ error: "Access denied" }, { status: 403 });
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

    // Safety scan for malware / embedded executables
    const scan = scanBufferSafety(cleanBuffer);
    if (!scan.clean) {
      return Response.json({ error: "Malware signature detected in uploaded file." }, { status: 400 });
    }

    // Save to private storage (automatically AES-256-GCM envelope encrypted)
    const fileId = uid("DOC");
    await savePrivateFile(fileId, cleanBuffer, check.mime, check.ext);

    // Signed URL for temporary viewing
    const signedUrl = generateSignedDocUrl(fileId, s.name);

    // Log to audit trail with sanitized filename
    const safeOriginalName = String(file.name || "file")
      .replace(/[\r\n\t"\\]/g, "_")
      .slice(0, 120);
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
