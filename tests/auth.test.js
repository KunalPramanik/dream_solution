import test from "node:test";
import assert from "node:assert/strict";
import "./test-env.js";
import {
  signToken,
  verifyToken,
  createSession,
  rotateRefreshToken,
  revokeSession,
  isSessionRevoked,
  revokeAllUserSessions,
  listUserSessions,
  _resetSessionStore,
} from "../lib/auth/jwt-session.js";
import { createOtp, verifyOtp, verifyOtpAsync, _resetOtpStore } from "../lib/auth/otp-service.js";
import { validatePin, hashPin, verifyPinHash, generateSecureTempPin } from "../lib/auth/pin-policy.js";
import {
  validatePassword,
  hashPassword,
  verifyPassword,
  generateSecureTempPassword,
} from "../lib/auth/password-policy.js";
import { GateState, canTransition, computeGateProgress, requireActiveGate } from "../lib/auth/gate-state-machine.js";
import { requireAuth } from "../lib/auth/require-auth.js";
import { registerUser, updateUser, findUserById, _resetUserStore } from "../lib/auth/user-store.js";
import { _resetAuditChain } from "../lib/audit/hash-chain.js";

function activeUser(id = "TECH-1", role = "technician") {
  return {
    id,
    name: "Test Technician",
    role,
    accountState: GateState.ACTIVE,
    jurisdiction: { district: "Purba Bardhaman", block: "Kalna" },
    email: `${id.toLowerCase()}@example.com`,
    mobile: "919800000001",
  };
}

function accessTokenFor(user) {
  return signToken(
    {
      sub: user.id,
      name: user.name,
      role: user.role,
      accountState: user.accountState,
      jurisdiction: user.jurisdiction,
      sessionId: `sid-${user.id}`,
      deviceId: "test-device",
    },
    900,
    "access"
  );
}

test("JWT: sign/verify roundtrip, tamper rejection, and expiry rejection", () => {
  const token = signToken({ sub: "U1", role: "owner" }, 60, "access");
  const decoded = verifyToken(token);
  assert.equal(decoded.sub, "U1");
  assert.equal(decoded.typ, "access");

  const parts = token.split(".");
  const tamperedBody = Buffer.from(JSON.stringify({ ...decoded, sub: "U-ATTACKER" })).toString("base64url");
  assert.equal(verifyToken(`${parts[0]}.${tamperedBody}.${parts[2]}`), null);
  assert.equal(verifyToken(`${parts[0]}.${parts[1]}.deadbeef`), null);
  assert.equal(verifyToken("not-a-jwt"), null);
  assert.equal(verifyToken(""), null);

  const expired = signToken({ sub: "U1" }, -1, "access");
  assert.equal(verifyToken(expired), null);
  const customType = signToken({ sub: "U1" }, 60, "password_change");
  assert.equal(verifyToken(customType).typ, "password_change");
});

test("JWT sessions: refresh rotation, reuse detection, device binding, expiry and revocation", () => {
  _resetSessionStore();
  const user = activeUser();
  const session = createSession(user, "dev-A", "jest-agent");
  assert.ok(session.accessToken);
  assert.ok(session.refreshToken);
  const decoded = verifyToken(session.accessToken);
  assert.equal(decoded.sub, user.id);
  assert.equal(decoded.typ, "access");
  assert.equal(listUserSessions(user.id).length, 1);

  const rotated = rotateRefreshToken(session.refreshToken, "dev-A");
  assert.equal(rotated.success, true);
  assert.notEqual(rotated.refreshToken, session.refreshToken);

  const reuse = rotateRefreshToken(session.refreshToken, "dev-A");
  assert.equal(reuse.success, false);
  assert.equal(reuse.reuseDetected, true);
  assert.equal(isSessionRevoked(decoded.sessionId), true);

  _resetSessionStore();
  const s2 = createSession(user, "dev-A");
  const mismatch = rotateRefreshToken(s2.refreshToken, "dev-B");
  assert.equal(mismatch.success, false);
  assert.match(mismatch.error, /Device binding/i);
  assert.equal(isSessionRevoked(verifyToken(s2.accessToken).sessionId), true);

  _resetSessionStore();
  const s3 = createSession(user, "dev-A");
  revokeAllUserSessions(user.id);
  assert.equal(rotateRefreshToken(s3.refreshToken, "dev-A").success, false);
});

