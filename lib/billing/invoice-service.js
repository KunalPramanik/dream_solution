/**
 * GST Invoice Lifecycle, Credit Notes & Receivables Ageing Service
 * Implements PRD v2 §9, SPRINT.md Sprint 8 and REVIEW_FIXES.md #13
 * All monetary amounts in integer paise, payments across UPI/Cash/NEFT/IMPS/Razorpay,
 * receivables ageing breakdown, and booking-to-invoice conversion.
 */

import crypto from "crypto";
import {
  COMPANY_GST_PROFILE,
  getNextInvoiceNumber,
  getNextCreditNoteNumber,
  calculateGSTBreakdown,
  HSN_SAC_CODES,
  _resetSequenceCounters,
} from "./gst-engine.js";
import {
  saveInvoice as persistInvoice,
  saveCreditNote as persistCreditNote,
  _resetInvoiceRepository,
} from "../db/repositories/invoice.repository.js";
import { getBookingById } from "../commercial/bookings-ledger.js";
import { appendAuditLog } from "../audit/hash-chain.js";

export const InvoiceStatus = {
  DRAFT: "DRAFT",
  ISSUED: "ISSUED",
  PARTIALLY_PAID: "PARTIALLY_PAID",
  PAID: "PAID",
  CANCELLED: "CANCELLED",
};

export const PaymentMethod = {
  UPI: "UPI",
  CASH: "CASH",
  NEFT: "NEFT",
  IMPS: "IMPS",
  RAZORPAY: "RAZORPAY",
};

let invoices = new Map(); // invoiceId -> invoice
let creditNotes = new Map(); // creditNoteId -> creditNote

/**
 * Creates a new GST compliant invoice with non-gapped sequential number.
 */
export function createInvoice({
  clientName,
  clientGstin = null,
  placeOfSupply = "19",
  billingAddress = "",
  items = [],
  advancePaidPaise = 0,
  isGovernmentContract = false,
  isRcm = false,
  dueDate = null,
  bookingId = null,
  inquiryId = null,
  issuedBy = "DS-OWNER-01",
  issuedAt = new Date().toISOString(),
}) {
  if (!clientName || !items || items.length === 0) {
    throw new Error("clientName and at least one line item are required.");
  }

  const invoiceNumber = getNextInvoiceNumber(new Date(issuedAt));
  const gstBreakdown = calculateGSTBreakdown({
    items,
    placeOfSupply,
    isGovernmentContract,
    isRcm,
    advanceAdjustmentPaise: advancePaidPaise,
  });

  const due = dueDate
    ? new Date(dueDate).toISOString()
    : new Date(new Date(issuedAt).getTime() + 15 * 86400000).toISOString(); // Default 15 days

  const invoice = {
    id: invoiceNumber,
    invoiceNumber,
    customerName: String(clientName).trim(),
    customerGstin: clientGstin ? String(clientGstin).trim().toUpperCase() : null,
    invoiceDate: issuedAt,
    taxableAmountPaise: gstBreakdown.taxableTotalPaise,
    taxAmountPaise: gstBreakdown.totalGstPaise,
    grandTotalPaise: gstBreakdown.netPayablePaise,
    company: COMPANY_GST_PROFILE,
    client: {
      name: String(clientName).trim(),
      gstin: clientGstin ? String(clientGstin).trim().toUpperCase() : null,
      placeOfSupplyCode: gstBreakdown.placeOfSupplyCode,
      placeOfSupplyState: gstBreakdown.placeOfSupplyState,
      billingAddress: String(billingAddress || "").trim(),
    },
    items: gstBreakdown.items,
    taxableTotalPaise: gstBreakdown.taxableTotalPaise,
    cgstTotalPaise: gstBreakdown.cgstTotalPaise,
    sgstTotalPaise: gstBreakdown.sgstTotalPaise,
    igstTotalPaise: gstBreakdown.igstTotalPaise,
    totalGstPaise: gstBreakdown.totalGstPaise,
    grossInvoicePaise: gstBreakdown.grossInvoicePaise,
    tdsDeductionPaise: gstBreakdown.tdsDeductionPaise,
    advanceAdjustmentPaise: gstBreakdown.advanceAdjustmentPaise,
    totalAmountPaise: gstBreakdown.netPayablePaise,
    paidAmountPaise: 0,
    balanceAmountPaise: gstBreakdown.netPayablePaise,
    status: gstBreakdown.netPayablePaise === 0 ? InvoiceStatus.PAID : InvoiceStatus.ISSUED,
    isGovernmentContract,
    isRcm,
    bookingId: bookingId ? String(bookingId).trim() : null,
    inquiryId: inquiryId ? String(inquiryId).trim() : null,
    issuedAt,
    dueDate: due,
    issuedBy,
    payments: [],
    creditNotes: [],
    upiIntentUrl: `upi://pay?pa=dreamsolutions@upi&pn=Dream%20Solutions&am=${(gstBreakdown.netPayablePaise / 100).toFixed(2)}&tr=${invoiceNumber.replace(/\//g, "-")}&tn=Invoice%20${invoiceNumber.replace(/\//g, "-")}`,
  };

  invoices.set(invoiceNumber, invoice);
  persistInvoice(invoice);

  appendAuditLog({
    actorId: issuedBy,
    actorRole: "finance",
    action: "GST_INVOICE_ISSUED",
    entityType: "INVOICE",
    entityId: invoiceNumber,
    payload: {
      clientName: invoice.client.name,
      totalAmountPaise: invoice.totalAmountPaise,
      totalGstPaise: invoice.totalGstPaise,
      placeOfSupply: invoice.client.placeOfSupplyState,
    },
  });

  return invoice;
}

