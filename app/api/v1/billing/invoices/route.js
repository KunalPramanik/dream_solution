import {
  createInvoice,
  getInvoiceById,
  listInvoices,
  recordInvoicePayment,
  issueCreditNote,
  convertBookingToInvoice,
} from "../../../../../lib/billing/invoice-service.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const invoiceNumber = searchParams.get("invoiceNumber");
    const clientName = searchParams.get("clientName");
    const status = searchParams.get("status");
    const bookingId = searchParams.get("bookingId");

    if (invoiceNumber) {
      const invoice = getInvoiceById(invoiceNumber);
      if (!invoice) {
        return Response.json({ error: "Invoice not found.", code: "INVOICE_NOT_FOUND" }, { status: 404 });
      }
      return Response.json({ success: true, invoice });
    }

    const invoices = listInvoices({ clientName, status, bookingId });
    return Response.json({ success: true, count: invoices.length, invoices });
  } catch (err) {
    return Response.json({ error: err.message, code: "INVOICE_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const actorId = request.headers.get("x-user-id") || "DS-OWNER-01";

    if (body.action === "payment") {
      const result = recordInvoicePayment({
        invoiceNumber: body.invoiceNumber,
        amountPaise: body.amountPaise,
        paymentMethod: body.paymentMethod,
        transactionRef: body.transactionRef,
        actorId,
      });
      return Response.json({ success: true, ...result });
    }

    if (body.action === "credit_note") {
      const creditNote = issueCreditNote({
        invoiceNumber: body.invoiceNumber,
        reason: body.reason,
        items: body.items,
        actorId,
      });
      return Response.json({ success: true, creditNote }, { status: 201 });
    }

    if (body.action === "convert_booking") {
      const invoice = convertBookingToInvoice({
        bookingId: body.bookingId,
        clientGstin: body.clientGstin,
        placeOfSupply: body.placeOfSupply,
        actorId,
      });
      return Response.json({ success: true, invoice }, { status: 201 });
    }

    // Default: create invoice
    const invoice = createInvoice({
      ...body,
      issuedBy: actorId,
    });

    return Response.json({ success: true, invoice }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message, code: "INVOICE_OPERATION_FAILED" }, { status: 400 });
  }
}
