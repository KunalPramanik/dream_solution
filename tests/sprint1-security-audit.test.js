import assert from "node:assert/strict";
process.env.IS_TEST_SUITE = "true";
import { createSession } from "../lib/auth/jwt-session.js";
import { Roles } from "../lib/auth/rbac-rls.js";
import { GateState } from "../lib/auth/gate-state-machine.js";
import { generateSignedDocUrl } from "../lib/storage.js";
import { withApi } from "../lib/api/with-api.js";
import { GET as getRoster } from "../app/api/v1/staff/roster/route.js";
import { GET as getBookings, POST as postBookings } from "../app/api/v1/commercial/bookings/route.js";
import { GET as getMovement, POST as postMovement } from "../app/api/v1/inventory/movement/route.js";
import { GET as getLossReport } from "../app/api/v1/inventory/loss-report/route.js";

console.log("=== RUNNING SPRINT 1 SECURITY & AUDIT LOCKDOWN TESTS ===");

// 1. Unauthenticated GET requests must return 401
for (const [name, handler, url] of [
  ["staff/roster", getRoster, "http://localhost/api/v1/staff/roster"],
  ["commercial/bookings", getBookings, "http://localhost/api/v1/commercial/bookings"],
  ["inventory/movement", getMovement, "http://localhost/api/v1/inventory/movement?staffId=EMP-1"],
  ["inventory/loss-report", getLossReport, "http://localhost/api/v1/inventory/loss-report"],
]) {
  const res = await handler(new Request(url));
  assert.equal(res.status, 401, `${name} GET must reject unauthenticated requests with 401`);
}

// 2. Technician role must be rejected (403) on privileged POST endpoints
const techSession = createSession({
  id: "DS-TECH-TEST-1",
  name: "Test Tech",
  role: Roles.TECHNICIAN,
  accountState: GateState.ACTIVE,
});

const techMoveRes = await postMovement(
  new Request("http://localhost/api/v1/inventory/movement", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${techSession.accessToken}`,
    },
    body: JSON.stringify({ action: "issue", serialNumber: "SN-1", staffId: "EMP-1" }),
  })
);
assert.equal(techMoveRes.status, 403, "TECHNICIAN must get 403 on inventory/movement POST");

const techBookRes = await postBookings(
  new Request("http://localhost/api/v1/commercial/bookings", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${techSession.accessToken}`,
    },
    body: JSON.stringify({ customerName: "Test" }),
  })
);
assert.equal(techBookRes.status, 403, "TECHNICIAN must get 403 on commercial/bookings POST");

// 3. Signed document URL must point to /api/v1/storage/file/[fileId]
const signed = generateSignedDocUrl("DOC-1234", "Owner");
assert.ok(
  signed.startsWith("/api/v1/storage/file/DOC-1234?token="),
  `Expected /api/v1/storage/file/DOC-1234?token=..., got ${signed}`
);

// 4. Rate limiting via withApi()
const rlRoute = withApi(async () => ({ ok: true }), {
  context: "RateLimitTest",
  rateLimit: { max: 2, windowSec: 60, keyPrefix: "s1-rl-test" },
});
assert.equal((await rlRoute(new Request("http://localhost/api/rl"))).status, 200);
assert.equal((await rlRoute(new Request("http://localhost/api/rl"))).status, 200);
assert.equal((await rlRoute(new Request("http://localhost/api/rl"))).status, 429);

console.log("✓ Sprint 1 Passed: All endpoint lockdowns, RBAC, signed URLs & rate limiting verified.");
