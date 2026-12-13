import assert from "assert";
import { createStaffMember, extendStaffValidity, isStaffExpired, _resetStaffRoster } from "../lib/staff/staff-store.js";
import { generateSignedPassPayload, verifySignedPassToken } from "../lib/staff/pass-crypto.js";
import { POST as loginHandler } from "../app/api/v1/auth/login/route.js";
import { _resetUserStore } from "../lib/auth/user-store.js";

console.log("=== RUNNING PASS EXPIRY, BLOCKING & RESTORATION LIFECYCLE TESTS ===");

_resetStaffRoster();
_resetUserStore();

function createMockReq(url, body) {
  return {
    url,
    headers: {
      get: (h) => (h.toLowerCase() === "content-type" ? "application/json" : null),
    },
    json: async () => body,
  };
}

// 1. Create an Authority Observer Pass that expired yesterday
const expiredPass = createStaffMember({
  name: "Santanu Mukherjee",
  mobile: "9832111222",
  role: "block_officer",
  staffType: "AUTHORITY",
  projectCategory: "ELECTION",
  validityDays: -1, // Expired yesterday
  createdBy: "DS-OWNER-01",
});

assert.strictEqual(isStaffExpired(expiredPass), true, "Pass must be detected as expired");

// 2. Attempt login with expired pass
const loginReq1 = createMockReq("http://localhost/api/v1/auth/login", {
  identifier: expiredPass.mobile,
  password: expiredPass.generatedTempPassword,
  mode: "password",
});
const loginRes1 = await loginHandler(loginReq1);
const loginData1 = await loginRes1.json();

assert.strictEqual(loginRes1.status, 403, "Login attempt with expired pass MUST be blocked with 403");
assert.strictEqual(loginData1.code, "PASS_EXPIRED", "Error code must be PASS_EXPIRED");
console.log("✓ Gate Item Passed: Expired duty pass strictly blocked from system access with 403 PASS_EXPIRED.");

// 3. One-Click Extension by Owner / Technical Admin (+7 days)
const extendResult = extendStaffValidity(expiredPass.id, 7, "DS-OWNER-01");
assert.strictEqual(extendResult.success, true);
assert.strictEqual(extendResult.isExpired, false);
console.log(`✓ Gate Item Passed: One-click extension successfully restored pass validity until ${extendResult.extendedUntil}.`);

// 4. Attempt login again after extension
const loginReq2 = createMockReq("http://localhost/api/v1/auth/login", {
  identifier: expiredPass.mobile,
  password: expiredPass.generatedTempPassword,
  mode: "password",
});
const loginRes2 = await loginHandler(loginReq2);
const loginData2 = await loginRes2.json();

assert.strictEqual(loginRes2.status, 200, "Extended pass must now successfully authenticate into first-login password change");
assert.strictEqual(loginData2.status, "PASSWORD_CHANGE_REQUIRED");
assert.ok(loginData2.changeToken, "Must issue changeToken for forced first-login password change");
console.log("✓ Gate Item Passed: Extended pass immediately unblocked and granted login access.");

// 5. Signed QR Token Verification
const qrPackage = generateSignedPassPayload({
  passId: "PASS-TEST-01",
  empId: expiredPass.id,
  name: expiredPass.name,
  role: expiredPass.role,
  jurisdiction: { district: "Purba Bardhaman" },
  validUntil: extendResult.extendedUntil,
});

const verifiedQr = verifySignedPassToken(qrPackage.signedToken);
assert.strictEqual(verifiedQr.valid, true);
assert.strictEqual(verifiedQr.expired, false);
assert.strictEqual(verifiedQr.payload.empId, expiredPass.id);

// Tamper test
const tamperedToken = qrPackage.signedToken.slice(0, -4) + "XXXX";
const tamperCheck = verifySignedPassToken(tamperedToken);
assert.strictEqual(tamperCheck.valid, false, "Tampered QR token must be rejected");
console.log("✓ Cryptographic Signed QR Pass Token generated, verified, and tamper-checked.");

console.log("=== ALL PASS EXPIRY & EXTENSION TESTS PASSED ===\n");
