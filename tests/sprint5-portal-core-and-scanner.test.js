import test from "node:test";
import assert from "node:assert";
import { getCommandHubKPIs, getStreamTelemetry } from "../lib/command/command-service.js";
import {
  registerAsset,
  issueAssetToStaff,
  returnAssetToDepot,
  getAllAssets,
  getStockLedgerSummary,
  AssetCondition,
} from "../lib/inventory/stock-ledger.js";
import {
  registerVenue,
  getVenueById,
  listVenues,
} from "../lib/deployments/venue-registry.js";
import {
  allocateManifestItem,
  verifyAndInstallItem,
  listManifestItems,
} from "../lib/deployments/manifest-allocator.js";
import {
  evaluateConfigTemplate,
} from "../lib/inventory/config-templates.js";
import {
  reportAssetIncident,
  approveLossIncident,
  getIncidentReports,
} from "../lib/inventory/loss-fault-service.js";
import { Roles } from "../lib/auth/rbac-rls.js";

test("Sprint 5: Executive Command Hub KPI & Telemetry Aggregates (SPEC-01)", () => {
  const kpiData = getCommandHubKPIs();
  assert.ok(kpiData && kpiData.kpis, "Command Hub KPIs object returned");
  assert.strictEqual(typeof kpiData.kpis.stockInWarehouse, "number", "Stock in warehouse is numeric");
  assert.strictEqual(typeof kpiData.kpis.unitsDeployed, "number", "Units deployed is numeric");
  assert.strictEqual(typeof kpiData.kpis.revenueReceivedPaise, "number", "Revenue is tracked in integer paise");
  assert.strictEqual(typeof kpiData.kpis.balanceDuePaise, "number", "Balance due is tracked in integer paise");

  const telemetry = getStreamTelemetry();
  assert.ok(Array.isArray(telemetry.telemetry24h), "Telemetry hourly data is an array");
  assert.strictEqual(telemetry.telemetry24h.length, 24, "24 hourly telemetry buckets generated");
  assert.ok(telemetry.districtDistribution, "District distribution object returned");
});

test("Sprint 5: Inventory Stock Ledger & Security Rate Isolation (Module 4)", () => {
  const testSerial = `CAM-TEST-${Date.now()}`;
  const asset = registerAsset({
    serialNumber: testSerial,
    category: "Camera",
    brand: "CP Plus",
    model: "CP-UNC-TA41ZL-VMD",
    purchaseCostPaise: 240000,
    dailyRentalPaise: 35000,
    actorId: "DS-OWNER-01",
  });

  assert.strictEqual(asset.serialNumber, testSerial, "Asset registered with matching serial");
  assert.strictEqual(asset.deploymentStatus, "IN_DEPOT", "Initial status is IN_DEPOT");

  // Security Rate Isolation check: stock_manager must NOT see purchaseCostPaise
  const stockManagerAssets = getAllAssets(Roles.STOCK_MANAGER);
  const foundStockManagerAsset = stockManagerAssets.find((a) => a.serialNumber === testSerial);
  assert.ok(foundStockManagerAsset, "Asset visible to stock_manager");
  assert.strictEqual(
    foundStockManagerAsset.purchaseCostPaise,
    undefined,
    "purchaseCostPaise is strictly redacted for STOCK_MANAGER role"
  );

  // Issue asset to technician
  const issued = issueAssetToStaff(testSerial, "DS-TECH-01", "VEN-TEST-01", "Purba Bardhaman", "DS-OWNER-01");
  assert.ok(issued.deploymentStatus === "ALLOCATED" || issued.deploymentStatus === "DEPLOYED", "Asset allocated for field checkout");
  assert.strictEqual(issued.holderStaffId, "DS-TECH-01", "Staff ID assigned as holder");

  // Return asset to depot
  const returned = returnAssetToDepot(testSerial, AssetCondition.WORKING, "DS-OWNER-01", "Returned from exam duty");
  assert.strictEqual(returned.deploymentStatus, "RETURNED_TO_DEPOT", "Asset status returned to RETURNED_TO_DEPOT");
});

