import assert from "assert";
import { paginateArray } from "../lib/db/repositories/base.repository.js";
import {
  getNextInvoiceSequence,
  saveInvoice,
  getInvoiceByNumber,
  listInvoices,
  _resetInvoiceRepository,
} from "../lib/db/repositories/invoice.repository.js";
import {
  registerUser,
  findUserById,
  findUserByIdentifier,
  updateUser,
  _resetUserRepository,
} from "../lib/db/repositories/user.repository.js";
import {
  getCompanyProfile,
  updateCompanyProfile,
  _resetCompanyRepository,
} from "../lib/db/repositories/company.repository.js";
import {
  registerAsset,
  getAssetBySerial,
  listAssets,
  _resetStockRepository,
} from "../lib/db/repositories/stock.repository.js";
import {
  registerAsset as registerLedgerAsset,
  _resetStockStore,
} from "../lib/inventory/stock-ledger.js";
import {
  createLossReport,
  getLossReportById,
  listLossReports,
  _resetLossRepository,
} from "../lib/db/repositories/loss.repository.js";
import {
  appendAuditEntry,
  verifyAuditIntegrity,
  listAuditEntries,
  _resetAuditRepository,
} from "../lib/db/repositories/audit.repository.js";
import {
  dispatchAlert,
  listAlerts,
  markAlertSeen,
  _resetAlertRepository,
} from "../lib/db/repositories/alert.repository.js";
import { getCompanyProfile as loadConfigProfile } from "../lib/config/company-profile.js";
import { COMPANY_GST_PROFILE, getNextInvoiceNumber, _resetSequenceCounters } from "../lib/billing/gst-engine.js";
import { generateComplianceCertificate, _resetCertificateStore } from "../lib/authority/compliance-certificate.js";
import { registerVenue, _resetVenueStore } from "../lib/deployments/venue-registry.js";
import { allocateManifestItem, verifyAndInstallItem, _resetManifestStore } from "../lib/deployments/manifest-allocator.js";
import { Roles } from "../lib/auth/rbac-rls.js";

