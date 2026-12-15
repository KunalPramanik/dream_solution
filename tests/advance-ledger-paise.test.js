import assert from "assert";
import {
  recordLedgerEntry,
  getStaffBalance,
  executePayrollRecovery,
  toPaise,
  toRupees,
  TransactionType,
  _resetLedgerStore,
} from "../lib/staff/advance-ledger.js";

console.log("=== RUNNING ADVANCE LEDGER & PAISE ACCURACY TESTS ===");

_resetLedgerStore();
const testStaffId = "DS-T-2611-0088";

// 1. Issue Advance of ₹3,500.50 (350050 paise)
const adv1 = recordLedgerEntry(testStaffId, {
  type: TransactionType.ADVANCE_ISSUED,
  amountPaise: toPaise(3500.5),
  reason: "Election CCTV Site Travel & Lodging Advance",
});
assert.strictEqual(adv1.amountPaise, 350050);

// 2. Issue Second Advance of ₹1,200.00 (120000 paise)
const adv2 = recordLedgerEntry(testStaffId, {
  type: TransactionType.ADVANCE_ISSUED,
  amountPaise: toPaise(1200.0),
  reason: "Equipment Emergency Cable Purchase",
});
assert.strictEqual(adv2.amountPaise, 120000);

// 3. Staff Cash Repayment of ₹500.00 (50000 paise)
const pay1 = recordLedgerEntry(testStaffId, {
  type: TransactionType.PAYMENT_RECEIVED,
  amountPaise: toPaise(500.0),
  reason: "Cash return to depot cashier",
});

// 4. Verify Invariant: Balance === Sum of Entries
const ledger1 = getStaffBalance(testStaffId);
const expectedSumPaise = 350050 + 120000 - 50000; // 420050 paise = ₹4,200.50
assert.strictEqual(
  ledger1.balancePaise,
  expectedSumPaise,
  `Gate Invariant: Ledger balance (${ledger1.balancePaise}) must exactly equal sum of entries (${expectedSumPaise})`
);
assert.strictEqual(ledger1.balanceRupees, "4200.50");
console.log(`✓ Gate Item Passed: Ledger balance (${ledger1.balanceRupees} INR) exactly matches sum of entries in integer paise.`);

// 5. Test Payroll Recovery Hook: Monthly wages of ₹10,000.00 (1,000,000 paise)
const recovery = executePayrollRecovery(testStaffId, toPaise(10000.0), "Election Webcasting Duty Month-End Settlement");

assert.strictEqual(recovery.recoveredPaise, 420050, "Must recover entire pending advance balance");
assert.strictEqual(recovery.netWagesPaidPaise, 1000000 - 420050);
assert.strictEqual(recovery.netWagesPaidRupees, "5799.50");
assert.strictEqual(recovery.remainingAdvancePaise, 0);

// Verify ledger balance is now 0 and entries sum correctly
const ledgerAfter = getStaffBalance(testStaffId);
assert.strictEqual(ledgerAfter.balancePaise, 0);
assert.strictEqual(ledgerAfter.entryCount, 4);
console.log("✓ Gate Item Passed: Payroll recovery successfully deducted advance; ledger remains append-only and zero-balanced.");

console.log("=== ALL ADVANCE LEDGER TESTS PASSED ===\n");