test("OTP: purpose namespace isolation, single-use, attempt limit, and rate limit", async () => {
  _resetOtpStore();
  const identifier = "otp-user@example.com";
  const created = await createOtp(identifier, "email", "login_otp");
  assert.equal(created.success, true);
  assert.equal(created._testCode.length, 6);

  const wrongPurpose = verifyOtp(identifier, created._testCode, "password_reset");
  assert.equal(wrongPurpose.success, false);

  const wrong = verifyOtp(identifier, "000000", "login_otp");
  assert.equal(wrong.success, false);
  assert.equal(wrong.attemptsRemaining, 2);

  const verified = verifyOtp(identifier, created._testCode, "login_otp");
  assert.equal(verified.success, true);
  assert.equal(verifyOtp(identifier, created._testCode, "login_otp").success, false);

  _resetOtpStore();
  const created2 = await createOtp("limit@example.com", "email", "login_otp");
  assert.equal(verifyOtp("limit@example.com", "111111", "login_otp").attemptsRemaining, 2);
  assert.equal(verifyOtp("limit@example.com", "111111", "login_otp").attemptsRemaining, 1);
  const destroyed = verifyOtp("limit@example.com", "111111", "login_otp");
  assert.equal(destroyed.success, false);
  assert.equal(destroyed.destroyed, true);
  assert.equal(verifyOtp("limit@example.com", created2._testCode, "login_otp").success, false);

  _resetOtpStore();
  for (let i = 0; i < 5; i++) {
    const res = await createOtp("rate@example.com", "email", `purpose_${i}`);
    assert.equal(res.success, true);
  }
  const blocked = await createOtp("rate@example.com", "email", "purpose_6");
  assert.equal(blocked.success, false);
  assert.match(blocked.error, /Too many OTP requests/);

  _resetOtpStore();
  const asyncOtp = await createOtp("async@example.com", "email", "email_verify");
  const asyncVerify = await verifyOtpAsync("async@example.com", asyncOtp._testCode, "email_verify");
  assert.equal(asyncVerify.success, true);
});

test("PIN policy: rejects weak/common/sequential/phone/history patterns and verifies scrypt hashes", () => {
  assert.equal(validatePin("1234").valid, false);
  assert.equal(validatePin("111111", { isOwner: true }).valid, false);
  assert.equal(validatePin("12345", { isOwner: true }).valid, false);
  assert.equal(validatePin("482916", { isOwner: true }).valid, true);
  assert.equal(validatePin("482916", { isOwner: true, phone: "919832482916" }).valid, false);
  assert.equal(validatePin("1990", { isOwner: true, dob: "1990-01-01" }).valid, false);
  assert.equal(validatePin("482916", { isOwner: true, tempPin: "482916" }).valid, false);

  const first = hashPin("482916");
  assert.equal(verifyPinHash("482916", first.salt, first.hash), true);
  assert.equal(verifyPinHash("482917", first.salt, first.hash), false);
  assert.equal(verifyPinHash("482916", "00", first.hash), false);
  assert.equal(validatePin("482916", { isOwner: true, history: [first] }).valid, false);
  const temp = generateSecureTempPin();
  assert.match(temp, /^\d{6}$/);
});

test("Password policy: enforces strength, hashes, and history checks", () => {
  assert.equal(validatePassword("short").valid, false);
  assert.equal(validatePassword("alllowercase123").valid, false);
  assert.equal(validatePassword("password1234").valid, false);
  const strong = "Vault!Nimbus42";
  const check = validatePassword(strong, { identifier: "owner@example.com", name: "Test Owner" });
  assert.equal(check.valid, true);
  assert.ok(check.score >= 3);

  const hashed = hashPassword(strong);
  assert.equal(verifyPassword(strong, hashed.salt, hashed.hash), true);
  assert.equal(verifyPassword("Wrong!Nimbus42", hashed.salt, hashed.hash), false);
  assert.equal(validatePassword(strong, { history: [hashed] }).valid, false);
  const temp = generateSecureTempPassword();
  assert.equal(temp.length, 16);
});

test("Gate state machine: enforces ordered transitions and active gate guard", () => {
  assert.equal(canTransition(GateState.TEMP_PIN, GateState.PIN_CHANGED), true);
  assert.equal(canTransition(GateState.TEMP_PIN, GateState.ACTIVE), false);
  assert.equal(canTransition(GateState.ACTIVE, GateState.ACTIVE), true);
  assert.equal(canTransition(GateState.ACTIVE, GateState.TEMP_PIN), true);
  assert.equal(computeGateProgress(GateState.TEMP_PIN), 15);
  assert.equal(computeGateProgress(GateState.ACTIVE), 100);
  assert.equal(requireActiveGate(null).status, 401);
  assert.equal(requireActiveGate({ accountState: GateState.PROFILE_DRAFT }).code, "GATE_INCOMPLETE");
  assert.equal(requireActiveGate({ accountState: GateState.ACTIVE }).allowed, true);
});

