/**
 * First-Login Gate State Machine
 * Enforces the server-side state transitions per CODING_STANDARDS.md §17 and PRD v2 §1.2
 *
 * Sequence:
 *   TEMP_PIN -> PIN_CHANGED -> PROFILE_DRAFT -> EMAIL_VERIFIED -> PROFILE_COMPLETE -> ACTIVE
 */

export const GateState = {
  TEMP_PIN: "TEMP_PIN",
  PIN_CHANGED: "PIN_CHANGED",
  PROFILE_DRAFT: "PROFILE_DRAFT",
  EMAIL_VERIFIED: "EMAIL_VERIFIED",
  PROFILE_COMPLETE: "PROFILE_COMPLETE",
  ACTIVE: "ACTIVE",
};

export const GATE_STEPS_ORDER = [
  GateState.TEMP_PIN,
  GateState.PIN_CHANGED,
  GateState.PROFILE_DRAFT,
  GateState.EMAIL_VERIFIED,
  GateState.PROFILE_COMPLETE,
  GateState.ACTIVE,
];

// Map of allowed forward transitions
export const ALLOWED_TRANSITIONS = {
  [GateState.TEMP_PIN]: [GateState.PIN_CHANGED],
  [GateState.PIN_CHANGED]: [GateState.PROFILE_DRAFT, GateState.EMAIL_VERIFIED],
  [GateState.PROFILE_DRAFT]: [GateState.EMAIL_VERIFIED],
  [GateState.EMAIL_VERIFIED]: [GateState.PROFILE_COMPLETE, GateState.ACTIVE],
  [GateState.PROFILE_COMPLETE]: [GateState.ACTIVE],
  [GateState.ACTIVE]: [GateState.TEMP_PIN], // Only via admin reset
};

/**
 * Validates if an account can transition from currentState to targetState.
 */
export function canTransition(currentState, targetState) {
  if (!currentState || !targetState) return false;
  if (currentState === targetState) return true; // idempotent
  const allowed = ALLOWED_TRANSITIONS[currentState] || [];
  return allowed.includes(targetState);
}

/**
 * Computes numeric progress (0 to 100%) through the gate stepper.
 */
export function computeGateProgress(currentState) {
  switch (currentState) {
    case GateState.TEMP_PIN:
      return 15;
    case GateState.PIN_CHANGED:
      return 35;
    case GateState.PROFILE_DRAFT:
      return 55;
    case GateState.EMAIL_VERIFIED:
      return 75;
    case GateState.PROFILE_COMPLETE:
      return 90;
    case GateState.ACTIVE:
      return 100;
    default:
      return 0;
  }
}

/**
 * Global Guard: Checks whether user is permitted to access protected business endpoints.
 * Returns { allowed: true } or { allowed: false, status: 403, code: 'GATE_INCOMPLETE' }
 */
export function requireActiveGate(user) {
  if (!user) {
    return {
      allowed: false,
      status: 401,
      code: "UNAUTHORIZED",
      message: "Authentication session required.",
    };
  }

  const state = user.accountState || GateState.TEMP_PIN;

  if (state !== GateState.ACTIVE) {
    return {
      allowed: false,
      status: 403,
      code: "GATE_INCOMPLETE",
      currentState: state,
      progress: computeGateProgress(state),
      redirect: `${process.env.PORTAL_BASE_PATH || "/p-8f3k2x9q"}?section=gate`,
      message: `Account has not finished the mandatory first-login gate. Current step: ${state}.`,
    };
  }

  return { allowed: true };
}
