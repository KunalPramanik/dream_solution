import assert from "assert";
import { Roles } from "../lib/auth/rbac-rls.js";
import {
  compilePostgresRLSPredicate,
  executeQueryWithDatabaseRLS,
  assertJurisdictionAccess,
} from "../lib/authority/rls-enforcer.js";
import { getAuthorityDashboard, getScopedCCTVStreams } from "../lib/authority/authority-service.js";
import { registerVenue, _resetVenueStore } from "../lib/deployments/venue-registry.js";
import { allocateManifestItem, verifyAndInstallItem, _resetManifestStore } from "../lib/deployments/manifest-allocator.js";
import { registerAsset, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import { AssetCategory } from "../lib/inventory/asset-schema.js";

async function runAuthorityRLSNegativeTests() {
  console.log("=== RUNNING DEEP AUTHORITY RLS & JURISDICTION ISOLATION TESTS ===");
  _resetVenueStore();
  _resetStockStore();
  _resetManifestStore();

  // 1. Setup multi-district and multi-block test fixtures
  // Venue 1: Burdwan (Purba Bardhaman / Kalna I)
  const venueBurdwanKalna = registerVenue({
    name: "Kalna Hindu Girls High School (Booth 12)",
    scenario: "ELECTIONS",
    district: "Purba Bardhaman",
    block: "Kalna I",
    boothNo: "BH-12",
    latitude: 23.2201,
    longitude: 88.3611,
  });

  // Venue 2: Burdwan (Purba Bardhaman / Memari I)
  const venueBurdwanMemari = registerVenue({
    name: "Memari Vidyasagar Institute (Booth 45)",
    scenario: "ELECTIONS",
    district: "Purba Bardhaman",
    block: "Memari I",
    boothNo: "BH-45",
    latitude: 23.1901,
    longitude: 88.1122,
  });

  // Venue 3: Nadia (Krishnanagar)
  const venueNadia = registerVenue({
    name: "Krishnanagar High School (Exam Centre A)",
    scenario: "BOARD_EXAMS",
    district: "Nadia",
    block: "Krishnanagar I",
    boothNo: "EXAM-01",
    latitude: 23.4013,
    longitude: 88.4988,
  });

  // Venue 4: Kolkata (Puja Mega Pandal)
  const venueKolkataPuja = registerVenue({
    name: "Bagbazar Sarbojanin Durgotsav",
    scenario: "PUJA_EVENTS",
    district: "Kolkata",
    block: "Kolkata North",
    boothNo: "GATE-01",
    latitude: 22.6022,
    longitude: 88.3688,
  });

  // Register and deploy cameras
  const cam1 = registerAsset({
    serialNumber: "CAM-BWN-KLN-01",
    barcode: "BC-BWN-KLN-01",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Hikvision",
    model: "DS-2CD2043G2-I",
  });
  const m1 = allocateManifestItem({ venueId: venueBurdwanKalna.venueId, assetSerial: "CAM-BWN-KLN-01" });
  verifyAndInstallItem({ manifestId: m1.manifestId, scannedCode: "BC-BWN-KLN-01", technicianStaffId: "DS-T-01" });

  const cam2 = registerAsset({
    serialNumber: "CAM-ND-EXAM-01",
    barcode: "BC-ND-EXAM-01",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Dahua",
    model: "DH-IPC-HFW1230S1",
  });
  const m2 = allocateManifestItem({ venueId: venueNadia.venueId, assetSerial: "CAM-ND-EXAM-01" });
  verifyAndInstallItem({ manifestId: m2.manifestId, scannedCode: "BC-ND-EXAM-01", technicianStaffId: "DS-T-02" });

  console.log("✓ Test Fixtures initialized across Purba Bardhaman, Nadia, and Kolkata.");

  // Define Authority User Personas
  const deoBurdwan = {
    id: "DEO-BWN-01",
    name: "District Magistrate Burdwan",
    role: Roles.DEO,
    jurisdiction: { state: "West Bengal", district: "Purba Bardhaman" },
  };

  const blockOfficerKalna = {
    id: "BDO-KLN-01",
    name: "Block Development Officer Kalna I",
    role: Roles.BLOCK_OFFICER,
    jurisdiction: { state: "West Bengal", district: "Purba Bardhaman", block: "Kalna I" },
  };

  const examSuperintendentNadia = {
    id: "SUPT-ND-01",
    name: "Superintendent Krishnanagar High School",
    role: Roles.EXAM_SUPERINTENDENT,
    jurisdiction: { venueId: venueNadia.venueId },
  };

  const pujaOrganizerKolkata = {
    id: "PUJA-ORG-01",
    name: "Secretary Bagbazar Durgotsav",
    role: Roles.PUJA_ORGANIZER,
    jurisdiction: { venueId: venueKolkataPuja.venueId },
  };

  // 2. Gate Item: Automated Cross-District Negative Tests (DEO Isolation)
  // DEO Burdwan querying dashboard only gets Burdwan venues
  const deoDashboard = getAuthorityDashboard(deoBurdwan);
  assert.strictEqual(deoDashboard.summary.totalVenues, 2, "DEO Burdwan sees exactly 2 Burdwan venues");
  assert.ok(
    deoDashboard.venues.every((v) => v.district === "Purba Bardhaman"),
    "All venues in DEO dashboard belong strictly to Purba Bardhaman"
  );

  // Negative Test: Direct check for Nadia venue access
  assert.throws(
    () => {
      assertJurisdictionAccess(deoBurdwan, venueNadia, "Nadia Venue");
    },
    (err) => {
      assert.strictEqual(err.code, "FORBIDDEN_JURISDICTION");
      assert.strictEqual(err.statusCode, 403);
      return true;
    },
    "DEO Burdwan blocked from accessing Nadia venue with 403 FORBIDDEN_JURISDICTION"
  );

  // Negative Test: DEO Burdwan attempting to view Nadia camera stream
  assert.throws(
    () => {
      getScopedCCTVStreams(deoBurdwan, venueNadia.venueId);
    },
    (err) => {
      assert.strictEqual(err.code, "FORBIDDEN_JURISDICTION");
      assert.strictEqual(err.statusCode, 403);
      return true;
    },
    "DEO Burdwan blocked from accessing foreign CCTV stream with 403 FORBIDDEN_JURISDICTION"
  );
  console.log("✓ Gate Item Passed: Cross-district negative test denied with 403 FORBIDDEN_JURISDICTION.");

  // 3. Gate Item: Automated Cross-Block Negative Tests (Block Officer Isolation)
  const bdoDashboard = getAuthorityDashboard(blockOfficerKalna);
  assert.strictEqual(bdoDashboard.summary.totalVenues, 1, "Block Officer Kalna sees only 1 venue in Kalna I");
  assert.strictEqual(bdoDashboard.venues[0].venueId, venueBurdwanKalna.venueId);

  // Negative Test: Kalna Block Officer attempting to access Memari venue
  assert.throws(
    () => {
      assertJurisdictionAccess(blockOfficerKalna, venueBurdwanMemari, "Memari Venue");
    },
    (err) => {
      assert.strictEqual(err.code, "FORBIDDEN_JURISDICTION");
      assert.strictEqual(err.statusCode, 403);
      return true;
    },
    "Block Officer Kalna blocked from accessing Memari venue with 403 FORBIDDEN_JURISDICTION"
  );
  console.log("✓ Gate Item Passed: Cross-block negative test denied with 403 FORBIDDEN_JURISDICTION.");

  // 4. Gate Item: Exam Superintendent & Puja Organizer Venue Scope Isolation
  const examDashboard = getAuthorityDashboard(examSuperintendentNadia);
  assert.strictEqual(examDashboard.summary.totalVenues, 1, "Superintendent sees only their exam centre");
  assert.strictEqual(examDashboard.venues[0].venueId, venueNadia.venueId);

  // Negative Test: Superintendent attempting to access Election booth in Burdwan
  assert.throws(
    () => {
      assertJurisdictionAccess(examSuperintendentNadia, venueBurdwanKalna, "Election Booth");
    },
    (err) => {
      assert.strictEqual(err.code, "FORBIDDEN_JURISDICTION");
      assert.strictEqual(err.statusCode, 403);
      return true;
    },
    "Exam Superintendent blocked from accessing Election booth"
  );

  // Negative Test: Puja Organizer attempting to access Nadia exam hall
  assert.throws(
    () => {
      assertJurisdictionAccess(pujaOrganizerKolkata, venueNadia, "Exam Hall");
    },
    (err) => {
      assert.strictEqual(err.code, "FORBIDDEN_JURISDICTION");
      assert.strictEqual(err.statusCode, 403);
      return true;
    },
    "Puja Organizer blocked from accessing Nadia exam hall"
  );
  console.log("✓ Gate Item Passed: Exam Superintendent and Puja Organizer scope isolation verified.");

  // 5. Gate Item: Direct Database Role Test (Simulated Raw PostgreSQL RLS Predicate)
  const deoPredicate = compilePostgresRLSPredicate(deoBurdwan);
  assert.strictEqual(deoPredicate, "LOWER(district) = 'purba bardhaman'", "Compiled PostgreSQL RLS predicate for DEO");

  const bdoPredicate = compilePostgresRLSPredicate(blockOfficerKalna);
  assert.strictEqual(bdoPredicate, "LOWER(district) = 'purba bardhaman' AND LOWER(block) = 'kalna i'");

  const examPredicate = compilePostgresRLSPredicate(examSuperintendentNadia);
  assert.ok(examPredicate.includes(venueNadia.venueId));

  // Direct database query execution with RLS filtering
  const allTestRecords = [
    { id: "1", district: "Purba Bardhaman", block: "Kalna I", name: "Rec 1" },
    { id: "2", district: "Purba Bardhaman", block: "Memari I", name: "Rec 2" },
    { id: "3", district: "Nadia", block: "Krishnanagar I", name: "Rec 3" },
    { id: "4", district: "Hooghly", block: "Chinsurah", name: "Rec 4" },
  ];

  const dbResultsDeo = executeQueryWithDatabaseRLS(deoBurdwan, "test_table", allTestRecords);
  assert.strictEqual(dbResultsDeo.length, 2, "DB RLS returns exactly 2 records for DEO Burdwan");
  assert.ok(dbResultsDeo.every((r) => r.district === "Purba Bardhaman"));

  const dbResultsBdo = executeQueryWithDatabaseRLS(blockOfficerKalna, "test_table", allTestRecords);
  assert.strictEqual(dbResultsBdo.length, 1, "DB RLS returns exactly 1 record for Kalna BDO");
  assert.strictEqual(dbResultsBdo[0].block, "Kalna I");

  console.log("✓ Gate Item Passed: Direct database role RLS predicates compile and execute flawlessly.");
  console.log("=== ALL DEEP AUTHORITY RLS & JURISDICTION ISOLATION TESTS PASSED ===\n");
}

runAuthorityRLSNegativeTests().catch((err) => {
  console.error("Authority RLS Negative test failure:", err);
  process.exit(1);
});
