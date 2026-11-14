import assert from "assert";
import { findUserById, updateUser, _resetUserStore } from "../lib/auth/user-store.js";
import { createSession } from "../lib/auth/jwt-session.js";
import { GateState } from "../lib/auth/gate-state-machine.js";
import { POST as loginHandler } from "../app/api/v1/auth/login/route.js";
import { POST as pinHandler } from "../app/api/v1/auth/gate/pin/route.js";
import { POST as profileHandler } from "../app/api/v1/auth/gate/profile/route.js";
import { POST as otpSendHandler } from "../app/api/v1/auth/gate/email-otp/send/route.js";
import { POST as otpVerifyHandler } from "../app/api/v1/auth/gate/email-otp/verify/route.js";
import { POST as deviceBindHandler } from "../app/api/v1/auth/gate/device-bind/route.js";
import { GET as dashboardHandler } from "../app/api/v1/admin/dashboard/route.js";

console.log("=== RUNNING API GATE INTEGRATION & PENETRATION SUITE ===");
process.env.TEST_MODE = "true";
_resetUserStore();

// Setup fresh test technician in TEMP_PIN state
const testUser = updateUser("DS-TECH-001", {
  tempPin: "948201",
  accountState: GateState.TEMP_PIN,
});

// Helper for Mock Request
function createMockRequest(url, body, token) {
  return {
    url,
    headers: {
      get: (h) => {
        if (h.toLowerCase() === "authorization" && token) return `Bearer ${token}`;
        if (h.toLowerCase() === "content-type") return "application/json";
        return null;
      },
    },
    json: async () => body,
  };
}

// 1. Initial Login with Temporary PIN
const loginReq = createMockRequest("http://localhost/api/v1/auth/login", {
  identifier: testUser.mobile,
  pin: "948201",
  mode: "pin",
});
const loginRes = await loginHandler(loginReq);
const loginData = await loginRes.json();

assert.strictEqual(loginRes.status, 200, "Login with temporary PIN must succeed");
assert.strictEqual(loginData.gateRequired, true, "Must flag gateRequired: true");
assert.strictEqual(loginData.user.accountState, GateState.TEMP_PIN);
const token = loginData.tokens.accessToken;
console.log("✓ Step 1: Login with temporary PIN authenticated into gate.");

// 2. Gate Bypass Attack Attempt: Direct request to protected business endpoint
const bypassReq = createMockRequest("http://localhost/api/v1/admin/dashboard", null, token);
const bypassRes = await dashboardHandler(bypassReq);
const bypassData = await bypassRes.json();

assert.strictEqual(bypassRes.status, 403, "Direct API call while in TEMP_PIN MUST return 403");
assert.strictEqual(bypassData.code, "GATE_INCOMPLETE", "Error code must be GATE_INCOMPLETE");
console.log("✓ Step 2 (Penetration Test): Direct API bypass attempt blocked with 403 GATE_INCOMPLETE.");

// 3. Step 1 of Gate: Change PIN to Compliant PIN (e.g. 748291)
const pinReq = createMockRequest(
  "http://localhost/api/v1/auth/gate/pin",
  { newPin: "748291", confirmPin: "748291" },
  token
);
const pinRes = await pinHandler(pinReq);
const pinData = await pinRes.json();

assert.strictEqual(pinRes.status, 200, "Setting compliant PIN must succeed");
assert.strictEqual(pinData.accountState, GateState.PIN_CHANGED);
const tokenStep2 = pinData.accessToken;
console.log("✓ Step 3: PIN changed to confidential secret. State transitioned to PIN_CHANGED.");

// 4. Verify protected dashboard still blocks at PIN_CHANGED
const bypass2 = await dashboardHandler(createMockRequest("http://localhost/api/v1/admin/dashboard", null, tokenStep2));
assert.strictEqual(bypass2.status, 403, "Dashboard must still be locked at PIN_CHANGED");

// 5. Step 2 of Gate: Save Profile Details
const profileReq = createMockRequest(
  "http://localhost/api/v1/auth/gate/profile",
  {
    name: "Subrata Mondal",
    guardianName: "Bimal Mondal",
    dob: "1994-06-15",
    gender: "Male",
    email: "subrata.tech@dreamsolutions.in",
    emergencyContact: "9832009988",
    declarationAccepted: true,
  },
  tokenStep2
);
const profileRes = await profileHandler(profileReq);
const profileData = await profileRes.json();

assert.strictEqual(profileRes.status, 200, "Saving profile must succeed");
assert.strictEqual(profileData.accountState, GateState.PROFILE_DRAFT);
const tokenStep3 = profileData.accessToken;
console.log("✓ Step 4: Profile saved. State transitioned to PROFILE_DRAFT.");

// 6. Step 3 of Gate: Send and Verify Email OTP
const otpSendRes = await otpSendHandler(
  createMockRequest("http://localhost/api/v1/auth/gate/email-otp/send", null, tokenStep3)
);
const otpSendData = await otpSendRes.json();
assert.strictEqual(otpSendRes.status, 200);
const emailOtpCode = otpSendData._testCode;

const otpVerifyReq = createMockRequest(
  "http://localhost/api/v1/auth/gate/email-otp/verify",
  { code: emailOtpCode },
  tokenStep3
);
const otpVerifyRes = await otpVerifyHandler(otpVerifyReq);
const otpVerifyData = await otpVerifyRes.json();

assert.strictEqual(otpVerifyRes.status, 200, "Email OTP verification must succeed");
assert.strictEqual(otpVerifyData.accountState, GateState.EMAIL_VERIFIED);
const tokenStep4 = otpVerifyData.accessToken;
console.log("✓ Step 5: Email verified with 6-digit OTP. State transitioned to EMAIL_VERIFIED.");

// 7. Step 4 of Gate: Device Binding & Activation
const bindReq = createMockRequest(
  "http://localhost/api/v1/auth/gate/device-bind",
  { deviceId: "TERM-PWA-819", deviceModel: "Chrome PWA Workstation", biometricsEnabled: true },
  tokenStep4
);
const bindRes = await deviceBindHandler(bindReq);
const bindData = await bindRes.json();

assert.strictEqual(bindRes.status, 200, "Device binding must succeed");
assert.strictEqual(bindData.accountState, GateState.ACTIVE);
assert.strictEqual(bindData.progress, 100);
const activeToken = bindData.accessToken;
console.log("✓ Step 6: Device bound. Account gate completed -> ACTIVE state reached.");

// 8. Final Check: Protected Dashboard Access
const finalReq = createMockRequest("http://localhost/api/v1/admin/dashboard", null, activeToken);
const finalRes = await dashboardHandler(finalReq);
const finalData = await finalRes.json();

assert.strictEqual(finalRes.status, 200, "Active account must successfully access protected dashboard");
assert.strictEqual(finalData.success, true);
assert.strictEqual(finalData.data.user.id, "DS-TECH-001");
console.log("✓ Step 7: Protected operational dashboard unlocked successfully!");

console.log("=== ALL API GATE INTEGRATION & PENETRATION TESTS PASSED ===\n");
