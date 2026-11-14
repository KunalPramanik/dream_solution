import assert from "assert";
import {
  generateComplianceCertificate,
  getCertificateById,
  verifyCertificate,
  generatePrintableHTML,
  _resetCertificateStore,
} from "../lib/authority/compliance-certificate.js";
import { registerVenue, _resetVenueStore } from "../lib/deployments/venue-registry.js";
import { allocateManifestItem, verifyAndInstallItem, _resetManifestStore } from "../lib/deployments/manifest-allocator.js";
import { registerAsset, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import { AssetCategory } from "../lib/inventory/asset-schema.js";

async function runCertificateTests() {
  console.log("=== RUNNING COMPLIANCE CERTIFICATE ENGINE TESTS ===");
  _resetVenueStore();
  _resetStockStore();
  _resetManifestStore();
  _resetCertificateStore();

  // 1. Setup Venue and Deployed Hardware
  const venue = registerVenue({
    name: "Burdwan Municipal Girls High School (Vault Room)",
    district: "Purba Bardhaman",
    block: "Burdwan I",
    boothNo: "SEAL-ROOM-01",
    latitude: 23.2324,
    longitude: 87.8615,
  });

  const cam1 = registerAsset({
    serialNumber: "CAM-VLT-001",
    barcode: "BC-VLT-001",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Hikvision",
    model: "DS-2CD2143G2-I",
  });
  const m1 = allocateManifestItem({ venueId: venue.venueId, assetSerial: "CAM-VLT-001" });
  verifyAndInstallItem({ manifestId: m1.manifestId, scannedCode: "BC-VLT-001", technicianStaffId: "DS-T-01" });

  console.log("✓ Test 1 Passed: Venue and commissioned hardware setup complete.");

  // 2. Generate Certificate with Neutral Wording (PRD §5.6 & REVIEW_FIXES #14)
  const certWithoutGovRef = generateComplianceCertificate({
    authorityName: "Sri K. P. Mondal, WBCS (Exe.)",
    authorityRole: "District Election Officer",
    department: "Election Department, Purba Bardhaman",
    scenario: "ELECTIONS",
    venueIds: [venue.venueId],
  });

  assert.ok(certWithoutGovRef.certificateId.startsWith("CERT-"), "Certificate ID format valid");
  assert.strictEqual(
    certWithoutGovRef.title,
    "Installation and Monitoring Certificate issued by Dream Solutions",
    "Title must strictly use neutral wording"
  );

  // Check absence of unauthorized government claims
  const jsonString = JSON.stringify(certWithoutGovRef);
  assert.ok(!jsonString.includes("[ECI CERTIFIED]"), "Strictly no '[ECI CERTIFIED]' claim");
  assert.strictEqual(certWithoutGovRef.verification.hasOfficialAuthReference, false);
  assert.strictEqual(certWithoutGovRef.authorityDetails.officialAuthRef, null);
  console.log(`✓ Test 2 Passed: Certificate ${certWithoutGovRef.certificateId} generated with neutral wording; zero false claims.`);

  // 3. Generate Certificate WITH Documented Official Authorisation Reference
  const certWithGovRef = generateComplianceCertificate({
    authorityName: "Dr. A. Roy, IAS",
    authorityRole: "District Magistrate & DEO",
    department: "District Election Cell",
    scenario: "ELECTIONS",
    venueIds: [venue.venueId],
    officialAuthRef: "WB-SEC/ELEC/2026/WO-891",
  });

  assert.strictEqual(certWithGovRef.authorityDetails.officialAuthRef, "WB-SEC/ELEC/2026/WO-891");
  assert.strictEqual(certWithGovRef.verification.hasOfficialAuthReference, true);
  console.log(`✓ Test 3 Passed: Certificate ${certWithGovRef.certificateId} correctly includes documented official auth reference.`);

  // 4. Cryptographic SHA-256 Signature Verification & Tamper Detection
  const validCheck = verifyCertificate(certWithGovRef.certificateId);
  assert.strictEqual(validCheck.valid, true, "Untampered certificate validates 100%");

  // Tamper attack simulation: Attacker modifies authorityName in memory
  certWithGovRef.authorityDetails.authorityName = "Malicious Impersonator";
  const tamperedCheck = verifyCertificate(certWithGovRef.certificateId);
  assert.strictEqual(tamperedCheck.valid, false, "Tampered certificate correctly detected and failed");
  assert.ok(tamperedCheck.reason.includes("Cryptographic hash mismatch"), "Tamper detected by signature");
  console.log("✓ Test 4 Passed: Cryptographic SHA-256 signature verification and tamper detection passed.");

  // 5. Printable HTML Output
  const html = generatePrintableHTML(certWithoutGovRef);
  assert.ok(html.includes("<!DOCTYPE html>"), "Valid HTML document structure");
  assert.ok(html.includes("M/S DREAM SOLUTIONS"), "Firm name present");
  assert.ok(html.includes("Installation and Monitoring Certificate issued by Dream Solutions"), "Neutral title present");
  assert.ok(html.includes("CAM-VLT-001"), "Commissioned camera serial present in roster");
  console.log("✓ Test 5 Passed: Printable HTML document generated successfully.");

  console.log("=== ALL COMPLIANCE CERTIFICATE ENGINE TESTS PASSED ===\n");
}

runCertificateTests().catch((err) => {
  console.error("Certificate test failure:", err);
  process.exit(1);
});
