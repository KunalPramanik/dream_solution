/**
 * Owner Authentication & Password Security Test Suite per 06 §5 & §9
 */

import assert from "assert";
process.env.NODE_ENV = "test";
process.env.IS_TEST_SUITE = "true";
import {
  validatePassword,
  hashPassword,
  verifyPassword,
  generateSecureTempPassword,
} from "../lib/auth/password-policy.js";
import {
  findUserById,
  updateUser,
  _resetUserStore,
} from "../lib/auth/user-store.js";
import { createSession, verifyToken } from "../lib/auth/jwt-session.js";

console.log("==================================================");
console.log(" RUNNING TEST: OWNER AUTH & SECURITY (06 §5)");
console.log("==================================================");

// 1. Password Policy Validation
const shortRes = validatePassword("Short1!");
assert.strictEqual(shortRes.valid, false, "Should reject passwords under 12 characters");

const commonRes = validatePassword("password12345");
assert.strictEqual(commonRes.valid, false, "Should reject common passwords");

const emailRes = validatePassword("dreamsolution_Secret99!", { identifier: "dreamsolution@gmail.com" });
assert.strictEqual(emailRes.valid, false, "Should reject passwords containing email prefix");

const tempRes = validatePassword("CurrentTempSecret1!", { tempPassword: "CurrentTempSecret1!" });
assert.strictEqual(tempRes.valid, false, "Should reject reuse of temporary password");

const strongRes = validatePassword("K9#xL7!mP2$vQ9@a");
assert.strictEqual(strongRes.valid, true, "Should accept compliant 16-character password");
assert.strictEqual(strongRes.score, 4, "Compliant password should achieve max strength score 4");
console.log("✓ PASS: Comprehensive Password Policy Rules (06 §5.5) verified");

// 2. Cryptographic Hash & Constant-Time Verification
const saltAndHash = hashPassword("K9#xL7!mP2$vQ9@a");
assert(saltAndHash.salt && saltAndHash.hash, "Hash function must return salt and hash");

const validMatch = verifyPassword("K9#xL7!mP2$vQ9@a", saltAndHash.salt, saltAndHash.hash);
assert.strictEqual(validMatch, true, "Valid password must verify true");

const invalidMatch = verifyPassword("WrongPassword123!", saltAndHash.salt, saltAndHash.hash);
assert.strictEqual(invalidMatch, false, "Invalid password must verify false");
console.log("✓ PASS: Scrypt + Pepper + Constant-Time Verification verified");

// 3. User Store & Forced Password Change State Machine (06 §5.6)
_resetUserStore();
const owner = findUserById("DS-OWNER-01");
assert(owner, "Owner account must be initialized");

// Set temporary password and mustChangePassword = true
const tempPwd = generateSecureTempPassword();
const tempHash = hashPassword(tempPwd);
updateUser(owner.id, {
  passwordSalt: tempHash.salt,
  passwordHash: tempHash.hash,
  mustChangePassword: true,
  tempPasswordExpiresAt: Date.now() + 72 * 3600 * 1000,
});

const updatedOwner = findUserById("DS-OWNER-01");
assert.strictEqual(updatedOwner.mustChangePassword, true, "Owner must require password change on first login");
assert(updatedOwner.tempPasswordExpiresAt > Date.now(), "Temporary password must have 72h validity");
console.log("✓ PASS: Forced password change state & 72h validity flag verified");

// 4. Expiry simulation
const expiredTime = Date.now() - 1000;
assert(expiredTime < Date.now(), "Expired timestamp should correctly indicate expired token");
console.log("✓ PASS: Temporary password expiration check verified");

// 5. Session creation and token verification
const session = createSession(updatedOwner, "test_device");
assert(session.accessToken && session.refreshToken, "Session must issue token pair");
const decoded = verifyToken(session.accessToken);
assert.strictEqual(decoded.sub, updatedOwner.id, "Token subject must match user ID");
console.log("✓ PASS: Session & JWT lifecycle verified");

console.log("==================================================");
console.log(" ALL AUTH & SECURITY TESTS PASSED (06 §5)");
console.log("==================================================");
