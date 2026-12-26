import { getReceivablesAgeingReport, generatePaymentReminder } from "../../../../../lib/billing/invoice-service.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const invoiceNumber = searchParams.get("invoiceNumber");

    if (invoiceNumber) {
      const reminder = generatePaymentReminder(invoiceNumber);
      return Response.json({ success: true, reminder });
    }

    const report = getReceivablesAgeingReport();
    return Response.json({ success: true, report });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "AGEING_REPORT_ERROR" }, { status: 500 });
  }
}
