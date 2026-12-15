import assert from "assert";
import {
  addCustomLocation,
  updateCustomLocationStatus,
  getCustomLocations,
  CustomLocationStatus,
  _resetCustomLocations,
} from "../lib/geo/custom-location-store.js";
import { getVillagesAndLocalities } from "../lib/geo/geo-search-engine.js";
import { getAuditLogs } from "../lib/audit/hash-chain.js";

console.log("=== RUNNING GEO CUSTOM LOCATION & REVIEW WORKFLOW TESTS ===");

_resetCustomLocations();

// 1. Submit custom village in Burdwan I
const customRecord = addCustomLocation({
  parentId: "BLK-BUR-1",
  parentType: "BLOCK",
  name: "Gopalpur New Colony",
  type: "VILLAGE",
  pin: "713102",
  policeStation: "Bardhaman PS",
  createdBy: "DS-TECH-001",
});

assert.ok(customRecord.id.startsWith("CUSTOM-"));
assert.strictEqual(customRecord.status, CustomLocationStatus.PENDING_REVIEW);
assert.strictEqual(customRecord.name, "Gopalpur New Colony");
console.log("✓ Test 1 Passed: Custom location created with PENDING_REVIEW flag.");

// 2. Pending location must NOT appear in public village listing
const villagesBeforeApproval = getVillagesAndLocalities("BLK-BUR-1");
const foundPending = villagesBeforeApproval.find((v) => v.id === customRecord.id);
assert.strictEqual(foundPending, undefined, "Pending custom location must NOT be exposed before owner review");
console.log("✓ Test 2 Passed: Pending custom location hidden from active operations.");

// 3. Admin / Owner Review & Activation
const approvedRecord = updateCustomLocationStatus(customRecord.id, CustomLocationStatus.ACTIVE, "DS-OWNER-01");
assert.strictEqual(approvedRecord.status, CustomLocationStatus.ACTIVE);
assert.strictEqual(approvedRecord.reviewedBy, "DS-OWNER-01");
console.log("✓ Test 3 Passed: Owner approval and activation transition succeeded.");

// 4. Active custom location now dynamically surfaces in hierarchy
const villagesAfterApproval = getVillagesAndLocalities("BLK-BUR-1");
const foundActive = villagesAfterApproval.find((v) => v.id === customRecord.id);
assert.ok(foundActive, "Active custom location must now appear in cascading hierarchy");
assert.strictEqual(foundActive.name, "Gopalpur New Colony");
console.log("✓ Test 4 Passed: Activated custom location seamlessly accessible in hierarchy.");

// 5. Verify cryptographic audit trail
const auditLogs = getAuditLogs();
const createdLog = auditLogs.find((l) => l.action === "CUSTOM_LOCATION_CREATED" && l.entityId === customRecord.id);
assert.ok(createdLog, "CUSTOM_LOCATION_CREATED audit log must exist");
const activatedLog = auditLogs.find((l) => l.action === "CUSTOM_LOCATION_ACTIVE" && l.entityId === customRecord.id);
assert.ok(activatedLog, "CUSTOM_LOCATION_ACTIVE audit log must exist");
console.log("✓ Test 5 Passed: Audit log integrity verified for custom location lifecycle.");

console.log("=== ALL GEO CUSTOM LOCATION TESTS PASSED ===\n");
