import assert from "assert";
import { evaluateConfigTemplate, validateHandoverChecklist } from "../lib/inventory/config-templates.js";

console.log("=== RUNNING IT HARDWARE CONFIGURATION TEMPLATE TESTS (PASS/FAIL) ===");

// 1. High-Spec Laptop for Election Webcasting -> Expected: PASS
const compliantLaptop = {
  cpu: "Intel Core i5-1135G7",
  ramGb: 16,
  storageGb: 512,
  storageType: "SSD",
  hasLanPort: true,
  batteryHealthPercent: 88,
  installedSoftware: ["VMS Client", "Browser", "AnyDesk", "Chrome"],
};

const passResult = evaluateConfigTemplate(compliantLaptop, "WEBCASTING_LAPTOP");
assert.strictEqual(passResult.result, "PASS");
assert.strictEqual(passResult.passed, true);
assert.strictEqual(passResult.failedReasons.length, 0);
console.log("✓ Test 1 Passed: Fully compliant webcasting laptop evaluated as PASS.");

// 2. Under-spec Laptop -> Expected: FAIL with itemized shortfall reasons
const nonCompliantLaptop = {
  cpu: "Intel Core i3-7100U", // Below i5
  ramGb: 8,                  // Below 16 GB
  storageGb: 500,
  storageType: "HDD",        // Not SSD
  hasLanPort: false,         // Missing LAN port
  batteryHealthPercent: 55,  // Below 70%
  installedSoftware: ["Browser"], // Missing VMS Client & AnyDesk
};

const failResult = evaluateConfigTemplate(nonCompliantLaptop, "WEBCASTING_LAPTOP");
assert.strictEqual(failResult.result, "FAIL");
assert.strictEqual(failResult.passed, false);
assert.ok(failResult.failedReasons.length >= 4, "Must identify all shortfalls");
assert.ok(failResult.failedReasons.some((r) => r.includes("CPU")));
assert.ok(failResult.failedReasons.some((r) => r.includes("RAM")));
assert.ok(failResult.failedReasons.some((r) => r.includes("Storage type")));
assert.ok(failResult.failedReasons.some((r) => r.includes("Ethernet LAN port")));
console.log(`✓ Test 2 Passed: Under-spec laptop evaluated as FAIL with ${failResult.failedReasons.length} itemized shortfalls.`);

// 3. Handover Checklist Verification
const incompleteChecklist = {
  poweredOn: true,
  chargerIncluded: false, // missing
  softwareVerified: true,
  photoCaptured: true,
  receiverSignature: null, // missing
};
const checkResult1 = validateHandoverChecklist(incompleteChecklist);
assert.strictEqual(checkResult1.ready, false);
assert.strictEqual(checkResult1.missingItems.length, 2);

const completeChecklist = {
  poweredOn: true,
  chargerIncluded: true,
  softwareVerified: true,
  photoCaptured: true,
  receiverSignature: "SIG-DIGITAL-TOKEN-902",
};
const checkResult2 = validateHandoverChecklist(completeChecklist);
assert.strictEqual(checkResult2.ready, true);
assert.strictEqual(checkResult2.missingItems.length, 0);
console.log("✓ Test 3 Passed: Handover checklist validation verified.");

console.log("=== ALL CONFIG TEMPLATE PASS/FAIL TESTS PASSED ===\n");
