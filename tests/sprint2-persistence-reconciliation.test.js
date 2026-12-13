import assert from "node:assert/strict";
process.env.IS_TEST_SUITE = "true";
import { executeIdempotent, _resetIdempotencyStore } from "../lib/db/repositories/idempotency.repository.js";
import { saveInvoice, getInvoiceByNumber, _resetInvoiceRepository } from "../lib/db/repositories/invoice.repository.js";
import { processInvoiceRefund } from "../lib/billing/refund-service.js";
import { reconcileStockVsScans } from "../lib/inventory/reconciliation-service.js";

console.log("=== RUNNING SPRINT 2 PERSISTENCE, IDEMPOTENCY & RECONCILIATION TESTS ===");

// 1. Idempotency replay test
_resetIdempotencyStore();
let execCount = 0;
const first = await executeIdempotent("idem-key-1", "booking", async () => {
  execCount++;
  return { bookingId: "BK-101", amountPaise: 50000 };
});
const second = await executeIdempotent("idem-key-1", "booking", async () => {
  execCount++;
  return { bookingId: "BK-999", amountPaise: 99999 };
});
assert.equal(execCount, 1);
assert.equal(first.replayed, false);
assert.equal(second.replayed, true);
assert.equal(second.result.bookingId, "BK-101");

// 2. Refund flow & credit note
_resetInvoiceRepository();
saveInvoice({
  invoiceNumber: "DS/26-27/0099",
  financialYear: "26-27",
  clientName: "Purba Bardhaman DEO",
  netPayablePaise: 100000,
  paidAmountPaise: 100000,
  status: "PAID",
});
const { creditNote, invoice } = processInvoiceRefund({
  invoiceNumber: "DS/26-27/0099",
  amountPaise: 40000,
  reason: "Returned 2 standby cameras early",
  actorId: "DS-OWNER-01",
  actorRole: "owner",
});
assert.ok(creditNote.creditNoteId.startsWith("CN-"));
assert.equal(invoice.paidAmountPaise, 60000);
assert.equal(invoice.status, "PARTIALLY_REFUNDED");
assert.equal(getInvoiceByNumber("DS/26-27/0099").paidAmountPaise, 60000);

// 3. Stock reconciliation mismatch blocks issue
const recFail = reconcileStockVsScans({
  depotAssets: [{ serialNumber: "CAM-001", deploymentStatus: "IN_DEPOT" }],
  manifestItems: [{ assetSerial: "CAM-001", venueId: "VN-1", status: "INSTALLED" }],
});
assert.equal(recFail.reconciled, false);
assert.equal(recFail.issueBlocked, true);
assert.equal(recFail.mismatchCount, 1);

const recOk = reconcileStockVsScans({
  depotAssets: [{ serialNumber: "CAM-001", deploymentStatus: "INSTALLED" }],
  manifestItems: [{ assetSerial: "CAM-001", venueId: "VN-1", status: "INSTALLED" }],
});
assert.equal(recOk.reconciled, true);
assert.equal(recOk.issueBlocked, false);

console.log("✓ Sprint 2 Passed: Idempotency, Refund Credit Note, and Stock Reconciliation verified.");