test("Sprint 5: Venue Registry & Manifest Checkout Reconciliation (Modules 3 & 4.x)", () => {
  const venueId = `VEN-S5-${Date.now()}`;
  const venue = registerVenue({
    venueId,
    name: "Katwa Secondary Examination Center",
    district: "Purba Bardhaman",
    scenario: "EXAM",
    latitude: 23.6412,
    longitude: 88.1345,
    geofenceRadiusMeters: 300,
    actorId: "DS-OWNER-01",
  });

  assert.strictEqual(venue.venueId, venueId, "Venue registered with matching ID");
  assert.strictEqual(venue.geofenceRadiusMeters, 300, "Geofence radius set");

  // Register asset first so it exists in inventory
  const testCamSerial = `CAM-KTW-${Date.now()}`;
  registerAsset({
    serialNumber: testCamSerial,
    category: "Camera",
    brand: "CP Plus",
    model: "CP-UNC-TA41ZL",
    actorId: "DS-OWNER-01",
  });

  // Allocate manifest item
  const manifestItem = allocateManifestItem({
    venueId,
    assetSerial: testCamSerial,
    technicianStaffId: "DS-T101",
    actorId: "DS-OWNER-01",
  });
  assert.strictEqual(manifestItem.venueId, venueId, "Manifest item allocated to venue");
  assert.strictEqual(manifestItem.status, "ALLOCATED", "Status is ALLOCATED");

  // On-site verification via scanned tag
  const verified = verifyAndInstallItem({
    manifestId: manifestItem.manifestId,
    scannedCode: testCamSerial,
    technicianStaffId: "DS-T101",
    technicianNotes: "Aimed at examination hall entry gate",
  });
  assert.strictEqual(verified.status, "INSTALLED_VERIFIED", "Manifest item verified as INSTALLED_VERIFIED");
});

test("Sprint 5: Laptop Workstation Configuration Evaluator (PRD §4.3)", () => {
  // 1. Passing spec: i5, 16GB, 512GB NVMe, 64-bit OS
  const passingConfig = {
    cpu: "Intel Core i5-1135G7",
    ramGb: 16,
    storageGb: 512,
    storageType: "SSD",
    hasLanPort: true,
    batteryHealthPercent: 85,
    installedSoftware: ["VMS Client", "Browser", "AnyDesk"],
  };
  const passEval = evaluateConfigTemplate(passingConfig, "WEBCASTING_LAPTOP");
  assert.strictEqual(passEval.passed, true, "Valid 16GB SSD workstation passes evaluation");
  assert.strictEqual(passEval.result, "PASS", "Result string is PASS");
  assert.strictEqual(passEval.failedReasons.length, 0, "Zero shortfalls for passing hardware");

  // 2. Failing spec: 4GB RAM shortfall
  const failingConfig = {
    cpu: "Intel Core i3-7100",
    ramGb: 4,
    storageGb: 128,
    storageType: "HDD",
    hasLanPort: false,
    batteryHealthPercent: 50,
  };
  const failEval = evaluateConfigTemplate(failingConfig, "WEBCASTING_LAPTOP");
  assert.strictEqual(failEval.passed, false, "Underpowered hardware fails evaluation");
  assert.strictEqual(failEval.result, "FAIL", "Result string is FAIL");
  assert.ok(failEval.failedReasons.length > 0, "Diagnostic reports shortfalls");
});

test("Sprint 5: Loss and Fault Incident Logging & Recovery (PRD §4.6)", () => {
  const serial = `CAM-FAULT-${Date.now()}`;
  // 1. Register asset first in depot
  registerAsset({
    serialNumber: serial,
    category: "Camera",
    brand: "CP Plus",
    model: "CP-PLUS-V2",
    purchaseCostPaise: 240000,
    actorId: "DS-OWNER-01",
  });

  // 2. Log incident
  const incident = reportAssetIncident({
    serialNumber: serial,
    conditionReported: "FAULTY",
    reason: "Water ingress from heavy storm in pandal",
    district: "Paschim Bardhaman",
    reportedByStaffId: "DS-TECH-02",
  });

  assert.ok(incident && incident.reportId, "Incident report created with reportId");
  assert.strictEqual(incident.conditionReported, "FAULTY", "Condition recorded as FAULTY");

  // Owner review and approval
  const approved = approveLossIncident(incident.reportId, {
    approvedCondition: "REPAIR",
    recoveryPlan: "Send to service center under warranty",
    reviewerId: "DS-OWNER-01",
  });

  assert.strictEqual(approved.status, "APPROVED", "Incident status set to APPROVED");
  assert.strictEqual(approved.conditionReported, "REPAIR", "Condition updated to REPAIR");
});
