import { readDB, writeDB } from "../server.js";
import { getInvoiceByNumber } from "../db/repositories/invoice.repository.js";

function firstPositive(...values) {
  for (const value of values) {
    const n = Number(value);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return 0;
}

/**
 * Resolves the authoritative amount (in paise) for a public Razorpay payment
 * reference. Client-supplied amounts are never used.
 *
 * Supported references:
 *  - BK*  : website/commercial booking (advance, falling back to total)
 *  - INV* / DS/* : invoice (outstanding balance)
 *
 * @returns {{ ok: true, ref: string, kind: "booking"|"invoice", amountPaise: number, currency: string } | { ok: false, status: number, error: string }}
 */
export function resolveRazorpayPaymentTarget(ref, db = readDB()) {
  const cleanRef = String(ref || "").trim();
  if (!cleanRef) {
    return { ok: false, status: 400, error: "Payment reference is required." };
  }

  if (cleanRef.startsWith("BK")) {
    const booking = (db.book || []).find((x) => x.id === cleanRef);
    if (!booking) {
      return { ok: false, status: 404, error: "Booking not found." };
    }
    if (String(booking.status || "").toLowerCase() === "cancelled") {
      return { ok: false, status: 409, error: "Booking is cancelled." };
    }
    const rupees = firstPositive(booking.advance, booking.adv, booking.total, booking.tot, booking.sub);
    const amountPaise = Math.round(rupees * 100);
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      return { ok: false, status: 400, error: "No payable amount is configured for this booking." };
    }
    return { ok: true, ref: cleanRef, kind: "booking", amountPaise, currency: "INR" };
  }

  if (cleanRef.startsWith("INV") || cleanRef.startsWith("DS/")) {
    const invoice = (db.invoices || []).find((x) => x.id === cleanRef || x.invoiceNumber === cleanRef);
    const repoInvoice = getInvoiceByNumber(cleanRef);
    let remainingPaise = 0;

    if (invoice) {
      const totalRupees = Number(invoice.total || 0);
      const paidRupees = (invoice.payments || []).reduce((sum, p) => sum + Number(p.amt || 0), 0);
      remainingPaise = Math.round(Math.max(0, totalRupees - paidRupees) * 100);
    } else if (repoInvoice) {
      const balance = Number(repoInvoice.balanceAmountPaise);
      if (Number.isFinite(balance)) {
        remainingPaise = Math.max(0, Math.round(balance));
      } else {
        remainingPaise = Math.max(
          0,
          Math.round(Number(repoInvoice.totalAmountPaise || 0) - Number(repoInvoice.paidAmountPaise || 0))
        );
      }
    } else {
      return { ok: false, status: 404, error: "Invoice not found." };
    }

    if (!Number.isInteger(remainingPaise) || remainingPaise <= 0) {
      return { ok: false, status: 409, error: "Invoice has no outstanding balance." };
    }
    return { ok: true, ref: cleanRef, kind: "invoice", amountPaise: remainingPaise, currency: "INR" };
  }

  return { ok: false, status: 400, error: "Unsupported payment reference." };
}

/**
 * Persists a server-created Razorpay order -> { ref, amountPaise } mapping.
 * Verification fails closed for any order id that is not found here.
 */
export function saveRazorpayOrder(orderId, { ref, amountPaise }) {
  const db = readDB();
  if (!db.paymentOrders || typeof db.paymentOrders !== "object") {
    db.paymentOrders = {};
  }
  const record = {
    orderId,
    ref,
    amountPaise,
    currency: "INR",
    status: "created",
    paymentId: null,
    createdAt: new Date().toISOString(),
    paidAt: null,
  };
  db.paymentOrders[orderId] = record;
  writeDB(db);
  return record;
}

export function getRazorpayOrder(orderId, db = readDB()) {
  if (!orderId) return null;
  const order = db?.paymentOrders?.[orderId];
  return order && typeof order === "object" ? order : null;
}