export function getInvoiceById(invoiceNumber) {
  return invoices.get(invoiceNumber) || null;
}

export function listInvoices({ clientName = null, status = null, bookingId = null } = {}) {
  let list = Array.from(invoices.values());
  if (clientName) {
    list = list.filter((i) => i.client.name.toLowerCase().includes(clientName.toLowerCase()));
  }
  if (status) {
    list = list.filter((i) => i.status === status);
  }
  if (bookingId) {
    list = list.filter((i) => i.bookingId === bookingId);
  }
  return list.reverse();
}

/**
 * Records a customer payment against an invoice.
 */
export function recordInvoicePayment({
  invoiceNumber,
  invoiceId,
  amountPaise,
  paymentMethod = PaymentMethod.UPI,
  transactionRef = "",
  actorId = "DS-OWNER-01",
}) {
  const invNum = invoiceNumber || invoiceId;
  const invoice = invoices.get(invNum);
  if (!invoice) {
    throw new Error(`Invoice ${invNum} not found.`);
  }

  if (invoice.status === InvoiceStatus.PAID) {
    throw new Error(`Invoice ${invNum} is already fully paid.`);
  }

  const amt = Math.trunc(Number(amountPaise));
  if (isNaN(amt) || amt <= 0) {
    throw new Error("Payment amount must be a positive integer in paise.");
  }

  if (amt > invoice.balanceAmountPaise) {
    throw new Error(
      `Payment amount (₹${(amt / 100).toFixed(2)}) exceeds outstanding balance (₹${(invoice.balanceAmountPaise / 100).toFixed(2)}).`
    );
  }

  const paymentRecord = {
    paymentId: `PAY-${Date.now()}-${(crypto.randomBytes(2).readUInt16BE(0) % 1000).toString().padStart(3, "0")}`,
    amountPaise: amt,
    amountRupees: (amt / 100).toFixed(2),
    paymentMethod,
    transactionRef: String(transactionRef || "").trim(),
    recordedAt: new Date().toISOString(),
    recordedBy: actorId,
  };

  invoice.payments.push(paymentRecord);
  invoice.paidAmountPaise += amt;
  invoice.balanceAmountPaise -= amt;

  if (invoice.balanceAmountPaise === 0) {
    invoice.status = InvoiceStatus.PAID;
  } else {
    invoice.status = InvoiceStatus.PARTIALLY_PAID;
  }

  persistInvoice(invoice);

  appendAuditLog({
    actorId,
    actorRole: "finance",
    action: "INVOICE_PAYMENT_RECORDED",
    entityType: "INVOICE_PAYMENT",
    entityId: invoiceNumber,
    payload: { paymentId: paymentRecord.paymentId, amountPaise: amt, balanceAmountPaise: invoice.balanceAmountPaise },
  });

  return { invoice, paymentRecord, ...paymentRecord };
}

