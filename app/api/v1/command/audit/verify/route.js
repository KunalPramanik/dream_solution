import { runAuditTamperCheckJob } from "../../../../../../lib/audit/tamper-check-job.js";
import { requireAuth } from "../../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../../lib/auth/rbac-rls.js";

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN] });
    if (!auth.ok) return auth.response;

    const body = await request.json().catch(() => ({}));
    const autoAlert = body.autoAlert !== false;

    const report = runAuditTamperCheckJob({ autoAlert });

    const status = report.valid ? 200 : 409;
    return Response.json({ success: report.valid, report }, { status });
  } catch {
    return Response.json({ error: "Failed to verify audit chain.", code: "AUDIT_VERIFY_ERROR" }, { status: 500 });
  }
}
