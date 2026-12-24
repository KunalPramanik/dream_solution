import crypto from "crypto";
import { appendAuditLog } from "../audit/hash-chain.js";
import {
  ExpenseCategory,
  ExpenseStatus,
  PaymentMode,
  computeDuplicateHash,
  evaluateExpensePolicy,
  DEFAULT_EXPENSE_POLICIES,
} from "./expense-policy.js";

// In-memory data store for expenses and advances
const expenses = new Map(); // id -> expenseRecord
const duplicateIndex = new Map(); // duplicateHash -> expenseId
const employeeAdvances = new Map(); // employeeId -> [{ advanceId, amountPaise, settledPaise, date, notes }]

let expenseSeq = 0;

function generateExpenseId() {
  expenseSeq++;
  const d = new Date();
  const ym = `${String(d.getFullYear()).slice(-2)}${String(d.getMonth() + 1).padStart(2, "0")}`;
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `EXP-${ym}-${String(expenseSeq).padStart(4, "0")}-${suffix}`;
}

function generateAdvanceId() {
  const d = new Date();
  const ym = `${String(d.getFullYear()).slice(-2)}${String(d.getMonth() + 1).padStart(2, "0")}`;
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `ADV-${ym}-${suffix}`;
}

/**
 * Creates and submits an expense claim
 */
export function recordEmployeeExpense({
  employeeId,
  employeeName = "Staff",
  jobId = null,
  venueId = null,
  category = ExpenseCategory.OTHER,
  amountPaise,
  gstAmountPaise = 0,
  vendorName = "",
  billNumber = "",
  billDate = new Date().toISOString().split("T")[0],
  paymentMode = PaymentMode.CASH,
  receiptFiles = [],
  notes = "",
  geoLat = null,
  geoLng = null,
  deviceId = "web-client",
  petrolData = null,
  status = ExpenseStatus.SUBMITTED,
}) {
  if (!employeeId) {
    throw new Error("employeeId is required.");
  }

  const amt = Number(amountPaise);
  if (!amt || amt <= 0 || !Number.isInteger(amt)) {
    throw new Error("Amount must be a positive integer in paise.");
  }

  // 1. Evaluate policy
  const policyResult = evaluateExpensePolicy({
    category,
    amountPaise: amt,
    receiptFiles,
    billDate,
    petrolData,
  });

  if (!policyResult.valid) {
    const errorMsg = policyResult.violations.map((v) => v.message).join(" ");
    throw new Error(`Expense policy violation: ${errorMsg}`);
  }

  // 2. Duplicate detection
  const duplicateHash = computeDuplicateHash({
    amountPaise: amt,
    billDate,
    vendorName,
    billNumber,
  });

  if (duplicateIndex.has(duplicateHash)) {
    const existingId = duplicateIndex.get(duplicateHash);
    const existing = expenses.get(existingId);
    if (existing && existing.status !== ExpenseStatus.REJECTED) {
      throw new Error(
        `Duplicate bill detected: matches existing claim ${existingId} (₹${(amt / 100).toFixed(2)} at ${vendorName} on ${billDate}).`
      );
    }
  }

  const id = generateExpenseId();
  const now = new Date().toISOString();

  const record = {
    id,
    employeeId,
    employeeName,
    jobId,
    venueId,
    category,
    amountPaise: amt,
    gstAmountPaise: Number(gstAmountPaise) || 0,
    vendorName: String(vendorName || "").trim(),
    billNumber: String(billNumber || "").trim(),
    billDate,
    paymentMode,
    receiptFiles: Array.isArray(receiptFiles) ? receiptFiles : [],
    notes: String(notes || "").trim(),
    geoLat,
    geoLng,
    deviceId,
    petrolData: category === ExpenseCategory.PETROL_FUEL ? petrolData : null,
    status,
    policyWarnings: policyResult.warnings,
    requiresOwnerEscalation: policyResult.requiresOwnerEscalation,
    approvals: [],
    rejectionReason: null,
    paidAt: null,
    paymentReference: null,
    duplicateHash,
    createdAt: now,
    updatedAt: now,
  };

  expenses.set(id, record);
  duplicateIndex.set(duplicateHash, id);

  appendAuditLog({
    actorId: employeeId,
    actorRole: "staff",
    action: "EXPENSE_SUBMITTED",
    entityType: "EXPENSE",
    entityId: id,
    payload: {
      category,
      amountPaise: amt,
      jobId,
      venueId,
      vendorName,
      warningsCount: policyResult.warnings.length,
    },
  });

  return record;
}

/**
 * Approves an expense claim (by supervisor or owner)
 */
