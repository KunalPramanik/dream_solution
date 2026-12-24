import {
  createInvoice,
  getInvoiceById,
  listInvoices,
  recordInvoicePayment,
  issueCreditNote,
  convertBookingToInvoice,
} from "../../../../../lib/billing/invoice-service.js";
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
    return Response.json({ error: "Internal server error.", code: "INVOICE_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
    });
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const actorId = auth.user.id;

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

    if (body.action === "convert_booking" || (body.bookingId && !body.items)) {
      const invoice = convertBookingToInvoice({
        bookingId: body.bookingId,
        actorId,
      });
      return Response.json({ success: true, invoice }, { status: 201 });
    }

    // Default: create direct invoice
    const invoice = createInvoice({
      clientName: body.clientName || body.client?.name,
      clientGstin: body.clientGstin || body.client?.gstin || null,
      placeOfSupply: body.placeOfSupply || body.client?.placeOfSupply || "19",
      billingAddress: body.billingAddress || body.client?.address || "",
      items: body.items,
      isGovernmentContract: Boolean(body.isGovernmentContract),
      dueDate: body.dueDate || null,
      issuedBy: actorId,
    });
    return Response.json({ success: true, invoice }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "INVOICE_CREATE_ERROR" }, { status: 500 });
  }
}
