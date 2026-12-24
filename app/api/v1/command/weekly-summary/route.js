import { generateWeeklyOwnerSummary } from "../../../../../lib/command/command-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN] });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format");

    const summary = generateWeeklyOwnerSummary();

    if (format === "html") {
      return new Response(summary.emailHtml, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (format === "whatsapp" || format === "text") {
      return new Response(summary.whatsAppText, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    return Response.json({ success: true, ...summary });
  } catch {
    return Response.json(
      { error: "Failed to generate weekly summary.", code: "WEEKLY_SUMMARY_ERROR" },
      { status: 500 }
    );
  }
}
