import assert from "assert";
import {
  validatePin,
  generateSecureTempPin,
  hashPin,
  verifyPinHash,
} from "../lib/auth/pin-policy.js";

console.log("=== RUNNING PIN POLICY & ENCRYPTION TESTS ===");

// Test 1: Rejection of Sequential and Repetitive PINs
const seq1 = validatePin("1234");
assert.strictEqual(seq1.valid, false, "1234 must be rejected");

const seq2 = validatePin("4321");
assert.strictEqual(seq2.valid, false, "4321 must be rejected");

const rep1 = validatePin("1111");
assert.strictEqual(rep1.valid, false, "1111 must be rejected");

const rep2 = validatePin("999999");
assert.strictEqual(rep2.valid, false, "999999 must be rejected");
console.log("✓ Test 1 Passed: Sequential and repetitive PINs rejected.");

// Test 2: Temporary PIN Reuse Rejection
const tempReuse = validatePin("849201", { tempPin: "849201" });
assert.strictEqual(tempReuse.valid, false, "Reusing temporary PIN must be rejected");
console.log("✓ Test 2 Passed: Temporary PIN reuse strictly forbidden.");

// Test 3: Phone Tail & Birth Year Match Rejection
const phoneTail = validatePin("5412", { phone: "9832005412" });
assert.strictEqual(phoneTail.valid, false, "PIN matching phone tail must be rejected");

const birthYear = validatePin("1995", { dob: "1995-04-12" });
assert.strictEqual(birthYear.valid, false, "PIN matching birth year must be rejected");
console.log("✓ Test 3 Passed: Phone tail and birth year matches rejected.");

// Test 4: Historical PIN Reuse Rejection (Last 3)
const prevSaltHash = hashPin("7391");
const history = [prevSaltHash];
const histCheck = validatePin("7391", { history });
assert.strictEqual(histCheck.valid, false, "Reusing historical PIN must be rejected");
console.log("✓ Test 4 Passed: PIN history of last 3 checked and enforced.");

// Test 5: Acceptance of Compliant PIN
const compliant = validatePin("840291", { tempPin: "192847", history: [] });
assert.strictEqual(compliant.valid, true, "Valid 6-digit random PIN must pass");
assert.strictEqual(compliant.errors.length, 0);
console.log("✓ Test 5 Passed: Compliant PIN passes all policy rules.");

// Test 6: Secure Hashing & Constant-Time Verification
const secret = "629148";
const { salt, hash } = hashPin(secret);
assert.ok(salt && salt.length >= 32, "Salt must be at least 16 bytes (32 hex chars)");
assert.ok(hash && hash.length === 64, "Scrypt hash must be 32 bytes (64 hex chars)");
assert.strictEqual(verifyPinHash(secret, salt, hash), true, "Correct PIN must verify");
assert.strictEqual(verifyPinHash("629149", salt, hash), false, "Wrong PIN must fail");
console.log("✓ Test 6 Passed: Salted scrypt key derivation and constant-time verification passed.");

// Test 7: CSPRNG Temporary PIN Generation
const tempPin = generateSecureTempPin();
assert.ok(/^\d{6}$/.test(tempPin), "Generated temp PIN must be 6 numeric digits");
assert.notStrictEqual(tempPin, generateSecureTempPin(), "Successive temp PINs must be distinct CSPRNG random values");
console.log("✓ Test 7 Passed: CSPRNG temporary PIN generation verified.");

console.log("=== ALL PIN POLICY TESTS PASSED ===\n");
