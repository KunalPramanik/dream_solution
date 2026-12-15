import assert from "assert";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import {
  signToken,
  verifyToken,
  createSession,
  rotateRefreshToken,
  revokeSession,
  _resetSessionStore,
} from "../lib/auth/jwt-session.js";
import {
  validatePin,
  hashPin,
  verifyPinHash,
  generateSecureTempPin,
} from "../lib/auth/pin-policy.js";
import {
  createOtp,
  verifyOtp,
  _resetOtpStore,
} from "../lib/auth/otp-service.js";
import {
  encryptFileBuffer,
  decryptFileBuffer,
  isEncryptedBuffer,
} from "../lib/security/file-encryption.js";
import {
  savePrivateFile,
  readPrivateFile,
  readRawPrivateFile,
  deletePrivateFile,
} from "../lib/storage.js";
import {
  validateMagicBytes,
  validateFileSize,
  scanBufferSafety,
} from "../lib/security/file-validator.js";
import {
  generateCsrfToken,
  verifyCsrfToken,
  formatSecureCookie,
} from "../lib/security/csrf.js";
import { POST as verifyPaymentHandler } from "../app/api/pay/verify/route.js";
import { POST as webhookPaymentHandler } from "../app/api/pay/webhook/route.js";
import { POST as loginHandler } from "../app/api/v1/auth/login/route.js";
import {
  registerUser,
  findUserById,
  updateUser,
  _resetUserRepository,
} from "../lib/db/repositories/user.repository.js";
import {
  saveInvoice,
  getInvoiceByNumber,
  _resetInvoiceRepository,
} from "../lib/db/repositories/invoice.repository.js";
import { Roles } from "../lib/auth/rbac-rls.js";
import { GateState } from "../lib/auth/gate-state-machine.js";

