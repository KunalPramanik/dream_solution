import { readPrivateFile, verifySignedDocToken, canAccessPrivateFile } from "../../../../../../lib/storage.js";
import { requireAuth } from "../../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../../lib/auth/rbac-rls.js";

export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  try {
    const resolvedParams = await params;
    const { fileId } = resolvedParams || {};
    if (!fileId || !/^[A-Za-z0-9_-]{1,128}$/.test(String(fileId))) {
      return Response.json({ error: "File ID is required." }, { status: 400 });
    }

    // Authenticate via either query signed capability token or Bearer/session auth.
    const url = new URL(req.url);
    const signedToken = url.searchParams.get("token") || url.searchParams.get("sig");

    let caller = null;
    let authorized = false;

    if (signedToken) {
      const verified = verifySignedDocToken(signedToken);
      if (verified && verified.fileId === fileId) {
        caller = { id: verified.sub, role: verified.role };
        authorized = true;
      }
    }

    if (!authorized) {
      const auth = await requireAuth(req, {
        roles: [
          Roles.OWNER,
          Roles.TECHNICAL_ADMIN,
          Roles.STOCK_MANAGER,
          Roles.DEO,
          Roles.EXAM_SUPERINTENDENT,
          Roles.TECHNICIAN,
        ],
      });
      if (!auth.ok) {
        return auth.response;
      }
      caller = auth.user;
    }

    const file = readPrivateFile(fileId);
    if (!file) {
      return Response.json({ error: "File not found." }, { status: 404 });
    }

    // Ownership/role check: prevents IDOR across uploaded documents.
    if (!canAccessPrivateFile(file.meta, caller)) {
      return Response.json({ error: "Access denied." }, { status: 403 });
    }

    const safeFilename = String(file.filename || "document")
      .replace(/[^\w.\-]/g, "_")
      .slice(0, 120);
    const safeInlineMimes = new Set(["image/jpeg", "image/png", "image/webp"]);
    const disposition = safeInlineMimes.has(file.mime) ? "inline" : "attachment";

    return new Response(file.buffer, {
      status: 200,
      headers: {
        "Content-Type": file.mime,
        "Content-Disposition": `${disposition}; filename="${safeFilename}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-transform, max-age=3600",
      },
    });
  } catch (err) {
    console.error("File streaming error:", err);
    return Response.json({ error: "Error streaming file." }, { status: 500 });
  }
}
