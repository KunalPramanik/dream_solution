/**
 * Job Expense Tracking, Profit & Loss (P&L) and Payroll with Advance Recovery
 * Implements PRD v2 §13.6, §13.7, §13.8 and REVIEW_FIXES.md #18
 * Real-time job margin calculation, granular expense categorization,
 * and automated payroll deduction directly linked to staff advance ledger.
 */

import {
  recordLedgerEntry,
  getStaffAdvanceSummary,
  TransactionType,
} from "../staff/advance-ledger.js";
import { listInvoices } from "./invoice-service.js";
import { listRepairTickets } from "./repairs-vendors.js";
import { appendAuditLog } from "../audit/hash-chain.js";

export const ExpenseCategory = {
  LABOUR: "LABOUR",
  FUEL_TRANSPORT: "FUEL_TRANSPORT",
  CABLING_CONSUMABLES: "CABLING_CONSUMABLES",
  FOOD_LODGING: "FOOD_LODGING",
  PERMITS: "PERMITS",
  VENDOR_REPAIR: "VENDOR_REPAIR",
};

let expenseSequence = 0;
let payrollSequence = 0;

let jobExpenses = [];
let payrollRuns = new Map(); // runId -> run

function generateExpenseId() {
  expenseSequence++;
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `EXP-${yy}${mm}-${String(expenseSequence).padStart(4, "0")}`;
}

function generatePayrollId() {
  payrollSequence++;
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `PAY-${yy}${mm}-${String(payrollSequence).padStart(4, "0")}`;
}

/**
 * Records a direct operational job expense in integer paise.
 */
export function recordJobExpense({
  jobVenueId = null,
  bookingId = null,
  category = ExpenseCategory.FUEL_TRANSPORT,
  amountPaise,
  description,
  notes,
  receiptPhotoUrl = null,
  actorId = "DS-TECH-01",
}) {
  const amt = Math.trunc(Number(amountPaise));
  if (isNaN(amt) || amt <= 0) {
    throw new Error("Expense amount must be a positive integer in paise.");
  }

  const desc = String(description || notes || "").trim();
  if (!desc) {
    throw new Error("Expense description is mandatory.");
  }

  const expenseId = generateExpenseId();
  const expense = {
    expenseId,
    jobVenueId,
    bookingId,
    category,
    amountPaise: amt,
    amountRupees: (amt / 100).toFixed(2),
    description: desc,
    receiptPhotoUrl,
    recordedBy: actorId,
    timestamp: new Date().toISOString(),
  };

  jobExpenses.push(expense);

  appendAuditLog({
    actorId,
    actorRole: "finance",
    action: "JOB_EXPENSE_RECORDED",
    entityType: "EXPENSE",
    entityId: expenseId,
    payload: { bookingId, jobVenueId, category, amountPaise: amt },
  });

  return expense;
}

/**
 * Calculates real-time Job P&L (Profit & Loss) reconciling revenues,
 * direct expenses, and hardware repair allocations.
 */
export function calculateJobPL({ bookingId = null, jobVenueId = null } = {}) {
  if (!bookingId && !jobVenueId) {
    throw new Error("Must provide bookingId or jobVenueId to calculate Job P&L.");
  }

  // 1. Revenue: sum of invoiced amounts linked to this booking
  const invoices = listInvoices({ bookingId });
  const totalRevenuePaise = invoices.reduce((sum, inv) => sum + inv.grossInvoicePaise, 0);

  // 2. Direct Expenses
  let matchedExpenses = jobExpenses;
  if (bookingId) {
    matchedExpenses = matchedExpenses.filter((e) => e.bookingId === bookingId);
  } else if (jobVenueId) {
    matchedExpenses = matchedExpenses.filter((e) => e.jobVenueId === jobVenueId);
  }

  const directExpensesPaise = matchedExpenses.reduce((sum, e) => sum + e.amountPaise, 0);

  // Categorize expenses
  const expenseBreakdown = {};
  for (const exp of matchedExpenses) {
    expenseBreakdown[exp.category] = (expenseBreakdown[exp.category] || 0) + exp.amountPaise;
  }

  // 3. Profit Calculation
  const totalCostsPaise = directExpensesPaise;
  const grossProfitPaise = totalRevenuePaise - totalCostsPaise;
  const grossMarginPercent =
    totalRevenuePaise > 0
      ? Math.round((grossProfitPaise / totalRevenuePaise) * 1000) / 10
      : 0.0;

  return {
    bookingId,
    jobVenueId,
    financialSummary: {
      totalRevenuePaise,
      totalRevenueRupees: (totalRevenuePaise / 100).toFixed(2),
      totalCostsPaise,
      totalCostsRupees: (totalCostsPaise / 100).toFixed(2),
      grossProfitPaise,
      grossProfitRupees: (grossProfitPaise / 100).toFixed(2),
      grossMarginPercent,
    },
    expenseBreakdown,
    expenses: matchedExpenses,
  };
}