function createMockRequest(url, body, headers = {}) {
  return new Request(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

async function runSprint2SecurityHardeningTests() {
  console.log("=== RUNNING SPRINT 2 AUTH & SECURITY HARDENING TESTS ===");

  // =========================================================================
  // Gate 1: Tampered JWT Rejection
  // =========================================================================
  const validToken = signToken({ sub: "DS-TECH-01", role: Roles.TECHNICIAN }, 300);
  assert.ok(validToken, "Valid token generated");
  const decodedValid = verifyToken(validToken);
  assert.strictEqual(decodedValid.sub, "DS-TECH-01");

  // Tamper with payload
  const parts = validToken.split(".");
  const tamperedPayload = Buffer.from(
    JSON.stringify({ sub: "DS-TECH-01", role: Roles.OWNER })
  ).toString("base64url");
  const tamperedToken = `${parts[0]}.${tamperedPayload}.${parts[2]}`;
  const decodedTampered = verifyToken(tamperedToken);
  assert.strictEqual(decodedTampered, null, "Tampered JWT with modified payload strictly rejected");

  // Tamper with signature
  const corruptedSigToken = `${parts[0]}.${parts[1]}.badsignature1234567890`;
  const decodedBadSig = verifyToken(corruptedSigToken);
  assert.strictEqual(decodedBadSig, null, "Corrupted JWT signature strictly rejected");
  console.log("✓ Gate 1 Passed: Tampered and signature-corrupted JWT tokens rejected.");

  // =========================================================================
  // Gate 2: Refresh Token Rotation & Replay Attack Revocation
  // =========================================================================
  _resetSessionStore();
  const testUser = {
    id: "DS-TECH-777",
    name: "Tapas Sen",
    role: Roles.TECHNICIAN,
    accountState: GateState.ACTIVE,
  };
  const session1 = createSession(testUser, "device_mobile_1");
  assert.ok(session1.accessToken);
  assert.ok(session1.refreshToken);

  // First legitimate rotation
  const rotate1 = rotateRefreshToken(session1.refreshToken, "device_mobile_1");
  assert.strictEqual(rotate1.success, true, "First token rotation succeeded");
  assert.ok(rotate1.accessToken);
  assert.ok(rotate1.refreshToken);

  // Second legitimate rotation
  const rotate2 = rotateRefreshToken(rotate1.refreshToken, "device_mobile_1");
  assert.strictEqual(rotate2.success, true, "Second token rotation succeeded");

  // REPLAY ATTACK: Re-present the consumed initial refreshToken
  const replayAttack = rotateRefreshToken(session1.refreshToken, "device_mobile_1");
  assert.strictEqual(replayAttack.success, false, "Replay attack was blocked");
  assert.strictEqual(replayAttack.reuseDetected, true, "Reuse detected flag emitted");

  // Attempt to use newest refresh token after family revocation
  const postCompromise = rotateRefreshToken(rotate2.refreshToken, "device_mobile_1");
  assert.strictEqual(postCompromise.success, false, "Compromised session family was permanently revoked");
  console.log("✓ Gate 2 Passed: Refresh token rotation and replay-attack family revocation verified.");

  // =========================================================================
  // Gate 3: OTP Expiry, Single-Use, and Brute-Force Lockout
  // =========================================================================
  _resetOtpStore();
  process.env.TEST_MODE = "true";

  const emailTarget = "subrata.security@dreamsolutions.in";
  const otpPackage = await createOtp(emailTarget, "email");
  assert.ok(otpPackage.success);
  assert.strictEqual(otpPackage._testCode.length, 6);

  // Failed attempts (max 3 before destruction)
  const fail1 = verifyOtp(emailTarget, "000000");
  assert.strictEqual(fail1.success, false);
  assert.strictEqual(fail1.attemptsLeft, 2);

  const fail2 = verifyOtp(emailTarget, "999999");
  assert.strictEqual(fail2.success, false);
  assert.strictEqual(fail2.attemptsLeft, 1);

  const fail3 = verifyOtp(emailTarget, "888888");
  assert.strictEqual(fail3.success, false);
  assert.strictEqual(fail3.destroyed, true, "OTP destroyed after 3 failed attempts");

  // Verify that the correct OTP now fails because code was destroyed
  const fail4 = verifyOtp(emailTarget, otpPackage._testCode);
  assert.strictEqual(fail4.success, false, "Destroyed OTP cannot be used even with correct code");

  // Single-use check on fresh code
  _resetOtpStore();
  const freshOtp = await createOtp(emailTarget, "email");
  const success1 = verifyOtp(emailTarget, freshOtp._testCode);
  assert.strictEqual(success1.success, true, "Fresh OTP verified successfully");

  const reuseAttempt = verifyOtp(emailTarget, freshOtp._testCode);
  assert.strictEqual(reuseAttempt.success, false, "Consumed OTP cannot be reused");
  console.log("✓ Gate 3 Passed: OTP 3-attempt destruction, single-use, and replay protection verified.");

  // =========================================================================
  // Gate 4: Wrong PIN Lockout & Plaintext TempPIN Elimination (SEC-05)
  // =========================================================================
  _resetUserRepository();
  const tempPin = generateSecureTempPin();
  const hashed = hashPin(tempPin);

  const pinTestUser = registerUser({
    id: "DS-TEST-PIN-01",
    name: "Pin Lockout Test",
    role: Roles.TECHNICIAN,
    email: "pin.test@dreamsolutions.in",
    mobile: "9832009999",
    accountState: GateState.TEMP_PIN,
    salt: hashed.salt,
    pinHash: hashed.hash,
    // Note: Plaintext tempPin is deliberately omitted
  });

  // Verify PIN matches cryptographically without plaintext
  assert.strictEqual(verifyPinHash(tempPin, pinTestUser.salt, pinTestUser.pinHash), true);
  assert.strictEqual(pinTestUser.tempPin, undefined, "SEC-05: tempPin plaintext is not stored");

  // Simulate 5 consecutive failed PIN logins
  for (let i = 1; i <= 4; i++) {
    const wrongPinReq = createMockRequest("http://localhost/api/v1/auth/login", {
      identifier: "pin.test@dreamsolutions.in",
      pin: "0000",
    });
    const res = await loginHandler(wrongPinReq);
    assert.strictEqual(res.status, 401, `Attempt ${i} rejected with 401`);
  }

  // 5th failed attempt triggers 15-minute lockout (status 423)
  const lockoutReq = createMockRequest("http://localhost/api/v1/auth/login", {
    identifier: "pin.test@dreamsolutions.in",
    pin: "0000",
  });
  const lockoutRes = await loginHandler(lockoutReq);
  assert.strictEqual(lockoutRes.status, 423, "5th failed PIN attempt locked account with 423 Locked");

  // Even with correct PIN, account remains locked
  const lockedReqWithCorrectPin = createMockRequest("http://localhost/api/v1/auth/login", {
    identifier: "pin.test@dreamsolutions.in",
    pin: tempPin,
  });
  const lockedRes = await loginHandler(lockedReqWithCorrectPin);
  assert.strictEqual(lockedRes.status, 423, "Locked account rejects correct PIN until timer expires");
  console.log("✓ Gate 4 Passed: SEC-05 5-failure lockout (15m) and zero plaintext tempPIN verified.");

  // =========================================================================
  // Gate 5: Owner 2-Step Login Enforcement (SPEC-05)
  // =========================================================================
  const ownerPin = "849201";
  const ownerHash = hashPin(ownerPin);
  registerUser({
    id: "DS-OWNER-01",
    name: "Gopal Chakraborty",
    role: Roles.OWNER,
    email: "owner@dreamsolutions.in",
    mobile: "9832000000",
    accountState: GateState.ACTIVE,
    salt: ownerHash.salt,
    pinHash: ownerHash.hash,
  });

  // Step 1: Owner sends email + PIN
  const ownerStep1Req = createMockRequest("http://localhost/api/v1/auth/login", {
    identifier: "owner@dreamsolutions.in",
    pin: ownerPin,
  });
  const ownerStep1Res = await loginHandler(ownerStep1Req);
  const ownerStep1Data = await ownerStep1Res.json();
  assert.strictEqual(ownerStep1Res.status, 200);
  assert.strictEqual(ownerStep1Data.requiresOtp, true, "Owner login requires email OTP before tokens");
  assert.ok(ownerStep1Data.tempToken, "Temporary 2-step token issued");

  // Step 2: Owner sends invalid OTP
  const ownerStep2BadReq = createMockRequest("http://localhost/api/v1/auth/login", {
    tempToken: ownerStep1Data.tempToken,
    otp: "000000",
  });
  const ownerStep2BadRes = await loginHandler(ownerStep2BadReq);
  assert.strictEqual(ownerStep2BadRes.status, 401, "Invalid OTP rejected for Owner 2-step login");

  // Step 3: Owner sends correct OTP
  const activeOtp = (await import("../lib/auth/otp-service.js"))._getLastCreatedCode("owner@dreamsolutions.in");
  assert.ok(activeOtp, "Active OTP retrieved for testing");
  const ownerStep2GoodReq = createMockRequest("http://localhost/api/v1/auth/login", {
    tempToken: ownerStep1Data.tempToken,
    otp: activeOtp,
  });
  const ownerStep2GoodRes = await loginHandler(ownerStep2GoodReq);
  const ownerStep2GoodData = await ownerStep2GoodRes.json();
  assert.strictEqual(ownerStep2GoodRes.status, 200);
  assert.ok(ownerStep2GoodData.tokens.accessToken, "Owner access token issued after verified email OTP");
  assert.ok(ownerStep2GoodData.tokens.refreshToken, "Owner refresh token issued after verified email OTP");
  console.log("✓ Gate 5 Passed: SPEC-05 Owner email + PIN + email OTP 2-step authentication verified.");

  // =========================================================================
  // Gate 6: AES-256-GCM Envelope File Encryption (SEC-06)
  // =========================================================================
  // Simulated Aadhaar KYC image (JPEG magic bytes FF D8 FF E0 ...)
  const fakeAadhaarJpeg = Buffer.from([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    0x01, 0x01, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43,
    ...Buffer.from("CONFIDENTIAL_GOVT_AADHAAR_KYC_GOPAL_CHAKRABORTY_713513"),
  ]);

  const fileCheck = validateMagicBytes(fakeAadhaarJpeg);
  assert.strictEqual(fileCheck.valid, true);
  assert.strictEqual(fileCheck.mime, "image/jpeg");

  // Save to private disk storage
  const fileId = "DOC-SEC-KYC-001";
  await savePrivateFile(fileId, fakeAadhaarJpeg, "image/jpeg", "jpg");

  // Read raw bytes from disk
  const rawDiskBytes = readRawPrivateFile(fileId);
  assert.ok(rawDiskBytes, "File exists on disk");
  assert.strictEqual(isEncryptedBuffer(rawDiskBytes), true, "Raw file on disk is envelope-encrypted");

  // PROOF: Raw file on disk does NOT start with JPEG magic bytes (FF D8 FF)
  assert.notStrictEqual(rawDiskBytes[0], 0xff, "Byte 0 on disk is NOT JPEG magic FF");
  assert.notStrictEqual(rawDiskBytes[1], 0xd8, "Byte 1 on disk is NOT JPEG magic D8");
  assert.strictEqual(
    rawDiskBytes.slice(0, 6).toString("utf8"),
    "DSENC1",
    "Header on disk is DSENC1 cryptographic envelope"
  );

  // Authenticated read decrypts the original payload in memory
  const decrypted = readPrivateFile(fileId);
  assert.ok(decrypted);
  assert.strictEqual(decrypted.buffer.equals(fakeAadhaarJpeg), true, "Decrypted buffer matches original exact image bytes");
  assert.strictEqual(decrypted.mime, "image/jpeg");

  deletePrivateFile(fileId);
  console.log("✓ Gate 6 Passed: SEC-06 AES-256-GCM envelope encryption verified; disk file is not readable as image.");

  // =========================================================================
  // Gate 7: Razorpay Hardening (SEC-07 & SEC-08)
  // =========================================================================
  _resetInvoiceRepository();
  const invoiceNumber = "DS/26-27/9999";
  const highValueInvoice = {
    invoiceNumber,
    totalAmountPaise: 10000000, // ₹1,00,000.00
    paidAmountPaise: 0,
    balanceAmountPaise: 10000000,
    status: "ISSUED",
  };
  saveInvoice(highValueInvoice);

  process.env.RAZORPAY_KEY_SECRET = "test_rzp_secret_key_12345";

  // Compute valid Razorpay payment signature for Order + Payment ID
  const orderId = "order_O100K_001";
  const paymentId = "pay_P001_1RUP";
  const payload = `${orderId}|${paymentId}`;
  const validSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(payload)
    .digest("hex");

  // ATTACK: Attacker attempts to clear ₹1,00,000 invoice with a ₹1.00 payment (100 paise)
  const verifyReq = createMockRequest("http://localhost/api/pay/verify", {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: validSignature,
    ref: invoiceNumber,
    amountPaise: 100, // ₹1.00 paid
  });

  const verifyRes = await verifyPaymentHandler(verifyReq);
  const verifyData = await verifyRes.json();
  assert.strictEqual(verifyRes.status, 200);
  assert.strictEqual(verifyData.verified, true);

  // SEC-07 CHECK: ₹1 payment MUST NOT clear ₹1,00,000 invoice!
  const reconciledInvoice = getInvoiceByNumber(invoiceNumber);
  assert.strictEqual(reconciledInvoice.paidAmountPaise, 100, "Paid amount recorded is strictly ₹1.00 (100 paise)");
  assert.strictEqual(reconciledInvoice.balanceAmountPaise, 9999900, "Balance remaining is ₹99,999.00 (9999900 paise)");
  assert.strictEqual(reconciledInvoice.status, "PARTIALLY_PAID", "Invoice status is PARTIALLY_PAID, NOT PAID!");

  // SEC-08 CHECK: Webhook without secret fails closed with 401
  const savedSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  delete process.env.RAZORPAY_WEBHOOK_SECRET;

  const webhookReqNoSecret = new Request("http://localhost/api/pay/webhook", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": "somesig",
    },
    body: JSON.stringify({ event: "payment.captured" }),
  });
  const webhookNoSecretRes = await webhookPaymentHandler(webhookReqNoSecret);
  assert.strictEqual(webhookNoSecretRes.status, 401, "SEC-08: Webhook without secret fails closed returning 401");

  // Restore webhook secret and test valid webhook with timingSafeEqual
  process.env.RAZORPAY_WEBHOOK_SECRET = "test_webhook_secret_67890";
  const webhookBody = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_WH_001",
          amount: 500000, // ₹5,000.00
          notes: { ref: invoiceNumber },
        },
      },
    },
  });
  const validWebhookSig = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(webhookBody)
    .digest("hex");

  const validWebhookReq = new Request("http://localhost/api/pay/webhook", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": validWebhookSig,
    },
    body: webhookBody,
  });
  const validWebhookRes = await webhookPaymentHandler(validWebhookReq);
  assert.strictEqual(validWebhookRes.status, 200, "Valid webhook accepted");

  // Cleanup
  process.env.RAZORPAY_WEBHOOK_SECRET = savedSecret;
  console.log("✓ Gate 7 Passed: SEC-07 & SEC-08 Razorpay partial payment protection & fail-closed webhook verified.");

  console.log("=== ALL SPRINT 2 AUTH & SECURITY HARDENING TESTS PASSED (7/7) ===");
}

await runSprint2SecurityHardeningTests();