test("requireAuth: rejects missing, tampered, wrong-type, expired, revoked, gated, and wrong-role tokens", async () => {
  _resetSessionStore();
  _resetUserStore();
  _resetAuditChain();
  const user = activeUser("TECH-AUTH", "technician");
  registerUser({ ...user, failedLoginAttempts: 0 });
  const token = accessTokenFor(user);
  const url = "https://app.example.test/api/v1/protected";

  const missing = await requireAuth(new Request(url));
  assert.equal(missing.ok, false);
  assert.equal(missing.status, 401);
  assert.equal(missing.decoded, null);

  const ok = await requireAuth(new Request(url, { headers: { authorization: `Bearer ${token}` } }), {
    roles: ["technician"],
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.user.id, user.id);

  const wrongType = signToken({ sub: user.id, role: user.role, accountState: GateState.ACTIVE }, 60, "password_change");
  const rejectedType = await requireAuth(new Request(url, { headers: { authorization: `Bearer ${wrongType}` } }));
  assert.equal(rejectedType.status, 401);
  assert.equal(rejectedType.decoded, null);

  const expired = signToken({ sub: user.id, role: user.role, accountState: GateState.ACTIVE }, -10, "access");
  assert.equal((await requireAuth(new Request(url, { headers: { authorization: `Bearer ${expired}` } }))).status, 401);

  const wrongRole = await requireAuth(new Request(url, { headers: { authorization: `Bearer ${token}` } }), {
    roles: ["owner"],
  });
  assert.equal(wrongRole.status, 403);
  assert.match(wrongRole.error.headers.get("content-type") || "", /json/);

  const gatedUser = activeUser("TECH-GATE", "technician");
  gatedUser.accountState = GateState.PROFILE_DRAFT;
  registerUser(gatedUser);
  const gatedToken = accessTokenFor(gatedUser);
  const gated = await requireAuth(new Request(url, { headers: { authorization: `Bearer ${gatedToken}` } }));
  assert.equal(gated.status, 403);
  const gatedAllow = await requireAuth(new Request(url, { headers: { authorization: `Bearer ${gatedToken}` } }), {
    allowIncompleteGate: true,
  });
  assert.equal(gatedAllow.ok, true);

  const session = createSession(user, "dev-1");
  revokeSession(verifyToken(session.accessToken).sessionId);
  const revoked = await requireAuth(new Request(url, { headers: { authorization: `Bearer ${session.accessToken}` } }));
  assert.equal(revoked.status, 401);
  assert.match(await revoked.error.text(), /SESSION_REVOKED|revoked/i);
});

test("requireAuth: cookie mutations enforce same-origin CSRF and accept same-origin requests", async () => {
  _resetUserStore();
  const user = activeUser("TECH-CSRF", "technician");
  registerUser(user);
  const token = accessTokenFor(user);
  const url = "https://app.example.test/api/v1/mutate";
  const cookie = `ds_session=${encodeURIComponent(token)}`;

  const noOrigin = await requireAuth(new Request(url, { method: "POST", headers: { cookie } }));
  assert.equal(noOrigin.status, 403);
  assert.match(await noOrigin.error.text(), /CSRF_REJECTED/);

  const crossOrigin = await requireAuth(
    new Request(url, { method: "POST", headers: { cookie, origin: "https://evil.example", host: "app.example.test" } })
  );
  assert.equal(crossOrigin.status, 403);

  const sameOrigin = await requireAuth(
    new Request(url, {
      method: "POST",
      headers: { cookie, origin: "https://app.example.test", host: "app.example.test" },
    })
  );
  assert.equal(sameOrigin.ok, true);

  const getNoOrigin = await requireAuth(new Request(url, { method: "GET", headers: { cookie } }));
  assert.equal(getNoOrigin.ok, true);

  const bearerMutation = await requireAuth(
    new Request(url, { method: "POST", headers: { authorization: `Bearer ${token}` } })
  );
  assert.equal(bearerMutation.ok, true);
});

test("Gate PIN route: updates server-side user state and clears temporary PIN", async () => {
  _resetUserStore();
  _resetAuditChain();
  const { POST } = await import("../app/api/v1/auth/gate/pin/route.js");
  const user = {
    ...activeUser("TECH-PIN", "technician"),
    accountState: GateState.TEMP_PIN,
    tempPin: "839204",
    salt: null,
    pinHash: null,
  };
  registerUser(user);
  const token = accessTokenFor(user);
  const req = new Request("https://app.example.test/api/v1/auth/gate/pin", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ newPin: "482916", confirmPin: "482916" }),
  });
  const res = await POST(req);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.accountState, GateState.PIN_CHANGED);
  assert.ok(body.accessToken);
  assert.equal(verifyToken(body.accessToken).typ, "access");
  const updated = findUserById(user.id);
  assert.equal(updated.accountState, GateState.PIN_CHANGED);
  assert.equal(updated.tempPin, null);
  assert.equal(verifyPinHash("482916", updated.salt, updated.pinHash), true);
  assert.equal(updateUser(user.id, { lastLogin: new Date().toISOString() }).lastLogin !== undefined, true);
});