export function approveExpense({ expenseId, approverId, approverRole = "supervisor", notes = "" }) {
  const record = expenses.get(expenseId);
  if (!record) {
    throw new Error(`Expense not found: ${expenseId}`);
  }

  if (record.status === ExpenseStatus.APPROVED || record.status === ExpenseStatus.PAID) {
    return record; // idempotent
  }

  if (record.status === ExpenseStatus.REJECTED) {
    throw new Error(`Cannot approve a previously rejected expense: ${expenseId}`);
  }

  const now = new Date().toISOString();
  record.approvals.push({
    approverId,
    approverRole,
    notes,
    timestamp: now,
  });

  // If claim requires owner escalation and current approver is supervisor, set to SUPERVISOR_APPROVED
  if (record.requiresOwnerEscalation && approverRole !== "admin" && approverRole !== "owner") {
    record.status = ExpenseStatus.SUPERVISOR_APPROVED;
  } else {
    record.status = ExpenseStatus.APPROVED;
  }
  record.updatedAt = now;

  appendAuditLog({
    actorId: approverId,
    actorRole: approverRole,
    action: "EXPENSE_APPROVED",
    entityType: "EXPENSE",
    entityId: expenseId,
    payload: {
      newStatus: record.status,
      approverRole,
      amountPaise: record.amountPaise,
    },
  });

  return record;
}

/**
 * Rejects an expense claim with a mandatory reason
 */
export function rejectExpense({ expenseId, approverId, approverRole = "supervisor", reason }) {
  if (!reason || !String(reason).trim()) {
    throw new Error("A rejection reason is mandatory.");
  }

  const record = expenses.get(expenseId);
  if (!record) {
    throw new Error(`Expense not found: ${expenseId}`);
  }

  const now = new Date().toISOString();
  record.status = ExpenseStatus.REJECTED;
  record.rejectionReason = String(reason).trim();
  record.updatedAt = now;

  appendAuditLog({
    actorId: approverId,
    actorRole: approverRole,
    action: "EXPENSE_REJECTED",
    entityType: "EXPENSE",
    entityId: expenseId,
    payload: {
      reason,
      approverRole,
      amountPaise: record.amountPaise,
    },
  });

  return record;
}

/**
 * Marks an approved expense as PAID / reimbursed or settles against staff advance
 */
export function markExpensePaid({ expenseId, paidBy = "DS-OWNER-01", paymentReference = "BANK-NEFT-001" }) {
  const record = expenses.get(expenseId);
  if (!record) {
    throw new Error(`Expense not found: ${expenseId}`);
  }

  if (record.status !== ExpenseStatus.APPROVED) {
    throw new Error(`Only approved expenses can be paid. Current status: ${record.status}`);
  }

  const now = new Date().toISOString();
  record.status = ExpenseStatus.PAID;
  record.paidAt = now;
  record.paymentReference = paymentReference;
  record.updatedAt = now;

  // Settle against advances if paymentMode is COMPANY_ADVANCE
  if (record.paymentMode === PaymentMode.COMPANY_ADVANCE) {
    settleExpenseAgainstAdvance(record.employeeId, record.amountPaise);
  }

  appendAuditLog({
    actorId: paidBy,
    actorRole: "owner",
    action: "EXPENSE_PAID",
    entityType: "EXPENSE",
    entityId: expenseId,
    payload: {
      amountPaise: record.amountPaise,
      paymentReference,
      paymentMode: record.paymentMode,
    },
  });

  return record;
}

/**
 * Issues an advance to an employee
 */
export function issueStaffAdvance({
  employeeId,
  amountPaise,
  issuedBy = "DS-OWNER-01",
  notes = "Operational advance",
}) {
  const amt = Number(amountPaise);
  if (!amt || amt <= 0 || !Number.isInteger(amt)) {
    throw new Error("Advance amount must be a positive integer in paise.");
  }

  const advanceId = generateAdvanceId();
  const advance = {
    advanceId,
    employeeId,
    amountPaise: amt,
    settledPaise: 0,
    issuedBy,
    notes,
    createdAt: new Date().toISOString(),
  };

  const list = employeeAdvances.get(employeeId) || [];
  list.push(advance);
  employeeAdvances.set(employeeId, list);

  appendAuditLog({
    actorId: issuedBy,
    actorRole: "owner",
    action: "STAFF_ADVANCE_ISSUED",
    entityType: "ADVANCE",
    entityId: advanceId,
    payload: { employeeId, amountPaise: amt, notes },
  });

  return advance;
}

/**
 * Calculates current outstanding advance balance for an employee (in paise)
 */
export function getStaffAdvanceBalance(employeeId) {
  const list = employeeAdvances.get(employeeId) || [];
  let totalIssued = 0;
  let totalSettled = 0;
  for (const adv of list) {
    totalIssued += adv.amountPaise;
    totalSettled += adv.settledPaise;
  }
  return {
    employeeId,
    totalIssuedPaise: totalIssued,
    totalSettledPaise: totalSettled,
    outstandingPaise: Math.max(0, totalIssued - totalSettled),
    advances: list,
  };
}

/**
 * Settles amount against outstanding employee advances
 */
function settleExpenseAgainstAdvance(employeeId, amountPaise) {
  const list = employeeAdvances.get(employeeId) || [];
  let remainingToSettle = amountPaise;

  for (const adv of list) {
    const unSettled = adv.amountPaise - adv.settledPaise;
    if (unSettled > 0) {
      const deduction = Math.min(unSettled, remainingToSettle);
      adv.settledPaise += deduction;
      remainingToSettle -= deduction;
      if (remainingToSettle <= 0) break;
    }
  }
}

