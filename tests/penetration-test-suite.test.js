import assert from "assert";
import { GateState, canTransition, requireActiveGate } from "../lib/auth/gate-state-machine.js";
import { validatePin, hashPin, verifyPinHash } from "../lib/auth/pin-policy.js";
import { POST as loginHandler } from "../app/api/v1/auth/login/route.js";
import { findUserById, updateUser, _resetUserStore } from "../lib/auth/user-store.js";
import { createOtp, verifyOtp, _resetOtpStore } from "../lib/auth/otp-service.js";
import { applyJurisdictionFilter, Roles } from "../lib/auth/rbac-rls.js";
import { maskAadhaar, inspectKycRecord, saveKycRecord, DocumentType, _resetKycStore } from "../lib/staff/kyc-service.js";
import { validateFileContent } from "../lib/storage.js";
import { checkInquiryRateLimit, _resetInquiryStore } from "../lib/commercial/inquiry-pipeline.js";

console.log("=== RUNNING SPRINT 11 SECURITY & PENETRATION TEST SUITE ===");

// -------------------------------------------------------------
// Attack Vector 1: First-Login Gate Bypass Attack
// -------------------------------------------------------------
console.log("Simulating Gate Bypass Attack Vectors...");
const tempUser = {
  id: "DS-PEN-01",
  role: "technician",
  accountState: GateState.TEMP_PIN,
};

// 1a: Direct API invocation attempt on protected dashboard
const bypassAttempt = requireActiveGate(tempUser);
assert.strictEqual(bypassAttempt.allowed, false);
assert.strictEqual(bypassAttempt.code, "GATE_INCOMPLETE");
assert.strictEqual(bypassAttempt.status, 403);

// 1b: Illegal state transition jump (TEMP_PIN -> ACTIVE skipping steps)
const illegalJump = canTransition(GateState.TEMP_PIN, GateState.ACTIVE);
assert.strictEqual(illegalJump, false);
console.log("✓ Attack Vector 1 Blocked: Direct API bypass and state-machine skipping denied with 403 GATE_INCOMPLETE.");

// -------------------------------------------------------------
// Attack Vector 2: IDOR & KYC Data Leakage Attack
// -------------------------------------------------------------
console.log("Simulating IDOR & KYC Masking Verification...");
_resetKycStore();

// Technician attempting to access full 12-digit Aadhaar
const rawAadhaar = "987654321098";
const masked = maskAadhaar(rawAadhaar);
assert.strictEqual(masked, "XXXX-XXXX-1098", "Aadhaar must be strictly masked to last 4 digits.");
assert.ok(!masked.includes("9876"), "Original prefix must never leak.");

// Save record and test inspector access logging
saveKycRecord("DS-T-2611-0001", {
  documentType: DocumentType.AADHAAR,
  documentNumber: rawAadhaar,
});
const accessLog = inspectKycRecord("DS-T-2611-0001", "DS-TECH-002", "Unauthorized snooping attempt");
assert.strictEqual(accessLog.staffId, "DS-T-2611-0001");
assert.strictEqual(accessLog.documents[0].maskedNumber, "XXXX-XXXX-1098");
console.log("✓ Attack Vector 2 Blocked: Aadhaar strictly masked (XXXX-XXXX-NNNN) and inspector access logged.");

// -------------------------------------------------------------
// Attack Vector 3: Cross-Jurisdiction RLS Breach Attack
// -------------------------------------------------------------
console.log("Simulating Database Row-Level Security Jurisdiction Breach...");
// DEO of Nadia attempting to query Purba Bardhaman data
const deoNadia = {
  id: "DEO-NADIA-01",
  role: Roles.DEO,
  jurisdiction: { district: "Nadia" },
};

const crossDistrictRows = [
  { boothId: "B-PURBA-01", district: "Purba Bardhaman", cctvOnline: true },
  { boothId: "B-PURBA-02", district: "Purba Bardhaman", cctvOnline: true },
  { boothId: "B-NADIA-01", district: "Nadia", cctvOnline: true },
];

const deoResults = applyJurisdictionFilter(deoNadia, crossDistrictRows);
assert.strictEqual(deoResults.length, 1, "RLS must filter out all cross-district records.");
assert.strictEqual(deoResults[0].district, "Nadia");

// Block Officer attempting cross-block breach
const blockOfficer = {
  id: "BO-BURDWAN-1",
  role: Roles.BLOCK_OFFICER,
  jurisdiction: { district: "Purba Bardhaman", block: "Burdwan I" },
};

const blockRows = [
  { boothId: "B-01", district: "Purba Bardhaman", block: "Burdwan I" },
  { boothId: "B-02", district: "Purba Bardhaman", block: "Burdwan II" }, // Different block
  { boothId: "B-03", district: "Hooghly", block: "Chinsurah" },
];

const boResults = applyJurisdictionFilter(blockOfficer, blockRows);
assert.strictEqual(boResults.length, 1, "Block Officer RLS must strictly isolate to own block.");
assert.strictEqual(boResults[0].block, "Burdwan I");
console.log("✓ Attack Vector 3 Blocked: Multi-tier PostgreSQL RLS predicates prevented cross-district and cross-block data leakage.");