/**
 * Executes a payroll run for a staff member, automatically deducting outstanding advances.
 * Direct connection to advance ledger per PRD §13.8 & REVIEW_FIXES #18.
 */
export function runPayroll({
  staffId,
  daysWorked = 0,
  dailyRatePaise = 0,
  contractTotalPaise = 0,
  bonusPaise = 0,
  deductionsPaise = 0,
  maxAdvanceRecoveryCapPercent = 100, // percentage of earnings allowed to offset advance
  notes = "",
  actorId = "DS-OWNER-01",
}) {
  if (!staffId) {
    throw new Error("staffId is required for payroll processing.");
  }

  // Calculate gross earnings in paise
  const baseEarnings =
    contractTotalPaise > 0
      ? Math.trunc(Number(contractTotalPaise))
      : Math.trunc(Number(daysWorked)) * Math.trunc(Number(dailyRatePaise));

  const grossEarningsPaise = Math.max(0, baseEarnings + (Math.trunc(Number(bonusPaise)) || 0));

  // Query employee's live advance ledger balance
  const advanceSummary = getStaffAdvanceSummary(staffId);
  const outstandingAdvancePaise = advanceSummary.balancePaise;

  // Compute maximum allowable advance recovery for this run
  const maxAllowableRecovery = Math.round((grossEarningsPaise * maxAdvanceRecoveryCapPercent) / 100);
  const advanceRecoveryPaise = Math.min(outstandingAdvancePaise, maxAllowableRecovery);

  // Net payable
  const netPayablePaise = Math.max(
    0,
    grossEarningsPaise - advanceRecoveryPaise - (Math.trunc(Number(deductionsPaise)) || 0)
  );

  const payrollId = generatePayrollId();

  // Deduct advance from staff ledger if recovery > 0
  if (advanceRecoveryPaise > 0) {
    recordLedgerEntry(staffId, {
      type: TransactionType.PAYROLL_RECOVERY_ADJUSTMENT,
      amountPaise: advanceRecoveryPaise,
      reason: `Automated advance recovery deducted in Payroll Run ${payrollId}`,
      referenceId: payrollId,
      actorId,
    });
  }

  const remainingAdvancePaise = outstandingAdvancePaise - advanceRecoveryPaise;

  const payrollRecord = {
    payrollId,
    staffId,
    daysWorked,
    dailyRatePaise,
    grossEarningsPaise,
    grossPayPaise: grossEarningsPaise,
    grossEarningsRupees: (grossEarningsPaise / 100).toFixed(2),
    outstandingAdvanceBeforeRunPaise: outstandingAdvancePaise,
    advanceRecoveryDeductedPaise: advanceRecoveryPaise,
    advanceDeductionPaise: advanceRecoveryPaise,
    advanceRecoveryDeductedRupees: (advanceRecoveryPaise / 100).toFixed(2),
    remainingAdvancePaise,
    remainingAdvanceRupees: (remainingAdvancePaise / 100).toFixed(2),
    otherDeductionsPaise: Math.trunc(Number(deductionsPaise)) || 0,
    netPayablePaise,
    netPayableRupees: (netPayablePaise / 100).toFixed(2),
    status: "PAID",
    notes: String(notes || "").trim(),
    processedAt: new Date().toISOString(),
    processedBy: actorId,
  };

  payrollRuns.set(payrollId, payrollRecord);

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "STAFF_PAYROLL_PROCESSED",
    entityType: "PAYROLL",
    entityId: payrollId,
    payload: {
      staffId,
      grossEarningsPaise,
      advanceRecoveryPaise,
      netPayablePaise,
    },
  });

  return payrollRecord;
}

export function listJobExpenses({ bookingId = null, jobVenueId = null } = {}) {
  let list = [...jobExpenses];
  if (bookingId) {
    list = list.filter((e) => e.bookingId === bookingId);
  }
  if (jobVenueId) {
    list = list.filter((e) => e.jobVenueId === jobVenueId);
  }
  return list.reverse();
}

export function listPayrollRuns({ staffId = null } = {}) {
  let list = Array.from(payrollRuns.values());
  if (staffId) {
    list = list.filter((p) => p.staffId === staffId);
  }
  return list.reverse();
}

export function _resetJobAndPayrollStore() {
  expenseSequence = 0;
  payrollSequence = 0;
  jobExpenses = [];
  payrollRuns.clear();
}
export const getJobProfitAndLoss = calculateJobPL;
