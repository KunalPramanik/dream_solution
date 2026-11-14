import assert from "assert";
import { registerAsset, issueAssetToStaff, AssetCategory, AssetCondition, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import {
  reportAssetIncident,
  approveLossIncident,
  getLossAndFaultDashboard,
  _resetLossAndFaultStore,
} from "../lib/inventory/loss-fault-service.js";
import { getStaffBalance, _resetLedgerStore } from "../lib/staff/advance-ledger.js";
import { Roles } from "../lib/auth/rbac-rls.js";

console.log("=== RUNNING LOSS & FAULT DASHBOARD REAL-TIME TESTS ===");

_resetStockStore();
_resetLossAndFaultStore();
_resetLedgerStore();

const techId = "DS-TECH-001";
const cameraSerial = "HIK-CAM-LOST-99";
const adapterSerial = "ADP-12V-LOST-88";

// 1. Register test camera (₹4,800.00 = 480000 paise) and adapter (₹750.00 = 75000 paise)
registerAsset({
  serialNumber: cameraSerial,
  category: AssetCategory.CCTV_CAMERA,
  brand: "Hikvision",
  model: "DS-2CD2043G2-I",
  purchaseCostPaise: 480000,
  dailyRentalPaise: 30000,
});

registerAsset({
  serialNumber: adapterSerial,
  category: AssetCategory.ADAPTER,
  brand: "Hikvision",
  model: "12V 2A",
  purchaseCostPaise: 75000,
  dailyRentalPaise: 6000,
});

// Issue camera to technician in Purba Bardhaman
issueAssetToStaff(cameraSerial, techId, "VEN-ELEC-PUR-01", "Purba Bardhaman");

// Initial Dashboard check: 0 lost items, 0 loss value
let dashboard = getLossAndFaultDashboard(Roles.OWNER);
assert.strictEqual(dashboard.overview.totalLostCount, 0);
assert.strictEqual(dashboard.overview.lossValuePaise, 0);
assert.strictEqual(dashboard.overview.lossValueRupees, "0.00");

// 2. Technician reports Camera as LOST on-site
const incident = reportAssetIncident({
  serialNumber: cameraSerial,
  conditionReported: AssetCondition.LOST,
  reason: "Stolen from polling station outer boundary during storm",
  gpsLocation: { lat: 23.2324, lng: 87.8615, accuracy: 8 },
  jobVenueId: "VEN-ELEC-PUR-01",
  district: "Purba Bardhaman",
  reportedByStaffId: techId,
});
assert.ok(incident.reportId.startsWith("INC-"));

// 3. Owner approves incident as LOST with 50% employee recovery
const approved = approveLossIncident(incident.reportId, {
  approvedCondition: AssetCondition.LOST,
  recoveryPlan: {
    amountPaise: 240000, // ₹2,400.00 recovery
    installments: 2,
    reason: "50% equipment loss negligence penalty",
    employeeAcknowledged: true,
  },
  reviewerId: "DS-OWNER-01",
});
assert.strictEqual(approved.conditionReported, AssetCondition.LOST);

// 4. GATE VERIFICATION: Lost camera appears immediately in count and ₹ value!
dashboard = getLossAndFaultDashboard(Roles.OWNER);

assert.strictEqual(
  dashboard.overview.totalLostCount,
  1,
  "Gate Requirement: Lost camera must appear immediately in dashboard lost count"
);
assert.strictEqual(
  dashboard.overview.camerasLostOrFaulty,
  1,
  "Gate Requirement: camerasLostOrFaulty count must reflect the lost unit"
);
assert.strictEqual(
  dashboard.overview.lossValuePaise,
  480000,
  "Gate Requirement: Total loss value in paise must immediately reflect full purchase cost (480000)"
);
assert.strictEqual(
  dashboard.overview.lossValueRupees,
  "4800.00",
  "Gate Requirement: Total loss value in ₹ must immediately reflect full purchase cost (₹4,800.00)"
);

// Verify breakdowns
assert.strictEqual(dashboard.districtBreakdown["Purba Bardhaman"], 1);
assert.strictEqual(dashboard.modelBreakdown["Hikvision DS-2CD2043G2-I"], 1);
console.log(`✓ Gate Item Passed: Lost camera appears immediately in dashboard count (1) and ₹ value (₹${dashboard.overview.lossValueRupees}).`);

// Verify employee advance ledger debited with recovery amount
const staffLedger = getStaffBalance(techId);
assert.strictEqual(
  staffLedger.balancePaise,
  240000,
  "Employee advance ledger must be debited with 240000 paise (₹2,400.00) penalty"
);
assert.strictEqual(staffLedger.balanceRupees, "2400.00");
console.log("✓ Gate Item Passed: Employee loss recovery plan registered in financial advance ledger.");

console.log("=== ALL LOSS & FAULT DASHBOARD TESTS PASSED ===\n");
