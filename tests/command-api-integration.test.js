import assert from "assert";
process.env.NODE_ENV = "test";
process.env.IS_TEST_SUITE = "true";
import { GET as getKpis } from "../app/api/v1/command/kpis/route.js";
import { GET as getTelemetry } from "../app/api/v1/command/telemetry/route.js";
import { GET as getQuad } from "../app/api/v1/command/quad/route.js";
import { GET as getRadar, POST as postRadar } from "../app/api/v1/command/radar/route.js";
import { GET as getAlerts, POST as postAlerts } from "../app/api/v1/command/alerts/route.js";
import { POST as markAlertsSeen } from "../app/api/v1/command/alerts/mark-seen/route.js";
import { POST as verifyAudit } from "../app/api/v1/command/audit/verify/route.js";
import { GET as getWeeklySummary } from "../app/api/v1/command/weekly-summary/route.js";
import { GET as getSearch } from "../app/api/v1/command/search/route.js";
import { GET as getPalette } from "../app/api/v1/command/palette/route.js";
import { createStaffMember, _resetStaffRoster } from "../lib/staff/staff-store.js";
import { _resetAlertStore } from "../lib/alerts/alert-center.js";
import { _resetAuditChain } from "../lib/audit/hash-chain.js";
import { _resetCommandStore } from "../lib/command/command-service.js";
import { signToken } from "../lib/auth/jwt-session.js";
import { Roles } from "../lib/auth/rbac-rls.js";
import { GateState } from "../lib/auth/gate-state-machine.js";
import { registerUser, _resetUserRepository } from "../lib/db/repositories/user.repository.js";

console.log("=== RUNNING SPRINT 9 COMMAND API INTEGRATION SUITE ===");

_resetCommandStore();
_resetStaffRoster();
_resetAlertStore();
_resetAuditChain();
_resetUserRepository();

registerUser({
  id: "DS-OWNER-01",
  name: "Gopal Chakraborty",
  role: Roles.OWNER,
  email: "owner@dreamsolutions.in",
  mobile: "9832000000",
  accountState: GateState.ACTIVE,
});

const ownerToken = signToken({
  sub: "DS-OWNER-01",
  name: "Gopal Chakraborty",
  role: Roles.OWNER,
  accountState: GateState.ACTIVE,
});
const authHeaders = {
  Authorization: `Bearer ${ownerToken}`,
  "Content-Type": "application/json",
};

// 0. Unauthenticated access must return 401
const unauthRes = await getKpis(new Request("http://localhost/api/v1/command/kpis"));
assert.strictEqual(unauthRes.status, 401);
console.log("✓ API Test 0: Unauthenticated GET /api/v1/command/kpis rejected with 401.");

// 1. GET /api/v1/command/kpis
const kpisRes = await getKpis(new Request("http://localhost/api/v1/command/kpis", { headers: authHeaders }));
assert.strictEqual(kpisRes.status, 200);
const kpisData = await kpisRes.json();
assert.strictEqual(kpisData.success, true);
assert.ok(kpisData.kpis !== undefined);
assert.ok(kpisData.assetHealthAndLoss !== undefined);
console.log("✓ API Test 1: GET /api/v1/command/kpis returned 200 with KPI metrics.");

// 2. GET /api/v1/command/telemetry
const telemRes = await getTelemetry(new Request("http://localhost/api/v1/command/telemetry", { headers: authHeaders }));
assert.strictEqual(telemRes.status, 200);
const telemData = await telemRes.json();
assert.strictEqual(telemData.success, true);
assert.strictEqual(telemData.telemetry24h.length, 24);
console.log("✓ API Test 2: GET /api/v1/command/telemetry returned 200 with 24-hr curve.");

// 3. GET /api/v1/command/quad
const quadReq = new Request("http://localhost/api/v1/command/quad?mode=DEMO", { headers: authHeaders });
const quadRes = await getQuad(quadReq);
assert.strictEqual(quadRes.status, 200);
const quadData = await quadRes.json();
assert.strictEqual(quadData.isDemo, true);
assert.strictEqual(quadData.channels.length, 4);
assert.strictEqual(quadData.channels[0].tag, "[DEMO]");
console.log("✓ API Test 3: GET /api/v1/command/quad returned 200 with 4 feeds tagged [DEMO].");

// 4. GET /api/v1/command/radar & POST /api/v1/command/radar (Emergency SOS)
const staff = createStaffMember({
  name: "Pradip Kumar",
  mobile: "9830099882",
  role: "technician",
});

const radarRes = await getRadar(new Request("http://localhost/api/v1/command/radar", { headers: authHeaders }));
assert.strictEqual(radarRes.status, 200);
const radarData = await radarRes.json();
assert.ok(radarData.radar.length >= 1);

