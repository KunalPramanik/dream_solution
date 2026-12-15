import assert from "assert";
import {
  appendAuditLog,
  getAuditChain,
  _resetAuditChain,
  verifyAuditChain,
} from "../lib/audit/hash-chain.js";
import {
  runAuditTamperCheckJob,
  getLastAuditVerificationReport,
  _resetAuditVerificationReport,
} from "../lib/audit/tamper-check-job.js";
import {
  listAlerts,
  _resetAlertStore,
  AlertType,
  AlertSeverity,
} from "../lib/alerts/alert-center.js";

console.log("=== RUNNING SPRINT 9 AUDIT TAMPER DETECTION & HASH-CHAIN TESTS ===");

// 1. Setup clean state
_resetAuditChain();
_resetAuditVerificationReport();
_resetAlertStore();

// Step 1: Genesis & Append valid rows
const row1 = appendAuditLog({
  actorId: "DS-OWNER-01",
  actorRole: "owner",
  action: "SYSTEM_INITIALIZED",
  entityType: "system",
  entityId: "SYS-01",
  payload: { version: "2.0.0" },
});

const row2 = appendAuditLog({
  actorId: "DS-TECH-001",
  actorRole: "technician",
  action: "CHECK_IN",
  entityType: "attendance",
  entityId: "ATT-101",
  payload: { venueId: "VEN-01", geofenceStatus: "INSIDE" },
});

const row3 = appendAuditLog({
  actorId: "DS-OWNER-01",
  actorRole: "owner",
  action: "RATE_UPDATED",
  entityType: "rate",
  entityId: "CAM-01",
  payload: { oldRatePaise: 40000, newRatePaise: 45000 },
});

const row4 = appendAuditLog({
  actorId: "DS-ADMIN-01",
  actorRole: "technical_admin",
  action: "PASS_ISSUED",
  entityType: "pass",
  entityId: "PASS-202",
  payload: { empId: "DS-A-2611-0001", validityDays: 7 },
});

const row5 = appendAuditLog({
  actorId: "DS-OWNER-01",
  actorRole: "owner",
  action: "INVOICE_GENERATED",
  entityType: "invoice",
  entityId: "DS/26-27/0001",
  payload: { clientName: "Election Commission", totalPaise: 5900000 },
});

const initialChain = getAuditChain();
assert.strictEqual(initialChain.length, 5, "Audit chain must contain exactly 5 records.");

// Test 1: Verify intact chain passes verification
const intactReport = runAuditTamperCheckJob({ autoAlert: true });
assert.strictEqual(intactReport.valid, true, "Intact audit chain must pass verification.");
assert.strictEqual(intactReport.tampered, false, "tampered flag must be false for intact chain.");
assert.strictEqual(intactReport.totalRecordsVerified, 5, "All 5 records must be verified.");
assert.strictEqual(intactReport.brokenIndex, null, "brokenIndex must be null.");
assert.strictEqual(listAlerts().length, 0, "No alerts should be triggered for valid chain.");
console.log("✓ Gate Item 1 Passed: Valid cryptographic hash-chain verified from genesis to head.");

// Test 2: Gate Requirement - Altering one audit row is detected!
// Mutate payload of row at index 2 (row 3: RATE_UPDATED)
const mutatedChain = [...initialChain];
mutatedChain[2] = {
  ...mutatedChain[2],
  payload: { oldRatePaise: 40000, newRatePaise: 10000 }, // Attacker secretly reduced rate
};

const tamperedReport = runAuditTamperCheckJob({ autoAlert: true, chain: mutatedChain });
assert.strictEqual(tamperedReport.valid, false, "Tampered chain must FAIL verification.");
assert.strictEqual(tamperedReport.tampered, true, "tampered flag must be true.");
assert.strictEqual(tamperedReport.brokenIndex, 2, "Tamper check must pinpoint the exact broken index (index 2).");
assert.ok(tamperedReport.reason.includes("hash checksum mismatch"), "Reason must specify hash mismatch.");
assert.strictEqual(tamperedReport.alertTriggered, true, "Tamper check must automatically trigger an alert.");

// Verify alert was created in Central Alert Center
const alerts = listAlerts();
assert.strictEqual(alerts.length, 1, "Exactly one alert must be created.");
assert.strictEqual(alerts[0].type, AlertType.SECURITY_TAMPER, "Alert type must be SECURITY_TAMPER.");
assert.strictEqual(alerts[0].severity, AlertSeverity.CRITICAL, "Tamper alert must have CRITICAL severity.");
assert.ok(alerts[0].message.includes("row index 2"), "Alert message must cite row index 2.");
console.log("✓ Gate Item 2 Passed: Altering one audit row payload was immediately detected at index 2, and CRITICAL SECURITY_TAMPER alert fired.");

// Test 3: Splicing / prevHash mismatch detection
const splicedChain = [...initialChain];
splicedChain[3] = {
  ...splicedChain[3],
  prevHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", // Fake prevHash
};

const splicedReport = runAuditTamperCheckJob({ autoAlert: false, chain: splicedChain });
assert.strictEqual(splicedReport.valid, false, "Spliced chain must FAIL verification.");
assert.strictEqual(splicedReport.tampered, true, "tampered flag must be true.");
assert.strictEqual(splicedReport.brokenIndex, 3, "Spliced chain must pinpoint index 3.");
assert.ok(splicedReport.reason.includes("prevHash mismatch"), "Reason must cite prevHash mismatch.");
console.log("✓ Gate Item 3 Passed: Spliced audit chain with invalid prevHash detected at index 3.");

// Test 4: Verify getLastAuditVerificationReport returns cached execution
const cached = getLastAuditVerificationReport();
assert.strictEqual(cached.brokenIndex, 3, "Cached report matches last run.");
console.log("✓ Gate Item 4 Passed: Audit verification report inspection and caching confirmed.");

// Reset clean state after test
_resetAuditChain();
_resetAuditVerificationReport();
_resetAlertStore();

console.log("=== ALL SPRINT 9 AUDIT TAMPER DETECTION TESTS PASSED ===");
