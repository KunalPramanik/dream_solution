import assert from "assert";
import {
  GateState,
  canTransition,
  computeGateProgress,
  requireActiveGate,
} from "../lib/auth/gate-state-machine.js";

console.log("=== RUNNING GATE STATE MACHINE TESTS ===");

// Test 1: Valid Sequential Transitions
assert.strictEqual(canTransition(GateState.TEMP_PIN, GateState.PIN_CHANGED), true, "TEMP_PIN -> PIN_CHANGED must be allowed");
assert.strictEqual(canTransition(GateState.PIN_CHANGED, GateState.PROFILE_DRAFT), true, "PIN_CHANGED -> PROFILE_DRAFT must be allowed");
assert.strictEqual(canTransition(GateState.PROFILE_DRAFT, GateState.EMAIL_VERIFIED), true, "PROFILE_DRAFT -> EMAIL_VERIFIED must be allowed");
assert.strictEqual(canTransition(GateState.EMAIL_VERIFIED, GateState.ACTIVE), true, "EMAIL_VERIFIED -> ACTIVE must be allowed");
console.log("✓ Test 1 Passed: Valid sequential transitions permitted.");

// Test 2: Illegal Jump Attempts (Skip-Gate Attack Defense)
assert.strictEqual(canTransition(GateState.TEMP_PIN, GateState.ACTIVE), false, "Skip from TEMP_PIN to ACTIVE must be blocked");
assert.strictEqual(canTransition(GateState.TEMP_PIN, GateState.EMAIL_VERIFIED), false, "Skip from TEMP_PIN to EMAIL_VERIFIED must be blocked");
assert.strictEqual(canTransition(GateState.PIN_CHANGED, GateState.ACTIVE), false, "Skip from PIN_CHANGED to ACTIVE must be blocked");
console.log("✓ Test 2 Passed: Illegal state bypass attacks successfully blocked.");

// Test 3: Global Guard Rejection on Incomplete Gates
const tempUser = { id: "U-1", role: "staff", accountState: GateState.TEMP_PIN };
const guardTemp = requireActiveGate(tempUser);
assert.strictEqual(guardTemp.allowed, false, "Incomplete gate must not be allowed access");
assert.strictEqual(guardTemp.status, 403, "Incomplete gate must return 403 HTTP status");
assert.strictEqual(guardTemp.code, "GATE_INCOMPLETE", "Incomplete gate code must be GATE_INCOMPLETE");
assert.strictEqual(
  guardTemp.redirect,
  `${process.env.PORTAL_BASE_PATH || "/p-8f3k2x9q"}?section=gate`,
  "Incomplete gate must redirect to portal gate section"
);

const activeUser = { id: "U-2", role: "staff", accountState: GateState.ACTIVE };
const guardActive = requireActiveGate(activeUser);
assert.strictEqual(guardActive.allowed, true, "ACTIVE account must pass global guard");
console.log("✓ Test 3 Passed: Global gate guard enforces 403 GATE_INCOMPLETE on non-active accounts.");

// Test 4: Progress Calculation Monotonicity
assert.ok(computeGateProgress(GateState.TEMP_PIN) < computeGateProgress(GateState.PIN_CHANGED));
assert.ok(computeGateProgress(GateState.PIN_CHANGED) < computeGateProgress(GateState.EMAIL_VERIFIED));
assert.strictEqual(computeGateProgress(GateState.ACTIVE), 100);
console.log("✓ Test 4 Passed: Gate stepper progress computation is monotonic and reaches 100%.");

console.log("=== ALL GATE STATE MACHINE TESTS PASSED ===\n");
