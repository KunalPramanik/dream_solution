import assert from "assert";
import {
  createStaffInvite,
  validateInviteToken,
  consumeInviteToken,
  _resetInviteStore,
} from "../lib/auth/invite-service.js";

console.log("=== RUNNING TWO-MESSAGE INVITATION & TOKEN TESTS ===");
_resetInviteStore();

// Test 1: Separation of Link and PIN across 2 Distinct Messages
const staffPayload = {
  id: "DS-T-2611-001",
  name: "Arun Paul",
  mobile: "9832009999",
  role: "technician",
  purpose: "Higher Secondary Exam Surveillance (Kalna)",
  venueName: "Kalna Maharaja High School",
};

const invite = createStaffInvite(staffPayload);

// Message 1 checks:
assert.ok(invite.message1_link.includes(invite.inviteUrl), "Message 1 must contain the invite link");
assert.strictEqual(
  invite.message1_link.includes(invite.tempPin),
  false,
  "SECURITY REQUIREMENT: Message 1 must NEVER contain the temporary PIN"
);

// Message 2 checks:
assert.ok(invite.message2_pin.includes(invite.tempPin), "Message 2 must contain the confidential temporary PIN");
assert.strictEqual(
  invite.message2_pin.includes(invite.inviteUrl),
  false,
  "Message 2 must be dedicated strictly to the PIN without the direct URL"
);
console.log("✓ Test 1 Passed: Invite link and temporary PIN strictly separated across two messages.");

// Test 2: Token Validation & Single-Use Consumption
const tokenValidation = validateInviteToken(invite.inviteToken);
assert.strictEqual(tokenValidation.valid, true, "Fresh invite token must validate successfully");
assert.strictEqual(tokenValidation.user.id, staffPayload.id);

// Consume token upon registration
consumeInviteToken(tokenValidation.tokenHash);

// Attempt reuse of consumed token -> must be rejected
const reuseAttempt = validateInviteToken(invite.inviteToken);
assert.strictEqual(reuseAttempt.valid, false, "Reused invite token must be rejected");
assert.strictEqual(reuseAttempt.error.includes("already been used"), true);
console.log("✓ Test 2 Passed: Single-use invite token consumption enforced; reuse blocked.");

// Test 3: Rejection of Invalid or Malformed Tokens
const bogusCheck = validateInviteToken("fake_nonexistent_token_123");
assert.strictEqual(bogusCheck.valid, false, "Bogus token must fail validation");
console.log("✓ Test 3 Passed: Nonexistent token safely rejected.");

console.log("=== ALL TWO-MESSAGE INVITATION TESTS PASSED ===\n");
