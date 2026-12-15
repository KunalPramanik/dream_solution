import assert from "assert";
import {
  createOtp,
  verifyOtp,
  _resetOtpStore,
} from "../lib/auth/otp-service.js";

console.log("=== RUNNING OTP ENGINE & BRUTE-FORCE TESTS ===");
process.env.TEST_MODE = "true";
_resetOtpStore();

// Test 1: Generate OTP & 60-Second Cooldown Enforcement
const target = "officer.audit@election.wb.gov.in";
const gen1 = await createOtp(target, "email");
assert.strictEqual(gen1.success, true, "OTP creation must succeed");
assert.ok(gen1._testCode && /^\d{6}$/.test(gen1._testCode), "OTP must be 6 digits");

// Attempt immediate duplicate request -> must trigger 60s cooldown
const duplicate = await createOtp(target, "email");
assert.strictEqual(duplicate.success, false, "Immediate duplicate OTP must be blocked by 60s cooldown");
assert.ok(duplicate.cooldownLeft > 0, "Cooldown remaining seconds must be reported");
console.log("✓ Test 1 Passed: 6-digit generation and 60-second cooldown enforced.");

// Test 2: Invalidation After 3 Failed Verification Attempts
const targetBrute = "technician.test@dreamsolutions.in";
const genBrute = await createOtp(targetBrute, "email");
assert.strictEqual(genBrute.success, true);

// Attempt 1: wrong
const try1 = verifyOtp(targetBrute, "000000");
assert.strictEqual(try1.success, false);
assert.strictEqual(try1.attemptsRemaining, 2);

// Attempt 2: wrong
const try2 = verifyOtp(targetBrute, "111111");
assert.strictEqual(try2.success, false);
assert.strictEqual(try2.attemptsRemaining, 1);

// Attempt 3: wrong -> lock out
const try3 = verifyOtp(targetBrute, "222222");
assert.strictEqual(try3.success, false);
assert.strictEqual(try3.error.includes("invalidated"), true, "Must be invalidated after 3 failures");

// Attempt 4 with correct code -> must still fail because code was destroyed after 3 attempts
const try4 = verifyOtp(targetBrute, genBrute._testCode);
assert.strictEqual(try4.success, false, "Must reject even correct code once invalidated");
console.log("✓ Test 2 Passed: Code permanently destroyed after 3 failed attempts.");

// Test 3: Valid Code Single-Use Consumption
const targetSingle = "deo.single@election.gov.in";
const genSingle = await createOtp(targetSingle, "email");
const verifySuccess = verifyOtp(targetSingle, genSingle._testCode);
assert.strictEqual(verifySuccess.success, true, "Correct code must verify");

// Replay attempt with same code -> must fail
const replayTry = verifyOtp(targetSingle, genSingle._testCode);
assert.strictEqual(replayTry.success, false, "Replay attack must fail (single-use enforced)");
console.log("✓ Test 3 Passed: Replay protection and single-use verified.");

console.log("=== ALL OTP ENGINE TESTS PASSED ===\n");