// Trigger SOS
const sosReq = new Request("http://localhost/api/v1/command/radar", {
  method: "POST",
  headers: authHeaders,
  body: JSON.stringify({
    staffId: staff.id,
    venueId: "VEN-KOLK-01",
    latitude: 22.5726,
    longitude: 88.3639,
    message: "Fire alarm triggered in cable duct; need immediate inspection team",
  }),
});
const sosRes = await postRadar(sosReq);
assert.strictEqual(sosRes.status, 201);
const sosData = await sosRes.json();
assert.strictEqual(sosData.success, true);
assert.ok(sosData.alertId);

// Clear SOS
const clearReq = new Request("http://localhost/api/v1/command/radar", {
  method: "POST",
  headers: authHeaders,
  body: JSON.stringify({
    action: "CLEAR",
    staffId: staff.id,
  }),
});
const clearRes = await postRadar(clearReq);
assert.strictEqual(clearRes.status, 200);
console.log("✓ API Test 4: GET/POST /api/v1/command/radar handled radar queries and SOS lifecycle.");

// 5. GET & POST /api/v1/command/alerts
const alertReq = new Request("http://localhost/api/v1/command/alerts", {
  method: "POST",
  headers: authHeaders,
  body: JSON.stringify({
    type: "GEOFENCE_OVERRIDE",
    severity: "HIGH",
    title: "Override Alert",
    message: "Manual override tested via API",
    district: "Purba Bardhaman",
  }),
});
const alertRes = await postAlerts(alertReq);
assert.strictEqual(alertRes.status, 201);
const alertData = await alertRes.json();
assert.ok(alertData.alert.id);

const getAlertsReq = new Request("http://localhost/api/v1/command/alerts?unreadOnly=true", { headers: authHeaders });
const listAlertsRes = await getAlerts(getAlertsReq);
assert.strictEqual(listAlertsRes.status, 200);
const listAlertsData = await listAlertsRes.json();
assert.ok(listAlertsData.unseenCount >= 1);
console.log("✓ API Test 5: GET/POST /api/v1/command/alerts created and retrieved alerts.");

// 6. POST /api/v1/command/alerts/mark-seen
const markSeenReq = new Request("http://localhost/api/v1/command/alerts/mark-seen", {
  method: "POST",
  headers: authHeaders,
  body: JSON.stringify({ all: true }),
});
const markSeenRes = await markAlertsSeen(markSeenReq);
assert.strictEqual(markSeenRes.status, 200);
const markSeenData = await markSeenRes.json();
assert.strictEqual(markSeenData.remainingUnseen, 0);
console.log("✓ API Test 6: POST /api/v1/command/alerts/mark-seen marked all alerts as seen.");

// 7. POST /api/v1/command/audit/verify
const auditReq = new Request("http://localhost/api/v1/command/audit/verify", {
  method: "POST",
  headers: authHeaders,
  body: JSON.stringify({ autoAlert: true }),
});
const auditRes = await verifyAudit(auditReq);
assert.strictEqual(auditRes.status, 200);
const auditData = await auditRes.json();
assert.strictEqual(auditData.success, true);
assert.strictEqual(auditData.report.tampered, false);
console.log("✓ API Test 7: POST /api/v1/command/audit/verify executed audit integrity check.");

// 8. GET /api/v1/command/weekly-summary
const sumJsonReq = new Request("http://localhost/api/v1/command/weekly-summary", { headers: authHeaders });
const sumJsonRes = await getWeeklySummary(sumJsonReq);
assert.strictEqual(sumJsonRes.status, 200);
const sumJsonData = await sumJsonRes.json();
assert.ok(sumJsonData.whatsAppText);

const sumHtmlReq = new Request("http://localhost/api/v1/command/weekly-summary?format=html", { headers: authHeaders });
const sumHtmlRes = await getWeeklySummary(sumHtmlReq);
assert.strictEqual(sumHtmlRes.status, 200);
assert.strictEqual(sumHtmlRes.headers.get("Content-Type"), "text/html; charset=utf-8");
console.log("✓ API Test 8: GET /api/v1/command/weekly-summary generated JSON and HTML summaries.");

// 9. GET /api/v1/command/search
const searchReq = new Request("http://localhost/api/v1/command/search?query=Pradip", { headers: authHeaders });
const searchRes = await getSearch(searchReq);
assert.strictEqual(searchRes.status, 200);
const searchData = await searchRes.json();
assert.ok(searchData.totalResults >= 1);
assert.strictEqual(searchData.results.staff[0].title, "Pradip Kumar");
console.log("✓ API Test 9: GET /api/v1/command/search found matching staff records.");

// 10. GET /api/v1/command/palette
const palRes = await getPalette(new Request("http://localhost/api/v1/command/palette", { headers: authHeaders }));
assert.strictEqual(palRes.status, 200);
const palData = await palRes.json();
assert.strictEqual(palData.globalSearchShortcut, "Ctrl+K / Cmd+K");
assert.ok(palData.navigationShortcuts.length > 0);
console.log("✓ API Test 10: GET /api/v1/command/palette returned command shortcuts config.");

_resetCommandStore();
_resetStaffRoster();
_resetAlertStore();
_resetAuditChain();

console.log("=== ALL SPRINT 9 COMMAND API INTEGRATION TESTS PASSED ===");
