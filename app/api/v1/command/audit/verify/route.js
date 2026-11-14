import { runAuditTamperCheckJob } from "../../../../../../lib/audit/tamper-check-job.js";

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const autoAlert = body.autoAlert !== false;

    const report = runAuditTamperCheckJob({ autoAlert });

    const status = report.valid ? 200 : 409;
    return Response.json({ success: report.valid, report }, { status });
  } catch (err) {
    return Response.json({ error: err.message, code: "AUDIT_VERIFY_ERROR" }, { status: 500 });
  }
}
