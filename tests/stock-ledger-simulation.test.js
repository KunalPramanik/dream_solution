import assert from "assert";
import {
  registerAsset,
  issueAssetToStaff,
  returnAssetToDepot,
  updateAssetCondition,
  getStaffHoldings,
  getStockLedgerSummary,
  AssetCategory,
  AssetCondition,
  DeploymentStatus,
  _resetStockStore,
} from "../lib/inventory/stock-ledger.js";

console.log("=== RUNNING STOCK LEDGER SIMULATION & INVARIANT TESTS ===");

_resetStockStore();

// 1. Simulate Registering 50 Assets (30 Cameras, 10 Adapters, 10 Laptops)
const totalAssets = 50;
const serials = [];

for (let i = 1; i <= 30; i++) {
  const serial = `CP-CAM-${String(i).padStart(3, "0")}`;
  registerAsset({
    serialNumber: serial,
    category: AssetCategory.CCTV_CAMERA,
    brand: "CP Plus",
    model: "CP-UNC-TA41L3",
    purchaseCostPaise: 380000, // ₹3,800.00
    dailyRentalPaise: 25000,   // ₹250.00
  });
  serials.push(serial);
}

for (let i = 1; i <= 10; i++) {
  const serial = `ADP-12V-${String(i).padStart(3, "0")}`;
  registerAsset({
    serialNumber: serial,
    category: AssetCategory.ADAPTER,
    brand: "CP Plus",
    model: "12V 2A",
    purchaseCostPaise: 65000, // ₹650.00
    dailyRentalPaise: 5000,
  });
  serials.push(serial);
}

for (let i = 1; i <= 10; i++) {
  const serial = `DELL-LPT-${String(i).padStart(3, "0")}`;
  registerAsset({
    serialNumber: serial,
    category: AssetCategory.LAPTOP,
    brand: "Dell",
    model: "Latitude 3420",
    purchaseCostPaise: 4500000, // ₹45,000.00
    dailyRentalPaise: 80000,
  });
  serials.push(serial);
}

let summary = getStockLedgerSummary();
assert.strictEqual(summary.totalCount, totalAssets);
assert.strictEqual(summary.inDepot, totalAssets);
assert.strictEqual(summary.deployed, 0);
assert.strictEqual(summary.invariantSatisfied, true);

// 2. Issue 30 items to Field Technicians
const tech1 = "DS-TECH-001";
const tech2 = "DS-TECH-002";

for (let i = 0; i < 20; i++) {
  issueAssetToStaff(serials[i], tech1, "VEN-ELEC-PUR-01", "Purba Bardhaman");
}
for (let i = 20; i < 30; i++) {
  issueAssetToStaff(serials[i], tech2, "VEN-EXAM-ASN-01", "Paschim Bardhaman");
}

summary = getStockLedgerSummary();
assert.strictEqual(summary.inDepot, 20);
assert.strictEqual(summary.deployed, 30);
assert.strictEqual(summary.invariantSatisfied, true, "Gate Invariant: inDepot + deployed === totalCount");

// Check holdings
const holdings1 = getStaffHoldings(tech1);
assert.strictEqual(holdings1.count, 20);
const holdings2 = getStaffHoldings(tech2);
assert.strictEqual(holdings2.count, 10);
console.log("✓ Gate Item Passed: Per-person stock holding balance accurately tracks issued serials.");

// 3. Return 10 items to Depot
for (let i = 0; i < 10; i++) {
  returnAssetToDepot(serials[i], AssetCondition.WORKING, "DS-OWNER-01", "Election duty ended");
}

summary = getStockLedgerSummary();
assert.strictEqual(summary.inDepot, 30);
assert.strictEqual(summary.deployed, 20);
assert.strictEqual(summary.invariantSatisfied, true);

// 4. Update 2 units to FAULTY
updateAssetCondition(serials[0], AssetCondition.FAULTY, tech1, "Adapter short-circuit");
updateAssetCondition(serials[1], AssetCondition.FAULTY, tech1, "Lens blurred");

summary = getStockLedgerSummary();
assert.strictEqual(summary.conditionBreakdown.faulty, 2);
assert.strictEqual(summary.conditionBreakdown.working, 48);
assert.strictEqual(summary.invariantSatisfied, true);

console.log(`✓ Gate Item Passed: Stock count simulation matches ledger invariant across ${summary.movementCount} discrete movements.`);
console.log("=== ALL STOCK LEDGER SIMULATION TESTS PASSED ===\n");