/**
 * Issues a GST Credit Note against an existing invoice.
 */
export function issueCreditNote({ invoiceNumber, reason, items = [], actorId = "DS-OWNER-01" }) {
  const invoice = invoices.get(invoiceNumber);
  if (!invoice) {
    throw new Error(`Invoice ${invoiceNumber} not found.`);
  }

  if (!reason || items.length === 0) {
    throw new Error("Credit note reason and items are mandatory.");
  }

  const creditNoteNumber = getNextCreditNoteNumber();
  const cnGst = calculateGSTBreakdown({
    items,
    placeOfSupply: invoice.client.placeOfSupplyCode,
  });

  const creditNote = {
    creditNoteNumber,
    originalInvoiceNumber: invoiceNumber,
    reason: String(reason).trim(),
    items: cnGst.items,
    taxableTotalPaise: cnGst.taxableTotalPaise,
    cgstTotalPaise: cnGst.cgstTotalPaise,
    sgstTotalPaise: cnGst.sgstTotalPaise,
    igstTotalPaise: cnGst.igstTotalPaise,
    totalCreditPaise: cnGst.grossInvoicePaise,
    issuedAt: new Date().toISOString(),
    issuedBy: actorId,
  };

  creditNotes.set(creditNoteNumber, creditNote);
  persistCreditNote(creditNote);
  persistInvoice(invoice);
  invoice.creditNotes.push(creditNote);

  // Reduce invoice balance by credit note value
  invoice.balanceAmountPaise = Math.max(0, invoice.balanceAmountPaise - cnGst.grossInvoicePaise);
  if (invoice.balanceAmountPaise === 0 && invoice.paidAmountPaise > 0) {
    invoice.status = InvoiceStatus.PAID;
  }

  appendAuditLog({
    actorId,
    actorRole: "finance",
    action: "GST_CREDIT_NOTE_ISSUED",
    entityType: "CREDIT_NOTE",
    entityId: creditNoteNumber,
    payload: { invoiceNumber, totalCreditPaise: cnGst.grossInvoicePaise, reason },
  });

  return creditNote;
}

/**
 * Converts a Booking record into a full GST invoice.
 */
export function convertBookingToInvoice({
  bookingId,
  clientGstin = null,
  placeOfSupply = "19",
  actorId = "DS-OWNER-01",
}) {
  const booking = getBookingById(bookingId);
  if (!booking) {
    throw new Error(`Booking ${bookingId} not found.`);
  }

  const days = booking.durationDays || booking.rentalDays || 1;
  const items = (booking.items || []).map((i) => ({
    description: `Rental: ${i.category} (${i.brand || "Standard"} ${i.model || ""}) - ${days} day(s)`,
    hsnSac: HSN_SAC_CODES.RENTAL_CCTV_IT.code,
    quantity: i.quantity || 1,
    unitRatePaise: (i.dailyRentalPaise || i.dailyRentPaise || 0) * days,
    gstRatePercent: 18,
  }));

  // Add base setup fee if any
  items.push({
    description: "Installation, cabling & technician commissioning services",
    hsnSac: HSN_SAC_CODES.INSTALLATION_SERVICES.code,
    quantity: 1,
    unitRatePaise: 150000, // ₹1,500.00
    gstRatePercent: 18,
  });

  return createInvoice({
    clientName: booking.customerName || booking.customerPhone,
    clientGstin: clientGstin || booking.customerGstin,
    placeOfSupply,
    billingAddress: booking.venue || "Customer Site",
    items,
    advancePaidPaise: booking.advancePaidPaise || 0,
    bookingId: booking.id || booking.bookingId,
    issuedBy: actorId,
  });
}

export const createManualInvoice = (data) =>
  createInvoice({
    clientName: data.customerName || data.clientName,
    clientGstin: data.customerGstin || data.clientGstin,
    placeOfSupply: data.customerState
      ? data.customerState === "West Bengal"
        ? "19"
        : "27"
      : data.placeOfSupply || "19",
    items: (data.items || []).map((i) => ({
      description: i.description || "Service",
      hsnSac: i.hsnSac || "998525",
      quantity: i.quantity || 1,
      unitRatePaise: i.ratePaise || i.unitRatePaise || i.amountPaise || 0,
      gstRatePercent: i.gstRatePercent || 18,
    })),
    issuedBy: data.actorId || "DS-OWNER-01",
  });

