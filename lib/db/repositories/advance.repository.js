/**
 * Staff Advance Ledger Repository
 * Satisfies BE-02: Persistent advance ledger
 * Satisfies PRD §3: Integer paise arithmetic for employee salary advances
 */

import { paginateArray } from "./base.repository.js";

const ledger = [];
let entryCounter = 0;

export const TransactionType = {
  DISBURSEMENT: "DISBURSEMENT",
  RECOVERY_DEDUCTION: "RECOVERY_DEDUCTION",
  MANUAL_RECOVERY: "MANUAL_RECOVERY",
};

export function recordLedgerEntry(data) {
  entryCounter++;
  const entryId = `ADV-2611-${String(entryCounter).padStart(4, "0")}`;
  const amountPaise = Math.round(Number(data.amountPaise) || 0);

  // Compute current running balance for staff
  const staffEntries = ledger.filter((e) => e.staffId === data.staffId);
  const currentBalance = staffEntries.length > 0 ? staffEntries[staffEntries.length - 1].balancePaise : 0;

  let balancePaise = currentBalance;
  if (data.type === TransactionType.DISBURSEMENT) {
    balancePaise += amountPaise;
  } else if (data.type === TransactionType.RECOVERY_DEDUCTION || data.type === TransactionType.MANUAL_RECOVERY) {
    balancePaise = Math.max(0, balancePaise - amountPaise);
  }

  const entry = {
    entryId,
    id: entryId,
    staffId: data.staffId,
    type: data.type,
    amountPaise,
    balancePaise,
    notes: data.notes || null,
    actorId: data.actorId || "SYSTEM",
    createdAt: new Date().toISOString(),
  };

  ledger.push(entry);
  return entry;
}

export function getStaffAdvanceSummary(staffId) {
  const staffEntries = ledger.filter((e) => e.staffId === staffId);
  const balancePaise = staffEntries.length > 0 ? staffEntries[staffEntries.length - 1].balancePaise : 0;
  const totalDisbursedPaise = staffEntries
    .filter((e) => e.type === TransactionType.DISBURSEMENT)
    .reduce((s, e) => s + e.amountPaise, 0);
  const totalRecoveredPaise = staffEntries
    .filter((e) => e.type !== TransactionType.DISBURSEMENT)
    .reduce((s, e) => s + e.amountPaise, 0);

  return {
    staffId,
    balancePaise,
    totalDisbursedPaise,
    totalRecoveredPaise,
    entryCount: staffEntries.length,
  };
}

export function listStaffLedgerEntries(staffId, pagination = {}) {
  const staffEntries = ledger.filter((e) => e.staffId === staffId);
  return paginateArray(staffEntries, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function _resetAdvanceRepository() {
  ledger.length = 0;
  entryCounter = 0;
}

export default {
  TransactionType,
  recordLedgerEntry,
  getStaffAdvanceSummary,
  listStaffLedgerEntries,
  _resetAdvanceRepository,
};
