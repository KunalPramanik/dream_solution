import { readPrivateFile, verifySignedDocToken } from "../../../../../../lib/storage.js";
import { requireAuth } from "../../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../../lib/auth/rbac-rls.js";

export const dynamic = "force-dynamic";

export async function GET(req, { params }) {
  try {
    const resolvedParams = await params;
    const { fileId } = resolvedParams || {};
    if (!fileId) {
      return Response.json({ error: "File ID is required." }, { status: 400 });
    }

    // Authenticate via either header (Bearer JWT) or query signed token
    const url = new URL(req.url);
    const signedToken = url.searchParams.get("token") || url.searchParams.get("sig");

    let isAuthorized = false;
    if (signedToken) {
      const verified = verifySignedDocToken(signedToken);
      if (verified && verified.fileId === fileId) isAuthorized = true;
    }

    if (!isAuthorized) {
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
    }

    const file = readPrivateFile(fileId);
    if (!file) {
      return Response.json({ error: "File not found." }, { status: 404 });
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
    return Response.json({ error: "Error streaming file." }, { status: 500 });
  }
}
