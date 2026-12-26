import crypto from "crypto";
import { appendAuditLog } from "../audit/hash-chain.js";

// In-memory ledger: staffId -> Array of transactions
const ledgerStore = new Map();

export const TransactionType = {
  ADVANCE_ISSUED: "ADVANCE_ISSUED",
  ADVANCE_GIVEN: "ADVANCE_ISSUED",
  PAYMENT_RECEIVED: "PAYMENT_RECEIVED",
  CONTRACT_TOTAL_SET: "CONTRACT_TOTAL_SET",
  PAYROLL_RECOVERY_ADJUSTMENT: "PAYROLL_RECOVERY_ADJUSTMENT",
};

/**
 * Ensures money amounts are integer paise (1 INR = 100 paise)
 */
export function toPaise(amountInRupees) {
  return Math.round(Number(amountInRupees) * 100);
}

export function toRupees(amountInPaise) {
  return (Number(amountInPaise) / 100).toFixed(2);
}

/**
 * Appends a financial entry to the staff member's ledger.
 * All amounts must be in integer paise.
 */
export function recordLedgerEntry(staffIdOrPayload, options = {}) {
  let staffId = staffIdOrPayload;
  let opts = options;
  if (typeof staffIdOrPayload === "object" && staffIdOrPayload !== null) {
    staffId = staffIdOrPayload.staffId;
    opts = staffIdOrPayload;
  }
  const { type, amountPaise, reason = "", notes = "", referenceId = null, actorId = "DS-OWNER-01" } = opts;
  const entryReason = reason || notes || "Ledger entry";

  if (!staffId || !type || amountPaise === undefined || amountPaise === null) {
    throw new Error("staffId, type, and amountPaise are mandatory.");
  }

  const integerPaise = Math.trunc(Number(amountPaise));
  if (isNaN(integerPaise)) {
    throw new Error("amountPaise must be an integer.");
  }

  const staffEntries = ledgerStore.get(staffId) || [];

  const entry = {
    id: `TXN-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    staffId,
    type,
    amountPaise: integerPaise,
    reason: String(entryReason).trim(),
    referenceId,
    timestamp: new Date().toISOString(),
  };

  staffEntries.push(entry);
  ledgerStore.set(staffId, staffEntries);

  appendAuditLog({
    actorId,
    actorRole: "finance",
    action: `LEDGER_${type}`,
    entityType: "staff_ledger",
    entityId: staffId,
    payload: { txnId: entry.id, type, amountPaise: integerPaise, reason },
  });

  return entry;
}

/**
 * Computes the net outstanding advance balance in paise.
 * Balance = Advances Issued - Payments Received - Payroll Recoveries
 */
export function getStaffBalance(staffId) {
  const entries = ledgerStore.get(staffId) || [];
  let balancePaise = 0;

  for (const entry of entries) {
    switch (entry.type) {
      case TransactionType.ADVANCE_ISSUED:
        balancePaise += entry.amountPaise;
        break;
      case TransactionType.PAYMENT_RECEIVED:
        balancePaise -= entry.amountPaise;
        break;
      case TransactionType.PAYROLL_RECOVERY_ADJUSTMENT:
        balancePaise -= entry.amountPaise;
        break;
      case TransactionType.CONTRACT_TOTAL_SET:
        // Informational contract ceiling, does not alter advance balance directly
        break;
    }
  }

  return {
    staffId,
    balancePaise,
    netAdvancePaise: balancePaise,
    balanceRupees: toRupees(balancePaise),
    entryCount: entries.length,
    entries: [...entries],
  };
}

export const getStaffAdvanceSummary = getStaffBalance;

/**
 * Payroll recovery hook: Adjusts pending advance against payable wages.
 * Automatically deduces up to maxPayablePaise or entire pending balance.
 */
export function executePayrollRecovery(
  staffId,
  payableWagesPaise,
  reason = "Monthly Payroll Advance Deduction",
  actorId = "DS-OWNER-01"
) {
  const current = getStaffBalance(staffId);
  if (current.balancePaise <= 0) {
    return { recoveredPaise: 0, netWagesPaidPaise: payableWagesPaise, remainingAdvancePaise: 0 };
  }

  const recoveryAmountPaise = Math.min(current.balancePaise, payableWagesPaise);
  const netWagesPaidPaise = payableWagesPaise - recoveryAmountPaise;

  const entry = recordLedgerEntry(staffId, {
    type: TransactionType.PAYROLL_RECOVERY_ADJUSTMENT,
    amountPaise: recoveryAmountPaise,
    reason,
    referenceId: `PAYROLL-${Date.now()}`,
    actorId,
  });

  const updated = getStaffBalance(staffId);

  return {
    recoveryTxnId: entry.id,
    recoveredPaise: recoveryAmountPaise,
    recoveredRupees: toRupees(recoveryAmountPaise),
    netWagesPaidPaise,
    netWagesPaidRupees: toRupees(netWagesPaidPaise),
    remainingAdvancePaise: updated.balancePaise,
  };
}

export function _resetLedgerStore() {
  ledgerStore.clear();
}