async function runSprint1DataLayerTests() {
  console.log("=== RUNNING SPRINT 1 DATA LAYER & REPOSITORY TESTS ===");

  // 1. Base Repository Pagination (BE-05)
  const dummyItems = Array.from({ length: 45 }, (_, i) => ({
    id: `ITEM-${i + 1}`,
    name: `Device Model ${i + 1}`,
    costPaise: (i + 1) * 1000,
  }));

  const page1 = paginateArray(dummyItems, { page: 1, limit: 10 });
  assert.strictEqual(page1.items.length, 10, "Page 1 contains 10 items");
  assert.strictEqual(page1.page, 1);
  assert.strictEqual(page1.pageSize, 10);
  assert.strictEqual(page1.totalCount, 45);
  assert.strictEqual(page1.totalPages, 5);

  const clampedLimit = paginateArray(dummyItems, { page: 1, limit: 500 });
  assert.strictEqual(clampedLimit.pageSize, 100, "Limit clamped to max 100 per BE-05");

  const searchFiltered = paginateArray(dummyItems, {
    q: "Model 25",
    searchFields: ["name"],
  });
  assert.strictEqual(searchFiltered.items.length, 1);
  assert.strictEqual(searchFiltered.items[0].id, "ITEM-25");
  console.log("✓ Gate 1 Passed: BE-05 Standardized pagination, search and clamping verified.");

  // 2. Persistent Non-Gapped FY Invoice Sequencing (BE-03)
  _resetInvoiceRepository();
  _resetSequenceCounters();

  const inv1 = getNextInvoiceSequence("26-27");
  const inv2 = getNextInvoiceSequence("26-27");
  const inv3 = getNextInvoiceSequence("26-27");
  assert.strictEqual(inv1, "DS/26-27/0001");
  assert.strictEqual(inv2, "DS/26-27/0002");
  assert.strictEqual(inv3, "DS/26-27/0003");

  const invObj = {
    invoiceNumber: inv1,
    clientName: "State Election Commission, West Bengal",
    totalAmountPaise: 15000000, // ₹1,50,000.00
    status: "ISSUED",
  };
  saveInvoice(invObj);
  const fetchedInv = getInvoiceByNumber(inv1);
  assert.ok(fetchedInv);
  assert.strictEqual(fetchedInv.clientName, "State Election Commission, West Bengal");
  assert.strictEqual(fetchedInv.totalAmountPaise, 15000000);
  console.log("✓ Gate 2 Passed: BE-03 Gap-free sequential invoice generation and persistence verified.");

  // 3. User Repository & BE-04 Hash Collision Elimination
  _resetUserRepository();
  const owner = registerUser({
    id: "DS-OWNER-01",
    name: "Gopal Chakraborty",
    role: Roles.OWNER,
    email: "owner@dreamsolutions.in",
    mobile: "9832000000",
    accountState: "ACTIVE",
    salt: "owner_salt_abc",
    pinHash: "owner_hash_123",
  });
  assert.ok(owner);
  assert.strictEqual(findUserById("DS-OWNER-01").name, "Gopal Chakraborty");
  assert.strictEqual(findUserByIdentifier("owner@dreamsolutions.in").id, "DS-OWNER-01");
  assert.strictEqual(findUserByIdentifier("9832000000").id, "DS-OWNER-01");

  const tech = registerUser({
    id: "DS-TECH-001",
    name: "Subrata Mondal",
    role: Roles.TECHNICIAN,
    email: "tech.subrata@dreamsolutions.in",
    mobile: "9832000001",
    accountState: "TEMP_PIN",
    salt: "tech_salt_xyz",
    pinHash: "tech_hash_456",
  });
  assert.notStrictEqual(owner.salt, tech.salt, "BE-04: Owner and Technician salts are distinct");
  assert.notStrictEqual(owner.pinHash, tech.pinHash, "BE-04: Owner and Technician hashes are distinct");
  console.log("✓ Gate 3 Passed: BE-04 User repository and unique credentials verified.");

  // 4. Company Profile & Dynamic GST Profile (HARD-06, HARD-08)
  _resetCompanyRepository();
  const initialProfile = getCompanyProfile();
  assert.strictEqual(initialProfile.businessName, "M/S DREAM SOLUTIONS");
  assert.strictEqual(initialProfile.proprietorName, "Gopal Chakraborty");

  const configProfile = loadConfigProfile();
  assert.strictEqual(configProfile.proprietorName, "Gopal Chakraborty");
  assert.strictEqual(COMPANY_GST_PROFILE.stateCode, "19");

  // Verify compliance certificate uses dynamic company profile
  _resetVenueStore();
  _resetStockRepository();
  _resetStockStore();
  _resetManifestStore();
  _resetCertificateStore();

  const venue = registerVenue({
    name: "Kalna SDO Strong Room",
    district: "Purba Bardhaman",
    block: "Kalna",
    latitude: 23.2186,
    longitude: 88.3667,
  });
  const assetData = {
    serialNumber: "CAM-S1-001",
    barcode: "BC-S1-001",
    category: "CCTV_CAMERA",
    brand: "Hikvision",
    model: "DS-2CD2143G2-I",
    purchaseCostPaise: 450000,
  };
  const asset = registerAsset(assetData);
  registerLedgerAsset(assetData);
  const manifest = allocateManifestItem({ venueId: venue.venueId, assetSerial: asset.serialNumber });
  verifyAndInstallItem({ manifestId: manifest.manifestId, scannedCode: asset.barcode, technicianStaffId: "DS-T-01" });

  const cert = generateComplianceCertificate({
    authorityName: "Sri P. Roy, WBCS",
    authorityRole: "District Election Officer",
    department: "District Election Office",
    venueIds: [venue.venueId],
  });
  assert.strictEqual(cert.proprietor.proprietorName, "Gopal Chakraborty", "HARD-06: Proprietor dynamically set to Gopal Chakraborty");
  assert.strictEqual(cert.proprietor.firmName, "M/S DREAM SOLUTIONS", "HARD-06: Firm name dynamically set to M/S DREAM SOLUTIONS");
  console.log("✓ Gate 4 Passed: HARD-06 / HARD-08 Dynamic company profile propagation verified.");

  // 5. Stock Repository Rate Isolation (PRD §4 & REVIEW_FIXES #12)
  const ownerView = getAssetBySerial("CAM-S1-001", Roles.OWNER);
  assert.strictEqual(ownerView.purchaseCostPaise, 450000, "Owner can see purchase cost");

  const stockManagerView = getAssetBySerial("CAM-S1-001", Roles.STOCK_MANAGER);
  assert.strictEqual(stockManagerView.purchaseCostPaise, null, "Stock Manager rates redacted");
  assert.strictEqual(stockManagerView.ratesRedacted, true);
  console.log("✓ Gate 5 Passed: Stock repository Security Rate Isolation verified.");

  // 6. Loss & Damage Incident Repository
  _resetLossRepository();
  const lossReport = await createLossReport({
    reportId: "INC-TEST-001",
    serialNumber: "CAM-S1-001",
    category: "CCTV_CAMERA",
    costPaise: 450000,
    jobVenueId: venue.venueId,
    reason: "Damaged during storm",
  });
  assert.ok(lossReport);
  const fetchedLoss = await getLossReportById("INC-TEST-001");
  assert.strictEqual(fetchedLoss.serialNumber, "CAM-S1-001");
  assert.strictEqual(fetchedLoss.costPaise, 450000);
  console.log("✓ Gate 6 Passed: Loss and damage incident repository verified.");

  // 7. Cryptographic Audit Hash Chain Persistence
  _resetAuditRepository();
  const entry1 = appendAuditEntry({
    actorId: "DS-OWNER-01",
    actorRole: "owner",
    action: "SYSTEM_INITIALIZED",
    entityType: "system",
    entityId: "SYS-01",
    payload: { version: "2.0.0" },
  });
  const entry2 = appendAuditEntry({
    actorId: "DS-OWNER-01",
    actorRole: "owner",
    action: "STOCK_ASSET_REGISTERED",
    entityType: "asset",
    entityId: "CAM-S1-001",
    payload: { serialNumber: "CAM-S1-001" },
  });

  assert.strictEqual(entry1.prevHash, "0000000000000000000000000000000000000000000000000000000000000000");
  assert.strictEqual(entry2.prevHash, entry1.hash);
  const integrity = verifyAuditIntegrity();
  assert.strictEqual(integrity.valid, true, "Audit hash chain valid");
  assert.strictEqual(integrity.count, 2);
  console.log("✓ Gate 7 Passed: Cryptographic audit hash chain repository verified.");

  // 8. Alert Repository & Dismissals
  _resetAlertRepository();
  const alert = dispatchAlert({
    title: "Field Disconnect",
    message: "Camera CAM-S1-001 signal lost",
    severity: "CRITICAL",
    type: "HARDWARE_FAULT",
  });
  assert.ok(alert.id.startsWith("ALT-"));
  assert.strictEqual(alert.seen, false);
  markAlertSeen(alert.id);
  const updatedAlerts = listAlerts({}, { page: 1, limit: 10 });
  assert.strictEqual(updatedAlerts.items[0].seen, true);
  console.log("✓ Gate 8 Passed: Alert repository lifecycle and dismissals verified.");

  console.log("=== ALL SPRINT 1 DATA LAYER TESTS PASSED (8/8) ===");
}

runSprint1DataLayerTests().catch((err) => {
  console.error("Sprint 1 Data Layer Test Failed:", err);
  process.exit(1);
});
