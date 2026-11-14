import assert from "assert";
import {
  allocateManifestItem,
  verifyAndInstallItem,
  transitionManifestStatus,
  getVenueManifestSummary,
  ManifestStatus,
  _resetManifestStore,
} from "../lib/deployments/manifest-allocator.js";
import { registerVenue, _resetVenueStore } from "../lib/deployments/venue-registry.js";
import { registerAsset, _resetInventoryStore } from "../lib/inventory/stock-ledger.js";
import { AssetCategory, AssetCondition } from "../lib/inventory/asset-schema.js";

async function runManifestTests() {
  console.log("=== RUNNING MANIFEST LIFECYCLE & SCANNER TESTS ===");
  _resetVenueStore();
  _resetInventoryStore();
  _resetManifestStore();

  // 1. Setup venue & inventory assets
  const venue = registerVenue({
    name: "Krishnanagar Collegiate School (Exam Hall A)",
    district: "Nadia",
    latitude: 23.4013,
    longitude: 88.4988,
  });

  // Working camera
  const cameraAsset = registerAsset({
    serialNumber: "CAM-ND-2026-001",
    barcode: "BC-CAM-001",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Hikvision",
    model: "DS-2CD2143G2-I",
  });

  // Passing laptop
  const passLaptop = registerAsset({
    serialNumber: "LAP-WB-PASS-01",
    barcode: "BC-LAP-PASS-01",
    category: AssetCategory.LAPTOP,
    brand: "Dell",
    model: "Latitude 5420",
    specs: {
      cpu: "Intel Core i5-1145G7",
      ramGb: 16,
      storageGb: 512,
      storageType: "SSD",
      hasLanPort: true,
      os: "Windows 11 Pro",
      installedSoftware: ["VMS Client", "Browser", "AnyDesk"],
    },
  });

  // Failing laptop (i3, 8GB RAM, no LAN port)
  const failLaptop = registerAsset({
    serialNumber: "LAP-WB-FAIL-01",
    barcode: "BC-LAP-FAIL-01",
    category: AssetCategory.LAPTOP,
    brand: "HP",
    model: "15s",
    specs: {
      cpu: "Intel Core i3-1115G4",
      ramGb: 8,
      storageGb: 128,
      storageType: "HDD",
      hasLanPort: false,
    },
  });

  console.log("✓ Test 1 Passed: Test fixtures (venue & assets) created.");

  // 2. Config Template Pre-Check Integration
  // Attempting to allocate failing laptop must be blocked
  assert.throws(
    () => {
      allocateManifestItem({
        venueId: venue.venueId,
        assetSerial: "LAP-WB-FAIL-01",
        templateKey: "WEBCASTING_LAPTOP",
      });
    },
    /Configuration template pre-check FAILED/,
    "Under-spec laptop blocked from allocation"
  );
  console.log("✓ Test 2 Passed: Under-spec laptop blocked from manifest allocation via template evaluator.");

  // Allocating compliant laptop succeeds
  const laptopManifest = allocateManifestItem({
    venueId: venue.venueId,
    assetSerial: "LAP-WB-PASS-01",
    templateKey: "WEBCASTING_LAPTOP",
  });
  assert.ok(laptopManifest.manifestId.startsWith("MF-"), "Manifest ID format valid");
  assert.strictEqual(laptopManifest.status, ManifestStatus.ALLOCATED, "Status is ALLOCATED");
  console.log(`✓ Test 3 Passed: Compliant laptop allocated (${laptopManifest.manifestId}).`);

  // 3. Camera Allocation and Lifecycle
  const cameraManifest = allocateManifestItem({
    venueId: venue.venueId,
    assetSerial: "CAM-ND-2026-001",
  });
  assert.strictEqual(cameraManifest.status, ManifestStatus.ALLOCATED);

  // Transition to IN_TRANSIT
  transitionManifestStatus({
    manifestId: cameraManifest.manifestId,
    nextStatus: ManifestStatus.IN_TRANSIT,
    actorId: "DS-TECH-01",
  });
  assert.strictEqual(cameraManifest.status, ManifestStatus.IN_TRANSIT, "Transitioned to IN_TRANSIT");

  // Illegal transition check: Cannot jump from IN_TRANSIT to ALLOCATED
  assert.throws(
    () => {
      transitionManifestStatus({
        manifestId: cameraManifest.manifestId,
        nextStatus: ManifestStatus.ALLOCATED,
      });
    },
    /Illegal status transition/,
    "Illegal status reversal blocked"
  );
  console.log("✓ Test 4 Passed: Strict status progression and illegal state transitions enforced.");

  // 4. Barcode Scanner Verification on Site
  // Wrong barcode scanned -> Fails
  assert.throws(
    () => {
      verifyAndInstallItem({
        manifestId: cameraManifest.manifestId,
        scannedCode: "WRONG-BARCODE-999",
        technicianStaffId: "DS-TECH-01",
      });
    },
    /does not match allocated asset barcode/,
    "Mismatched barcode scan rejected"
  );

  // Correct barcode scanned -> Succeeds and marks INSTALLED_VERIFIED
  const installedCamera = verifyAndInstallItem({
    manifestId: cameraManifest.manifestId,
    scannedCode: "BC-CAM-001",
    technicianStaffId: "DS-TECH-01",
    technicianNotes: "Mounted on South wall facing ballot box with unobstructed line of sight.",
  });

  assert.strictEqual(installedCamera.status, ManifestStatus.INSTALLED_VERIFIED, "Camera installed & verified");
  assert.ok(installedCamera.installedAt !== null, "Installation timestamp recorded");
  console.log(`✓ Test 5 Passed: Barcode scanner verification succeeded for ${installedCamera.assetSerial}.`);

  // 5. Venue Manifest Summary Tally
  const summary = getVenueManifestSummary(venue.venueId);
  assert.strictEqual(summary.summary.totalAllocated, 2, "2 items allocated");
  assert.strictEqual(summary.summary.installedVerified, 1, "1 camera verified on site");
  assert.strictEqual(summary.summary.inTransit, 0);
  console.log(`✓ Test 6 Passed: Venue manifest summary accurately tracks deployment counts (${summary.summary.installedVerified}/${summary.summary.totalAllocated} installed).`);

  console.log("=== ALL MANIFEST LIFECYCLE & SCANNER TESTS PASSED ===\n");
}

runManifestTests().catch((err) => {
  console.error("Manifest test failure:", err);
  process.exit(1);
});
