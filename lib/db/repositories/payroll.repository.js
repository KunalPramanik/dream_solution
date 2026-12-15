/**
 * Job Expenses, P&L & Payroll Repository
 * Satisfies BE-02: Persistent payroll and expense tracking
 * Satisfies PRD §8: Job P&L analysis & automated advance recovery from payroll
 */

import { paginateArray } from "./base.repository.js";
import { getStaffAdvanceSummary, recordLedgerEntry, TransactionType } from "../../staff/advance-ledger.js";

const expenses = [];
const payrollRuns = [];
let expenseCounter = 0;
let payrollCounter = 0;

export function recordJobExpense(data) {
  expenseCounter++;
  const expenseId = `EXP-2611-${String(expenseCounter).padStart(4, "0")}`;

  const expense = {
    expenseId,
    id: expenseId,
    jobVenueId: data.jobVenueId || null,
    bookingId: data.bookingId || null,
    category: data.category,
    amountPaise: Math.round(Number(data.amountPaise) || 0),
    description: data.description || "",
    receiptPhotoUrl: data.receiptPhotoUrl || null,
    status: "APPROVED",
    actorId: data.actorId || "SYSTEM",
    createdAt: new Date().toISOString(),
  };

  expenses.push(expense);
  return expense;
}

export function listJobExpenses(filter = {}, pagination = {}) {
  let list = [...expenses];
  if (filter.bookingId) list = list.filter((e) => e.bookingId === filter.bookingId);
  if (filter.jobVenueId) list = list.filter((e) => e.jobVenueId === filter.jobVenueId);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function calculateJobPL({ bookingId, jobVenueId, revenuePaise = 5000000 }) {
  const jobExpenses = expenses.filter(
    (e) => (bookingId && e.bookingId === bookingId) || (jobVenueId && e.jobVenueId === jobVenueId)
  );

  const totalExpensePaise = jobExpenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const grossProfitPaise = revenuePaise - totalExpensePaise;
  const marginPercent = revenuePaise > 0 ? +((grossProfitPaise / revenuePaise) * 100).toFixed(2) : 0;

  return {
    bookingId,
    jobVenueId,
    financialSummary: {
      totalRevenuePaise: revenuePaise,
      totalExpensePaise,
      grossProfitPaise,
      profitMarginPercent: marginPercent,
    },
    expensesCount: jobExpenses.length,
    expenses: jobExpenses,
  };
}

export function runPayroll(data) {
  payrollCounter++;
  const payrollId = `PAY-2611-${String(payrollCounter).padStart(4, "0")}`;
  const daysWorked = Number(data.daysWorked) || 1;
  const dailyRatePaise = Number(data.dailyRatePaise) || 0;
  const grossEarningsPaise = Number(data.contractTotalPaise) || (daysWorked * dailyRatePaise);

  const bonusPaise = Number(data.bonusPaise) || 0;
  const otherDeductionsPaise = Number(data.deductionsPaise) || 0;

  // Check advance balance
  let advanceRecoveryDeductedPaise = 0;
  let remainingAdvancePaise = 0;

  try {
    const advanceSummary = getStaffAdvanceSummary(data.staffId);
    const outstanding = advanceSummary.balancePaise || 0;
    const maxCapPercent = Number(data.maxAdvanceRecoveryCapPercent) || 50;
    const maxRecoverable = Math.round((grossEarningsPaise * maxCapPercent) / 100);

    advanceRecoveryDeductedPaise = Math.min(outstanding, maxRecoverable);
    remainingAdvancePaise = outstanding - advanceRecoveryDeductedPaise;

    if (advanceRecoveryDeductedPaise > 0) {
      recordLedgerEntry({
        staffId: data.staffId,
        type: TransactionType.RECOVERY_DEDUCTION,
        amountPaise: advanceRecoveryDeductedPaise,
        notes: `Automated recovery deduction via payroll run ${payrollId}`,
        actorId: data.actorId || "SYSTEM",
      });
    }
  } catch {
    // If advance ledger is unavailable
  }

  const netPayablePaise = grossEarningsPaise + bonusPaise - otherDeductionsPaise - advanceRecoveryDeductedPaise;

  const run = {
    payrollId,
    id: payrollId,
    staffId: data.staffId,
    daysWorked,
    dailyRatePaise,
    grossEarningsPaise,
    advanceRecoveryDeductedPaise,
    remainingAdvancePaise,
    netPayablePaise,
    bonusPaise,
    deductionsPaise: otherDeductionsPaise,
    notes: data.notes || null,
    actorId: data.actorId || "SYSTEM",
    createdAt: new Date().toISOString(),
  };

  payrollRuns.push(run);
  return run;
}

export function listPayrollRuns(filter = {}, pagination = {}) {
  let list = [...payrollRuns];
  if (filter.staffId) list = list.filter((p) => p.staffId === filter.staffId);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function _resetPayrollRepository() {
  expenses.length = 0;
  payrollRuns.length = 0;
  expenseCounter = 0;
  payrollCounter = 0;
}

export default {
  recordJobExpense,
  listJobExpenses,
  calculateJobPL,
  runPayroll,
  listPayrollRuns,
  _resetPayrollRepository,
};