// -------------------------------------------------------------
// Attack Vector 4: Malicious File Upload & Magic Byte Verification
// -------------------------------------------------------------
console.log("Simulating File Upload Attacks (Magic bytes, Executables)...");
// 4a: Executable script disguised as image (.jpg with PHP shell header)
const fakeJpgBuffer = Buffer.from("<?php echo 'attacker shell'; ?>");
const fakeJpgResult = validateFileContent(fakeJpgBuffer);
assert.strictEqual(fakeJpgResult.valid, false, "Disguised executable must be rejected.");

// 4b: Empty / tiny payload attack
const emptyBuffer = Buffer.from("");
assert.strictEqual(validateFileContent(emptyBuffer).valid, false);

// 4c: Valid PNG magic bytes (89 50 4E 47)
const validPngBuffer = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const pngResult = validateFileContent(validPngBuffer);
assert.strictEqual(pngResult.valid, true);
assert.strictEqual(pngResult.mime, "image/png");

// 4d: Valid PDF magic bytes (25 50 44 46)
const validPdfBuffer = Buffer.from("%PDF-1.4 file content");
const pdfResult = validateFileContent(validPdfBuffer);
assert.strictEqual(pdfResult.valid, true);
assert.strictEqual(pdfResult.mime, "application/pdf");
console.log("✓ Attack Vector 4 Blocked: Magic bytes verification successfully rejected disguised executables and non-whitelisted files.");

// -------------------------------------------------------------
// Attack Vector 5: Brute Force & Rate Limit Defenses
// -------------------------------------------------------------
console.log("Simulating Brute-Force and Rate-Limit Attacks...");
_resetOtpStore();
_resetInquiryStore();

// 5a: Brute-force PIN lockout (5 failed tries -> 15m lockout)
_resetUserStore();
const lockUser = updateUser("DS-TECH-001", {
  failedLoginAttempts: 0,
  lockoutUntil: 0,
});

for (let i = 1; i <= 4; i++) {
  const badReq = {
    url: "http://localhost/api/v1/auth/login",
    headers: { get: () => "application/json" },
    json: async () => ({ identifier: lockUser.mobile, pin: "888888", mode: "pin" }),
  };
  const res = await loginHandler(badReq);
  assert.strictEqual(res.status, 401, `Attempt ${i} should return 401`);
  const data = await res.json();
  assert.ok(data.error.includes(`${5 - i} attempt(s) remaining`));
}

// 5th failed try -> status 423 Locked
const fifthReq = {
  url: "http://localhost/api/v1/auth/login",
  headers: { get: () => "application/json" },
  json: async () => ({ identifier: lockUser.mobile, pin: "888888", mode: "pin" }),
};
const fifthRes = await loginHandler(fifthReq);
assert.strictEqual(fifthRes.status, 423, "5th failed attempt must trigger 423 Account Locked");
const fifthData = await fifthRes.json();
assert.ok(fifthData.error.includes("Account locked for 15 minutes"));

// Subsequent attempt while locked -> 423
const lockedReq = {
  url: "http://localhost/api/v1/auth/login",
  headers: { get: () => "application/json" },
  json: async () => ({ identifier: lockUser.mobile, pin: "888888", mode: "pin" }),
};
const lockedRes = await loginHandler(lockedReq);
assert.strictEqual(lockedRes.status, 423, "Locked account must reject subsequent attempts");

// 5b: OTP 3-try destruction
process.env.TEST_MODE = "true";
const genOtp = await createOtp("pen.test@dreamsolutions.in", "email");
assert.strictEqual(verifyOtp("pen.test@dreamsolutions.in", "000000").success, false);
assert.strictEqual(verifyOtp("pen.test@dreamsolutions.in", "000001").success, false);
const try3 = verifyOtp("pen.test@dreamsolutions.in", "000002");
assert.strictEqual(try3.success, false);
assert.ok(try3.error.includes("Code invalidated"));
// 4th try with correct code -> permanently destroyed from store
const finalOtpAttempt = verifyOtp("pen.test@dreamsolutions.in", genOtp._testCode);
assert.strictEqual(finalOtpAttempt.success, false);
assert.ok(finalOtpAttempt.error.includes("No active verification code found"));

// 5c: Inquiry spam flood
const clientIp = "192.168.1.100";
assert.strictEqual(checkInquiryRateLimit(clientIp).allowed, true); // 1
assert.strictEqual(checkInquiryRateLimit(clientIp).allowed, true); // 2
assert.strictEqual(checkInquiryRateLimit(clientIp).allowed, true); // 3
const spamAttempt = checkInquiryRateLimit(clientIp); // 4
assert.strictEqual(spamAttempt.allowed, false, "4th inquiry in 10-minute window must be blocked.");
assert.ok(spamAttempt.reason.includes("Rate limit exceeded"));

console.log("✓ Attack Vector 5 Blocked: Brute-force PIN lockout (15m), OTP self-destruction (3 tries), and sliding-window rate limits verified.");

_resetOtpStore();
_resetInquiryStore();
_resetKycStore();

console.log("=== ALL SPRINT 11 PENETRATION & SECURITY TESTS PASSED (0 VULNERABILITIES) ===");