export const createInvoiceFromBooking = (bookingId, actorId = "DS-OWNER-01") =>
  convertBookingToInvoice(typeof bookingId === "object" ? bookingId : { bookingId, actorId });

/**
 * Generates Receivables Ageing Report: 0-30 days, 31-60 days, 61-90 days, 90+ days.
 */
export function getReceivablesAgeingReport(currentDate = new Date()) {
  const now = new Date(currentDate).getTime();

  const buckets = {
    current_0_30: { label: "0-30 Days", count: 0, totalPaise: 0, invoices: [] },
    overdue_31_60: { label: "31-60 Days", count: 0, totalPaise: 0, invoices: [] },
    overdue_61_90: { label: "61-90 Days", count: 0, totalPaise: 0, invoices: [] },
    overdue_90_plus: { label: "90+ Days", count: 0, totalPaise: 0, invoices: [] },
  };

  let totalOutstandingPaise = 0;

  for (const inv of invoices.values()) {
    if (inv.status === InvoiceStatus.PAID || inv.status === InvoiceStatus.CANCELLED) {
      continue;
    }

    if (inv.balanceAmountPaise <= 0) continue;

    const dueTime = new Date(inv.dueDate).getTime();
    const daysOverdue = Math.max(0, Math.floor((now - dueTime) / 86400000));

    totalOutstandingPaise += inv.balanceAmountPaise;

    const itemSummary = {
      invoiceNumber: inv.invoiceNumber,
      clientName: inv.client.name,
      dueDate: inv.dueDate,
      daysOverdue,
      balanceAmountPaise: inv.balanceAmountPaise,
      balanceAmountRupees: (inv.balanceAmountPaise / 100).toFixed(2),
    };

    if (daysOverdue <= 30) {
      buckets.current_0_30.count++;
      buckets.current_0_30.totalPaise += inv.balanceAmountPaise;
      buckets.current_0_30.invoices.push(itemSummary);
    } else if (daysOverdue <= 60) {
      buckets.overdue_31_60.count++;
      buckets.overdue_31_60.totalPaise += inv.balanceAmountPaise;
      buckets.overdue_31_60.invoices.push(itemSummary);
    } else if (daysOverdue <= 90) {
      buckets.overdue_61_90.count++;
      buckets.overdue_61_90.totalPaise += inv.balanceAmountPaise;
      buckets.overdue_61_90.invoices.push(itemSummary);
    } else {
      buckets.overdue_90_plus.count++;
      buckets.overdue_90_plus.totalPaise += inv.balanceAmountPaise;
      buckets.overdue_90_plus.invoices.push(itemSummary);
    }
  }

  return {
    asOfDate: new Date(currentDate).toISOString(),
    totalOutstandingPaise,
    totalOutstandingRupees: (totalOutstandingPaise / 100).toFixed(2),
    buckets,
  };
}

/**
 * Generates an automated payment reminder message.
 */
export function generatePaymentReminder(invoiceNumber) {
  const invoice = invoices.get(invoiceNumber);
  if (!invoice) {
    throw new Error(`Invoice ${invoiceNumber} not found.`);
  }

  const balanceRupees = (invoice.balanceAmountPaise / 100).toFixed(2);
  const message = `Dear ${invoice.client.name}, this is a gentle reminder from M/S Dream Solutions regarding Invoice ${invoice.invoiceNumber}. Outstanding balance: INR ${balanceRupees}, due by ${invoice.dueDate.split("T")[0]}. Please settle via UPI: dreamsolutions@upi or NEFT to our account. Pay now: ${invoice.upiIntentUrl}`;

  return {
    invoiceNumber,
    clientName: invoice.client.name,
    balanceAmountPaise: invoice.balanceAmountPaise,
    balanceAmountRupees: balanceRupees,
    dueDate: invoice.dueDate,
    reminderText: message,
    upiIntentUrl: invoice.upiIntentUrl,
  };
}

export function _resetInvoiceStore() {
  invoices.clear();
  creditNotes.clear();
  _resetInvoiceRepository();
  _resetSequenceCounters();
}
export const _resetInvoiceService = _resetInvoiceStore;
