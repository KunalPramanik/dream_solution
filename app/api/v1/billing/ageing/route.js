import {
  getReceivablesAgeingReport,
  generatePaymentReminder,
} from "../../../../../lib/billing/invoice-service.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const invoiceNumber = searchParams.get("invoiceNumber");

    if (invoiceNumber) {
      const reminder = generatePaymentReminder(invoiceNumber);
      return Response.json({ success: true, reminder });
    }

    const report = getReceivablesAgeingReport();
    return Response.json({ success: true, report });
  } catch (err) {
    return Response.json({ error: err.message, code: "AGEING_REPORT_ERROR" }, { status: 500 });
  }
}
