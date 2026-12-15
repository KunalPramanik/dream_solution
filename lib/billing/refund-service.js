import crypto from "crypto";
import { AppError } from "../errors/app-error.js";
import { getInvoiceByNumber, saveInvoice, saveCreditNote } from "../db/repositories/invoice.repository.js";
import { appendAuditLog } from "../audit/hash-chain.js";

/**
 * Full or partial refund workflow with credit note, ledger update, and audit entry.
 */
export function processInvoiceRefund({ invoiceNumber, amountPaise, reason, actorId, actorRole }) {
  if (!invoiceNumber) {
    throw AppError.badRequest("invoiceNumber is required.", "MISSING_INVOICE_NUMBER");
  }
  const amt = Math.round(Number(amountPaise || 0));
  if (amt <= 0) {
    throw AppError.badRequest("Refund amountPaise must be greater than zero.", "INVALID_REFUND_AMOUNT");
  }
  if (!reason || String(reason).trim().length < 5) {
    throw AppError.badRequest("Refund reason must be at least 5 characters.", "MISSING_REFUND_REASON");
  }

  const invoice = getInvoiceByNumber(invoiceNumber);
  if (!invoice) {
    throw AppError.notFound(`Invoice ${invoiceNumber} not found.`, "INVOICE_NOT_FOUND");
  }

  const paid = Number(invoice.paidAmountPaise || 0);
  if (amt > paid) {
    throw AppError.conflict(
      `Refund (${amt} paise) exceeds paid amount (${paid} paise).`,
      "REFUND_EXCEEDS_PAID"
    );
  }

  const creditNote = saveCreditNote({
    creditNoteId: `CN-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
    invoiceNumber: invoice.invoiceNumber,
    amountPaise: amt,
    reason: String(reason).trim(),
    actorId: actorId || "SYSTEM",
    createdAt: new Date().toISOString(),
  });

  invoice.paidAmountPaise = paid - amt;
  const total = Number(invoice.netPayablePaise || invoice.totalAmountPaise || 0);
  invoice.balanceAmountPaise = Math.max(0, total - invoice.paidAmountPaise);
  invoice.status =
    invoice.paidAmountPaise === 0
      ? "REFUNDED"
      : invoice.balanceAmountPaise === 0
        ? "PAID"
        : "PARTIALLY_REFUNDED";
  saveInvoice(invoice);

  appendAuditLog({
    actorId: actorId || "SYSTEM",
    actorRole: actorRole || "owner",
    action: "INVOICE_REFUND_ISSUED",
    entityType: "invoice",
    entityId: invoice.invoiceNumber,
    payload: {
      creditNoteId: creditNote.creditNoteId,
      amountPaise: amt,
      reason: creditNote.reason,
      newStatus: invoice.status,
    },
  });

  return { creditNote, invoice };
}

export default { processInvoiceRefund };
