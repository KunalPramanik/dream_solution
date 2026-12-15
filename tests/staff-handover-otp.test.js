import assert from "assert";
import { dispatchHandoverOtp, verifyAndCompleteHandover, _resetHandoverStore } from "../lib/staff/handover-otp.js";

console.log("=== RUNNING STAFF 2-FACTOR HANDOVER OTP TESTS ===");
process.env.TEST_MODE = "true";
_resetHandoverStore();

const testStaffId = "DS-T-2611-0005";
const testMobile = "9832888999";

// 1. Dispatch Handover OTP
const dispatchRes = await dispatchHandoverOtp(testStaffId, testMobile);
assert.strictEqual(dispatchRes.success, true);
assert.ok(dispatchRes._testCode);
const code = dispatchRes._testCode;
console.log("✓ Test 1 Passed: Handover 2-factor OTP dispatched to staff mobile.");

// 2. Complete Handover with Verified Code
const itemsToHandover = [
  { category: "CCTV Camera", model: "CP Plus Dome 4MP", serial: "CP-4M-90218" },
  { category: "Adapter", model: "12V 2A Power Brick", serial: "ADP-12V-441" },
  { category: "Cat6 Cable", lengthMeters: 50, batch: "D-LINK-CAT6-B1" },
];

const handoverRes = verifyAndCompleteHandover(testStaffId, testMobile, code, {
  items: itemsToHandover,
  jobVenue: "Burdwan Municipal High School Exam Vault",
  notes: "Handed over 4MP cameras and power accessories for exam surveillance",
  issuerId: "DS-OWNER-01",
});

assert.strictEqual(handoverRes.success, true);
assert.ok(handoverRes.receipt.handoverId.startsWith("HO-"));
assert.strictEqual(handoverRes.receipt.items.length, 3);
assert.ok(handoverRes.receipt.receiptHash.length === 64, "Must generate SHA-256 receipt checksum");
console.log(`✓ Test 2 Passed: Equipment handover verified with OTP receipt ${handoverRes.receipt.handoverId}.`);

// 3. Replay Protection: Attempt to use the same OTP again
const replayRes = verifyAndCompleteHandover(testStaffId, testMobile, code, {
  items: itemsToHandover,
  jobVenue: "Burdwan Municipal High School Exam Vault",
  issuerId: "DS-OWNER-01",
});

assert.strictEqual(replayRes.success, false, "Replayed handover OTP must be blocked");
console.log("✓ Test 3 Passed: Replayed handover OTP rejected.");

console.log("=== ALL HANDOVER OTP TESTS PASSED ===\n");
