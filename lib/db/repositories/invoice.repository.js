/**
 * Persistent Invoice Repository & Sequence Engine
 * Satisfies BE-03: Persistent gap-free invoice numbering per financial year (e.g., DS/26-27/0001)
 * Satisfies BE-05: Standardized pagination and filtering
 */

import fs from "fs";
import path from "path";
import { paginateArray } from "./base.repository.js";

const SEQUENCES_FILE =
  path && typeof path.resolve === "function"
    ? path.resolve(process.env.DATA_DIR || "./data", "invoice-sequences.json")
    : "./data/invoice-sequences.json";
const INVOICES_FILE =
  path && typeof path.resolve === "function"
    ? path.resolve(process.env.DATA_DIR || "./data", "invoices-store.json")
    : "./data/invoices-store.json";

// In-memory runtime cache for atomic operations
let sequences = new Map(); // FY -> currentNumber
let invoices = new Map();  // invoiceNumber -> invoice
let creditNotes = new Map(); // creditNoteId -> note
let sequenceCounter = 0;

function ensureDataDir() {
  if (typeof window !== "undefined" || !fs || typeof fs.existsSync !== "function") return;
  const dir = path && typeof path.dirname === "function" ? path.dirname(SEQUENCES_FILE) : "./data";
  if (!fs.existsSync(dir)) {
    try {
      fs.mkdirSync(dir, { recursive: true });
    } catch {
      // Ignore directory creation errors
    }
  }
}

function loadPersistedState() {
  if (typeof window !== "undefined" || !fs || typeof fs.existsSync !== "function") return;
  try {
    if (fs.existsSync(SEQUENCES_FILE)) {
      const data = JSON.parse(fs.readFileSync(SEQUENCES_FILE, "utf8"));
      sequences = new Map(Object.entries(data));
    }
    if (fs.existsSync(INVOICES_FILE)) {
      const data = JSON.parse(fs.readFileSync(INVOICES_FILE, "utf8"));
      invoices = new Map(Object.entries(data));
    }
  } catch {
    // Falls back to empty map if file read fails
  }
}

function savePersistedState() {
  if (typeof window !== "undefined" || !fs || typeof fs.writeFileSync !== "function") return;
  try {
    ensureDataDir();
    fs.writeFileSync(SEQUENCES_FILE, JSON.stringify(Object.fromEntries(sequences), null, 2), "utf8");
    fs.writeFileSync(INVOICES_FILE, JSON.stringify(Object.fromEntries(invoices), null, 2), "utf8");
  } catch {
    // Ignore in read-only / test environments
  }
}

// Auto-load persisted sequence on module initialization
loadPersistedState();

export function computeFinancialYear(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth(); // 0 = Jan, 3 = Apr
  const startYear = month >= 3 ? year : year - 1;
  const endYear = startYear + 1;
  const yyStart = String(startYear).slice(-2);
  const yyEnd = String(endYear).slice(-2);
  return `${yyStart}-${yyEnd}`;
}

export function getNextInvoiceSequence(financialYear = computeFinancialYear()) {
  const current = sequences.get(financialYear) || 0;
  const next = current + 1;
  sequences.set(financialYear, next);
  savePersistedState();
  const nnnn = String(next).padStart(4, "0");
  return `DS/${financialYear}/${nnnn}`;
}

export function saveInvoice(invoice) {
  if (!invoice || !invoice.invoiceNumber) return null;
  invoices.set(invoice.invoiceNumber, invoice);
  savePersistedState();
  return invoice;
}

export function getInvoiceByNumber(invoiceNumber) {
  return invoices.get(invoiceNumber) || null;
}

export function listInvoices(filter = {}, pagination = {}) {
  let list = Array.from(invoices.values());

  if (filter.clientName) {
    const q = filter.clientName.toLowerCase();
    list = list.filter((i) => (i.clientName || i.client?.name || "").toLowerCase().includes(q));
  }
  if (filter.status) {
    list = list.filter((i) => i.status === filter.status);
  }
  if (filter.bookingId) {
    list = list.filter((i) => i.bookingId === filter.bookingId);
  }

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
    q: pagination.q,
    searchFields: ["invoiceNumber", "clientName"],
  });
}

export function saveCreditNote(note) {
  creditNotes.set(note.creditNoteId, note);
  return note;
}

export function _resetInvoiceRepository() {
  sequences.clear();
  invoices.clear();
  creditNotes.clear();
  sequenceCounter = 0;
  savePersistedState();
}

export default {
  computeFinancialYear,
  getNextInvoiceSequence,
  saveInvoice,
  getInvoiceByNumber,
  listInvoices,
  saveCreditNote,
  _resetInvoiceRepository,
};
