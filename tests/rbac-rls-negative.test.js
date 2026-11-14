import assert from "assert";
import {
  Roles,
  hasPermission,
  applyJurisdictionFilter,
} from "../lib/auth/rbac-rls.js";

console.log("=== RUNNING RBAC & RLS JURISDICTION NEGATIVE TESTS ===");

const MOCK_VENUES = [
  { id: "V-101", name: "Kasthasali Primary School", district: "Purba Bardhaman", block: "Kalna I" },
  { id: "V-102", name: "Burdwan Raj College", district: "Purba Bardhaman", block: "Burdwan I" },
  { id: "V-201", name: "Durgapur Steel High School", district: "Paschim Bardhaman", block: "Durgapur" },
  { id: "V-301", name: "Chinsurah Balika Vidyalaya", district: "Hooghly", block: "Chinsurah" },
];

// Test 1: DEO Negative Test (Cross-District Data Leakage Check)
const deoPurba = {
  id: "DEO-01",
  role: Roles.DEO,
  jurisdiction: { district: "Purba Bardhaman" },
};

const deoFiltered = applyJurisdictionFilter(deoPurba, MOCK_VENUES);
assert.strictEqual(deoFiltered.length, 2, "DEO Purba Bardhaman must see only 2 venues in Purba Bardhaman");
assert.ok(deoFiltered.every((v) => v.district === "Purba Bardhaman"), "All returned venues must strictly belong to Purba Bardhaman");

// Assert cross-district reads (Paschim Bardhaman & Hooghly) return 0 rows for this DEO
const leakedPaschim = deoFiltered.filter((v) => v.district === "Paschim Bardhaman");
assert.strictEqual(leakedPaschim.length, 0, "NEGATIVE ASSERTION: Paschim Bardhaman venues must NEVER leak to Purba DEO");
console.log("✓ Test 1 Passed: DEO Row-Level Security isolation confirmed; cross-district reads return 0 rows.");

// Test 2: Block Officer Negative Test (Cross-Block Data Leakage Check)
const blockKalna = {
  id: "BLO-01",
  role: Roles.BLOCK_OFFICER,
  jurisdiction: { district: "Purba Bardhaman", block: "Kalna I" },
};

const blockFiltered = applyJurisdictionFilter(blockKalna, MOCK_VENUES);
assert.strictEqual(blockFiltered.length, 1, "Block Officer Kalna I must see only 1 venue in Kalna I");
assert.strictEqual(blockFiltered[0].block, "Kalna I");

// Assert cross-block read within same district returns 0 rows
const leakedOtherBlock = blockFiltered.filter((v) => v.block === "Burdwan I");
assert.strictEqual(leakedOtherBlock.length, 0, "NEGATIVE ASSERTION: Burdwan I venues must NEVER leak to Kalna I officer");
console.log("✓ Test 2 Passed: Block Officer RLS isolation confirmed; cross-block reads return 0 rows.");

// Test 3: Technician Permission Scope Denial
const technician = {
  id: "TECH-01",
  role: Roles.TECHNICIAN,
};

assert.strictEqual(hasPermission(technician, "manage_billing"), false, "Technician must NOT have manage_billing permission");
assert.strictEqual(hasPermission(technician, "manage_rates"), false, "Technician must NOT have manage_rates permission");
assert.strictEqual(hasPermission(technician, "override_geofence"), false, "Technician must NOT have override_geofence permission");
assert.strictEqual(hasPermission(technician, "log_attendance"), true, "Technician must have log_attendance permission");
console.log("✓ Test 3 Passed: Role permission boundaries verified; financial and override rights denied to technicians.");

// Test 4: Owner Master Jurisdiction Visibility
const owner = {
  id: "OWNER-01",
  role: Roles.OWNER,
  jurisdiction: { state: "West Bengal", allIndia: true },
};

const ownerFiltered = applyJurisdictionFilter(owner, MOCK_VENUES);
assert.strictEqual(ownerFiltered.length, 4, "Owner must see all 4 venues across all districts");
console.log("✓ Test 4 Passed: Owner master pan-India jurisdiction confirmed.");

console.log("=== ALL RBAC & RLS NEGATIVE TESTS PASSED ===\n");
