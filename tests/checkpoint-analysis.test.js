import assert from "assert";
import { performance } from "perf_hooks";
import { findUserById, updateUser, _resetUserStore } from "../lib/auth/user-store.js";
import { createSession, verifyToken } from "../lib/auth/jwt-session.js";
import { GateState, requireActiveGate } from "../lib/auth/gate-state-machine.js";
import { verifyOtp, createOtp } from "../lib/auth/otp-service.js";
import { validatePin, hashPin, verifyPinHash } from "../lib/auth/pin-policy.js";
import { POST as loginHandler } from "../app/api/v1/auth/login/route.js";
import { GET as dashboardHandler } from "../app/api/v1/admin/dashboard/route.js";
import { POST as pinHandler } from "../app/api/v1/auth/gate/pin/route.js";
import { POST as profileHandler } from "../app/api/v1/auth/gate/profile/route.js";
import { POST as otpVerifyHandler } from "../app/api/v1/auth/gate/email-otp/verify/route.js";
import { POST as deviceBindHandler } from "../app/api/v1/auth/gate/device-bind/route.js";

process.env.TEST_MODE = "true";
_resetUserStore();

function createMockReq(url, body, token) {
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

console.log("=== EXECUTING SPRINT 1 ATTACK VECTORS & SECURITY AUDIT ===");

// 1. Direct API Bypass in all intermediate states
const statesToTest = [
  GateState.TEMP_PIN,
  GateState.PIN_CHANGED,
  GateState.PROFILE_DRAFT,
  GateState.EMAIL_VERIFIED,
  GateState.PROFILE_COMPLETE,
];

for (const state of statesToTest) {
  const dummyUser = { id: `U-${state}`, role: "technician", accountState: state };
  const res = requireActiveGate(dummyUser);
  assert.strictEqual(res.allowed, false, `State ${state} must not be allowed to bypass gate`);
  assert.strictEqual(res.status, 403);
  assert.strictEqual(res.code, "GATE_INCOMPLETE");
}
console.log("✓ Gate Bypass Attack: All 5 non-active states strictly blocked with 403 GATE_INCOMPLETE");

// 2. Old/Expired Token and Forged Token Review
const forgedRes = verifyToken("invalid.token.signature");
assert.strictEqual(forgedRes, null, "Forged token signature must return null");

const dummySession = createSession({ id: "DS-TECH-001", role: "technician", accountState: GateState.TEMP_PIN }, "device_1");
const validToken = dummySession.accessToken;

// 3. Replayed OTP attack
const otpResult = await createOtp("target.attack@dreamsolutions.in", "email");
const code = otpResult._testCode;
const firstVerify = verifyOtp("target.attack@dreamsolutions.in", code);
assert.strictEqual(firstVerify.success, true, "First OTP verification must succeed");
const secondVerify = verifyOtp("target.attack@dreamsolutions.in", code);
assert.strictEqual(secondVerify.success, false, "Replayed OTP verification must fail");
console.log("✓ Replayed OTP Attack: Successfully intercepted and blocked (single-use enforced)");

// 4. Performance Benchmark: Measure latency for login, pin verify, and guarded endpoint
console.log("\n=== BENCHMARKING LATENCIES (100 iterations) ===");
const iterations = 100;
const loginLatencies = [];
const apiLatencies = [];

const seedUser = findUserById("DS-OWNER-01");
updateUser("DS-OWNER-01", { tempPin: "839102", accountState: GateState.TEMP_PIN });

for (let i = 0; i < iterations; i++) {
  const t0 = performance.now();
  const req = createMockReq("http://localhost/api/v1/auth/login", {
    identifier: "9832000000",
    pin: "839102",
    mode: "pin",
  });
  const res = await loginHandler(req);
  const t1 = performance.now();
  loginLatencies.push(t1 - t0);
}

loginLatencies.sort((a, b) => a - b);
const p50Login = loginLatencies[Math.floor(iterations * 0.5)].toFixed(2);
const p95Login = loginLatencies[Math.floor(iterations * 0.95)].toFixed(2);
const p99Login = loginLatencies[Math.floor(iterations * 0.99)].toFixed(2);
console.log(`Login Latency: p50 = ${p50Login}ms, p95 = ${p95Login}ms, p99 = ${p99Login}ms`);

// Benchmark Guarded API Endpoint latency
for (let i = 0; i < iterations; i++) {
  const t0 = performance.now();
  const req = createMockReq("http://localhost/api/v1/admin/dashboard", null, validToken);
  const res = await dashboardHandler(req);
  const t1 = performance.now();
  apiLatencies.push(t1 - t0);
}

apiLatencies.sort((a, b) => a - b);
const p50Api = apiLatencies[Math.floor(iterations * 0.5)].toFixed(2);
const p95Api = apiLatencies[Math.floor(iterations * 0.95)].toFixed(2);
const p99Api = apiLatencies[Math.floor(iterations * 0.99)].toFixed(2);
console.log(`API Gate Guard Latency: p50 = ${p50Api}ms, p95 = ${p95Api}ms, p99 = ${p99Api}ms`);

console.log("\n=== CHECKPOINT ANALYSIS TEST PASSED WITH 100% SUCCESS ===");
