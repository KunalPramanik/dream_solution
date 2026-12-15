import assert from "assert";
import {
  maskAadhaar,
  saveKycRecord,
  inspectKycRecord,
  DocumentType,
  _resetKycStore,
} from "../lib/staff/kyc-service.js";
import { getAuditChain } from "../lib/audit/hash-chain.js";

console.log("=== RUNNING KYC COMPLIANCE & MASKING TESTS ===");

_resetKycStore();
const testStaffId = "DS-P-2611-0012";

// 1. Aadhaar Masking: Full 12-digit number passed -> strictly masked to last 4
const rawAadhaar = "5432 9876 1234";
const masked = maskAadhaar(rawAadhaar);
assert.strictEqual(masked, "XXXX-XXXX-1234", "Aadhaar must be strictly masked to last 4 digits");
assert.strictEqual(masked.includes("5432"), false, "First 8 digits must never be present");
console.log("✓ Test 1 Passed: Aadhaar masking strictly retains only last 4 digits.");

// 2. Save KYC Document Record
const kycDoc = saveKycRecord(testStaffId, {
  documentType: DocumentType.AADHAAR,
  documentNumber: rawAadhaar,
  verifiedBy: "DS-OWNER-01",
});

assert.strictEqual(kycDoc.maskedNumber, "XXXX-XXXX-1234");
console.log("✓ Test 2 Passed: KYC document stored with masked number.");

// 3. Official Inspection with Mandatory Access Logging
const inspection = inspectKycRecord(testStaffId, "DS-DEO-PUR-01", "Official Election Staff Screening");
assert.ok(inspection);
assert.strictEqual(inspection.staffId, testStaffId);
assert.strictEqual(inspection.documents.length, 1);

// Verify audit chain log exists for the inspection
const chain = getAuditChain();
const inspectLog = chain.find(
  (l) => l.action === "KYC_DOCUMENT_INSPECTED" && l.entityId === testStaffId && l.actorId === "DS-DEO-PUR-01"
);
assert.ok(inspectLog, "Mandatory audit log for KYC document inspection must exist in hash-chain");
console.log("✓ Test 3 Passed: Document inspection logged to cryptographic audit chain.");

console.log("=== ALL KYC COMPLIANCE TESTS PASSED ===\n");
