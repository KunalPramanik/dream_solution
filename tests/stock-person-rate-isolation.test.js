import assert from "assert";
import { registerAsset, getAllAssets, getAssetBySerial, AssetCategory, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import { getLossAndFaultDashboard, reportAssetIncident, approveLossIncident, _resetLossAndFaultStore } from "../lib/inventory/loss-fault-service.js";
import { Roles } from "../lib/auth/rbac-rls.js";

console.log("=== RUNNING STOCK PERSON RATE ISOLATION TESTS ===");

_resetStockStore();
_resetLossAndFaultStore();

// 1. Register asset with commercial purchase cost and rental rate
const serial = "SEC-CAM-900";
registerAsset({
  serialNumber: serial,
  category: AssetCategory.CCTV_CAMERA,
  brand: "CP Plus",
  model: "CP-UNC-CS41L",
  purchaseCostPaise: 420000, // ₹4,200.00
  dailyRentalPaise: 35000,   // ₹350.00
});

// 2. Query Asset as Stock Authorised Person (STOCK_MANAGER)
const stockPersonAsset = getAssetBySerial(serial, Roles.STOCK_MANAGER);

assert.strictEqual(
  stockPersonAsset.purchaseCostPaise,
  undefined,
  "Gate Requirement: Stock Person must NOT see purchaseCostPaise"
);
assert.strictEqual(
  stockPersonAsset.dailyRentalPaise,
  undefined,
  "Gate Requirement: Stock Person must NOT see dailyRentalPaise"
);
assert.strictEqual(
  stockPersonAsset.ratesRedacted,
  true,
  "Gate Requirement: ratesRedacted must be true for Stock Person"
);
console.log("✓ Gate Item Passed: Asset rates strictly redacted from Stock Authorised Person.");

// 3. Query All Assets list as Stock Authorised Person
const allStockAssets = getAllAssets(Roles.STOCK_MANAGER);
assert.ok(allStockAssets.length > 0);
for (const item of allStockAssets) {
  assert.strictEqual(item.purchaseCostPaise, undefined);
  assert.strictEqual(item.dailyRentalPaise, undefined);
  assert.strictEqual(item.ratesRedacted, true);
}
console.log("✓ Gate Item Passed: Bulk asset queries enforce rate redaction for stock managers.");

// 4. Query Loss & Fault Dashboard as Stock Person
const incident = reportAssetIncident({
  serialNumber: serial,
  reason: "Burnt motherboard from lightning surge",
});
approveLossIncident(incident.reportId, { approvedCondition: "LOST" });

const stockPersonDashboard = getLossAndFaultDashboard(Roles.STOCK_MANAGER);
assert.strictEqual(
  stockPersonDashboard.overview.lossValuePaise,
  null,
  "Gate Requirement: Stock Person cannot view loss value in paise"
);
assert.strictEqual(
  stockPersonDashboard.overview.lossValueRupees,
  null,
  "Gate Requirement: Stock Person cannot view loss value in rupees"
);
assert.strictEqual(stockPersonDashboard.overview.ratesRedacted, true);
// But counts are still visible for warehouse logistics!
assert.strictEqual(stockPersonDashboard.overview.totalLostCount, 1);
console.log("✓ Gate Item Passed: Loss and Fault dashboard redacts monetary ₹ values for Stock Person while maintaining unit counts.");

// 5. Query as Owner: Rates and Values Must Be Fully Visible
const ownerAsset = getAssetBySerial(serial, Roles.OWNER);
assert.strictEqual(ownerAsset.purchaseCostPaise, 420000);
assert.strictEqual(ownerAsset.purchaseCostRupees, "4200.00");
assert.strictEqual(ownerAsset.ratesRedacted, false);

const ownerDashboard = getLossAndFaultDashboard(Roles.OWNER);
assert.strictEqual(ownerDashboard.overview.lossValuePaise, 420000);
assert.strictEqual(ownerDashboard.overview.lossValueRupees, "4200.00");
assert.strictEqual(ownerDashboard.overview.ratesRedacted, false);
console.log("✓ Owner / Technical Admin role verified with full financial access.");

console.log("=== ALL STOCK PERSON RATE ISOLATION TESTS PASSED ===\n");
