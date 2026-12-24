import test from "node:test";
import assert from "node:assert/strict";
import "./test-env.js";
import { Roles, ROLE_PERMISSIONS, hasPermission, applyJurisdictionFilter } from "../lib/auth/rbac-rls.js";
import {
  isStatewideRole,
  isUnrestrictedOperationalRole,
  resolveDistrictScope,
  resolveVenueScope,
  getRecordDistrict,
} from "../lib/auth/jurisdiction.js";
import { appendAuditLog, verifyAuditChain, getAuditLogs, _resetAuditChain } from "../lib/audit/hash-chain.js";

test("RBAC: role permissions are explicit and unknown users are denied", () => {
  const owner = { role: Roles.OWNER };
  assert.equal(hasPermission(owner, "manage_billing"), true);
  assert.equal(hasPermission({ role: Roles.TECHNICIAN }, "manage_billing"), false);
  assert.equal(hasPermission({ role: Roles.DEO }, "view_district_cctv"), true);
  assert.equal(hasPermission({ role: Roles.STOCK_MANAGER }, "manage_stock"), true);
  assert.equal(hasPermission({ role: "unknown" }, "view_dashboard"), false);
  assert.equal(hasPermission(null, "view_dashboard"), false);
  assert.equal(ROLE_PERMISSIONS[Roles.TENANT], undefined);
});

test("Jurisdiction: DEO/Authority see only own district, Block officer own block, venue roles own venue, tech own duties", () => {
  const records = [
    { id: "V1", district: "Purba Bardhaman", block: "Kalna" },
    { id: "V2", district: "Purba Bardhaman", block: "Katwa" },
    { id: "V3", district: "Nadia", block: "Krishnanagar" },
    { id: "V4", venueId: "VEN-9", district: "Purba Bardhaman", block: "Kalna", assignedWorkers: ["TECH-1"] },
  ];
  const deo = { id: "DEO-1", role: Roles.DEO, jurisdiction: { district: "Purba Bardhaman" } };
  assert.deepEqual(
    applyJurisdictionFilter(deo, records).map((r) => r.id),
    ["V1", "V2", "V4"]
  );

  const block = {
    id: "BO-1",
    role: Roles.BLOCK_OFFICER,
    jurisdiction: { district: "Purba Bardhaman", block: "Kalna" },
  };
  assert.deepEqual(
    applyJurisdictionFilter(block, records).map((r) => r.id),
    ["V1", "V4"]
  );

  const exam = { id: "EX-1", role: Roles.EXAM_SUPERINTENDENT, jurisdiction: { venueId: "VEN-9" } };
  assert.deepEqual(
    applyJurisdictionFilter(exam, records).map((r) => r.id),
    ["V4"]
  );

  const puja = { id: "PU-1", role: Roles.PUJA_ORGANIZER, jurisdiction: { venueId: "V1" } };
  assert.deepEqual(
    applyJurisdictionFilter(puja, records).map((r) => r.id),
    ["V1"]
  );

  const tech = { id: "TECH-1", role: Roles.TECHNICIAN, jurisdiction: {} };
  assert.deepEqual(
    applyJurisdictionFilter(tech, records).map((r) => r.id),
    ["V4"]
  );

  const owner = { id: "OWN-1", role: Roles.OWNER, jurisdiction: {} };
  assert.equal(applyJurisdictionFilter(owner, records).length, records.length);
  assert.equal(applyJurisdictionFilter(null, records).length, 0);
  assert.equal(applyJurisdictionFilter({ role: "unknown" }, records).length, 0);
});

test("Jurisdiction scope helpers: fail closed on missing jurisdiction and cross-scope requests", () => {
  assert.equal(isStatewideRole(Roles.OWNER), true);
  assert.equal(isStatewideRole(Roles.DEO), false);
  assert.equal(isUnrestrictedOperationalRole(Roles.STOCK_MANAGER), true);

  assert.deepEqual(resolveDistrictScope({ role: Roles.OWNER }, "Nadia"), { ok: true, district: "Nadia" });
  assert.deepEqual(resolveDistrictScope({ role: Roles.OWNER }), { ok: true, district: null });
  assert.deepEqual(resolveDistrictScope({ role: Roles.DEO, jurisdiction: { district: "Nadia" } }, "nadia"), {
    ok: true,
    district: "Nadia",
  });
  assert.deepEqual(resolveDistrictScope({ role: Roles.DEO, jurisdiction: { district: "Nadia" } }, "Purba Bardhaman"), {
    ok: false,
  });
  assert.deepEqual(resolveDistrictScope({ role: Roles.DEO, jurisdiction: {} }, "Nadia"), { ok: false });
  assert.deepEqual(resolveDistrictScope({ role: Roles.TECHNICIAN, jurisdiction: { district: "Nadia" } }, "Nadia"), {
    ok: true,
    district: "Nadia",
  });

  assert.deepEqual(resolveVenueScope({ role: Roles.OWNER }), { ok: true, venueId: null });
  assert.deepEqual(resolveVenueScope({ role: Roles.EXAM_SUPERINTENDENT, jurisdiction: { venueId: "V-1" } }, "V-1"), {
    ok: true,
    venueId: "V-1",
  });
  assert.deepEqual(resolveVenueScope({ role: Roles.EXAM_SUPERINTENDENT, jurisdiction: { venueId: "V-1" } }, "V-2"), {
    ok: false,
  });
  assert.deepEqual(resolveVenueScope({ role: Roles.EXAM_SUPERINTENDENT, jurisdiction: {} }), { ok: false });

  assert.equal(getRecordDistrict({ district: "Nadia" }), "Nadia");
  assert.equal(getRecordDistrict({ jurisdiction: { district: "Kalna" } }), "Kalna");
  assert.equal(getRecordDistrict(null), "");
});

test("Audit chain: hash-chained records verify and tampering is detected", () => {
  _resetAuditChain();
  assert.deepEqual(verifyAuditChain(), { valid: true, count: 0, brokenIndex: null });
  appendAuditLog({
    actorId: "U1",
    actorRole: "owner",
    action: "TEST_ACTION",
    entityType: "test",
    entityId: "1",
    payload: { a: 1 },
  });
  appendAuditLog({
    actorId: "U2",
    actorRole: "technician",
    action: "TEST_ACTION_2",
    entityType: "test",
    entityId: "2",
    payload: { b: 2 },
  });
  const chain = getAuditLogs();
  assert.equal(chain.length, 2);
  assert.equal(verifyAuditChain(chain).valid, true);
  const tampered = chain.map((r) => ({ ...r }));
  tampered[0].payload.a = 99;
  const result = verifyAuditChain(tampered);
  assert.equal(result.valid, false);
  assert.equal(result.brokenIndex, 0);
  _resetAuditChain();
});