/**
 * Lists expenses with optional filters and access control
 */
export function listExpenses({
  employeeId = null,
  jobId = null,
  venueId = null,
  category = null,
  status = null,
  month = null, // e.g. "2026-11"
} = {}) {
  let results = Array.from(expenses.values());

  if (employeeId) {
    results = results.filter((e) => e.employeeId === employeeId);
  }
  if (jobId) {
    results = results.filter((e) => e.jobId === jobId);
  }
  if (venueId) {
    results = results.filter((e) => e.venueId === venueId);
  }
  if (category) {
    results = results.filter((e) => e.category === category);
  }
  if (status) {
    results = results.filter((e) => e.status === status);
  }
  if (month) {
    results = results.filter((e) => e.billDate.startsWith(month));
  }

  // Sort by date descending
  return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getExpenseById(id) {
  return expenses.get(id) || null;
}

/**
 * Computes Owner dashboard summary
 */
export function getExpenseDashboardSummary() {
  const all = Array.from(expenses.values());

  let totalSpentPaise = 0;
  let pendingApprovalPaise = 0;
  let paidPaise = 0;

  const spendByCategory = {};
  const spendByEmployee = {};
  const spendByJob = {};
  const spendByMonth = {};
  const violationsList = [];
  const gallery = [];

  for (const exp of all) {
    if (exp.status === ExpenseStatus.APPROVED || exp.status === ExpenseStatus.PAID) {
      totalSpentPaise += exp.amountPaise;
    }
    if (exp.status === ExpenseStatus.SUBMITTED || exp.status === ExpenseStatus.SUPERVISOR_APPROVED) {
      pendingApprovalPaise += exp.amountPaise;
    }
    if (exp.status === ExpenseStatus.PAID) {
      paidPaise += exp.amountPaise;
    }

    // Category breakdown
    spendByCategory[exp.category] = (spendByCategory[exp.category] || 0) + exp.amountPaise;

    // Employee breakdown
    spendByEmployee[exp.employeeId] = spendByEmployee[exp.employeeId] || {
      employeeId: exp.employeeId,
      employeeName: exp.employeeName,
      totalPaise: 0,
      count: 0,
    };
    spendByEmployee[exp.employeeId].totalPaise += exp.amountPaise;
    spendByEmployee[exp.employeeId].count += 1;

    // Job breakdown
    if (exp.jobId) {
      spendByJob[exp.jobId] = (spendByJob[exp.jobId] || 0) + exp.amountPaise;
    }

    // Month breakdown
    const m = exp.billDate.slice(0, 7);
    spendByMonth[m] = (spendByMonth[m] || 0) + exp.amountPaise;

    // Violations / warnings
    if (exp.policyWarnings && exp.policyWarnings.length > 0) {
      violationsList.push({
        expenseId: exp.id,
        employeeName: exp.employeeName,
        amountPaise: exp.amountPaise,
        warnings: exp.policyWarnings,
      });
    }

    // Bill gallery items
    if (exp.receiptFiles && exp.receiptFiles.length > 0) {
      gallery.push({
        expenseId: exp.id,
        employeeName: exp.employeeName,
        category: exp.category,
        amountPaise: exp.amountPaise,
        date: exp.billDate,
        files: exp.receiptFiles,
      });
    }
  }

  // Top spenders sorted
  const topSpenders = Object.values(spendByEmployee)
    .sort((a, b) => b.totalPaise - a.totalPaise)
    .slice(0, 5);

  return {
    totalSpentPaise,
    pendingApprovalPaise,
    paidPaise,
    totalClaimsCount: all.length,
    spendByCategory,
    spendByJob,
    spendByMonth,
    topSpenders,
    violationsList,
    gallery,
  };
}

/**
 * RFC-4180 compliant CSV export
 */
export function exportExpensesCSV(filter = {}) {
  const list = listExpenses(filter);
  const headers = [
    "Expense ID",
    "Date",
    "Employee ID",
    "Employee Name",
    "Category",
    "Amount (INR)",
    "Vendor",
    "Bill No",
    "Payment Mode",
    "Job ID",
    "Venue ID",
    "Status",
    "Payment Reference",
  ];

  const escapeCSV = (val) => {
    const s = String(val === null || val === undefined ? "" : val).replace(/"/g, '""');
    return `"${s}"`;
  };

  const rows = [headers.map(escapeCSV).join(",")];

  for (const exp of list) {
    rows.push(
      [
        exp.id,
        exp.billDate,
        exp.employeeId,
        exp.employeeName,
        exp.category,
        (exp.amountPaise / 100).toFixed(2),
        exp.vendorName,
        exp.billNumber,
        exp.paymentMode,
        exp.jobId || "",
        exp.venueId || "",
        exp.status,
        exp.paymentReference || "",
      ]
        .map(escapeCSV)
        .join(",")
    );
  }

  return rows.join("\r\n");
}

export function _resetExpenseStore() {
  expenses.clear();
  duplicateIndex.clear();
  employeeAdvances.clear();
  expenseSeq = 0;
}
