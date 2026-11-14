import assert from "assert";
import {
  registerVendor,
  createRepairTicket,
  updateRepairTicket,
  getAssetRepairCostHistory,
  createPurchaseOrder,
  RepairStatus,
  _resetVendorAndRepairStore,
} from "../lib/billing/repairs-vendors.js";
import {
  recordJobExpense,
  calculateJobPL,
  runPayroll,
  ExpenseCategory,
  _resetJobAndPayrollStore,
} from "../lib/billing/job-pl-payroll.js";
import { createInvoice, _resetInvoiceStore } from "../lib/billing/invoice-service.js";
import { registerAsset, getAssetBySerial, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import { AssetCategory, AssetCondition } from "../lib/inventory/asset-schema.js";
import { recordLedgerEntry, getStaffAdvanceSummary, TransactionType, _resetLedgerStore } from "../lib/staff/advance-ledger.js";
import { GET as getInvoicesApi } from "../app/api/v1/billing/invoices/route.js";
import { GET as getAgeingApi } from "../app/api/v1/billing/ageing/route.js";
import { GET as getRepairsApi, POST as postRepairsApi } from "../app/api/v1/billing/repairs/route.js";
import { GET as getPoApi, POST as postPoApi } from "../app/api/v1/billing/purchase-orders/route.js";
import { GET as getJobPlApi, POST as postJobPlApi } from "../app/api/v1/billing/job-pl/route.js";
import { GET as getPayrollApi, POST as postPayrollApi } from "../app/api/v1/billing/payroll/route.js";
import { signToken } from "../lib/auth/jwt-session.js";
import { Roles } from "../lib/auth/rbac-rls.js";
import { GateState } from "../lib/auth/gate-state-machine.js";
import { updateUser } from "../lib/auth/user-store.js";

async function runRepairsPayrollAndPlTests() {
  console.log("=== RUNNING REPAIRS, PAYROLL ADVANCE RECOVERY & JOB P&L TESTS ===");
  _resetStockStore();
  _resetVendorAndRepairStore();
  _resetJobAndPayrollStore();
  _resetInvoiceStore();
  _resetLedgerStore();

  updateUser("DS-OWNER-01", { accountState: GateState.ACTIVE });

  const ownerToken = signToken({
    sub: "DS-OWNER-01",
    role: Roles.OWNER,
    accountState: GateState.ACTIVE,
  });

  // 1. Vendor & Repair Ticket Lifecycle
  const vendor = registerVendor({
    name: "TechnoFix CCTV Lab",
    category: "CCTV_CHIP_LEVEL",
    phone: "9832777111",
    gstin: "19AABCT1122T1Z8",
  });
  assert.ok(vendor.vendorId.startsWith("VND-"));
  console.log(`✓ Test 1 Passed: Hardware repair vendor registered (${vendor.vendorId}).`);

  const camera = registerAsset({
    serialNumber: "CAM-REP-001",
    barcode: "BC-REP-001",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Hikvision",
    model: "DS-2CD2143G2-I",
    purchaseCostPaise: 450000,
  });

  // Create Repair Ticket
  const ticket = createRepairTicket({
    assetSerial: "CAM-REP-001",
    vendorId: vendor.vendorId,
    faultDescription: "Water ingress behind front lens element; blurry night IR.",
    estimatedCostPaise: 80000,
  });

  assert.ok(ticket.ticketId.startsWith("REP-"));
  assert.strictEqual(ticket.status, RepairStatus.SENT_TO_VENDOR);

  // Asset condition updated to IN_REPAIR in inventory
  const assetInRepair = getAssetBySerial("CAM-REP-001");
  assert.strictEqual(assetInRepair.condition, AssetCondition.IN_REPAIR);
  console.log(`✓ Test 2 Passed: Repair ticket ${ticket.ticketId} created; asset condition transitioned to IN_REPAIR.`);

  // Vendor repairs the device
  const repairedTicket = updateRepairTicket({
    ticketId: ticket.ticketId,
    status: RepairStatus.REPAIRED,
    actualCostPaise: 75000, // ₹750.00
    vendorInvoiceNo: "TF-2026-904",
    notes: "Front O-ring seal replaced and lens element cleaned.",
  });

  assert.strictEqual(repairedTicket.status, RepairStatus.REPAIRED);
  assert.strictEqual(repairedTicket.actualCostPaise, 75000);

  // Asset condition restored to WORKING in inventory
  const assetWorking = getAssetBySerial("CAM-REP-001");
  assert.strictEqual(assetWorking.condition, AssetCondition.WORKING);
  console.log("✓ Test 3 Passed: Repair completed; asset condition restored to WORKING in stock ledger.");

  // Asset repair cost history & repeat-failure analysis
  const costHistory = getAssetRepairCostHistory("CAM-REP-001");
  assert.strictEqual(costHistory.totalRepairsCount, 1);
  assert.strictEqual(costHistory.totalRepairSpendPaise, 75000);
  assert.strictEqual(costHistory.isLemonAsset, false);
  console.log("✓ Test 4 Passed: Asset repair cost history calculated (₹750.00 cumulative spend).");

  // 2. Purchase Orders
  const po = createPurchaseOrder({
    vendorId: vendor.vendorId,
    items: [
      { category: AssetCategory.CCTV_CAMERA, brand: "Hikvision", model: "DS-2CD1023G0E", quantity: 10, unitPricePaise: 250000 },
    ],
  });
  assert.ok(po.poId.startsWith("PO-"));
  assert.strictEqual(po.totalPoPaise, 2500000); // ₹25,000.00
  console.log(`✓ Test 5 Passed: Purchase Order ${po.poId} approved for hardware refill.`);

  // 3. Job Expense Logging & Job P&L
  const testBookingId = "BK-2611-0099";

  // Invoiced revenue for this booking: ₹50,000.00 = 5,000,000 paise
  createInvoice({
    clientName: "Mega Election Booth Project",
    bookingId: testBookingId,
    items: [{ description: "CCTV Surveillance Package", quantity: 1, unitRatePaise: 5000000, gstRatePercent: 18 }],
  });

  // Direct expenses: Fuel (₹3,000), Labour (₹5,000), Cabling (₹2,000)
  recordJobExpense({ bookingId: testBookingId, category: ExpenseCategory.FUEL_TRANSPORT, amountPaise: 300000, description: "Vehicle fuel" });
  recordJobExpense({ bookingId: testBookingId, category: ExpenseCategory.LABOUR, amountPaise: 500000, description: "Electrician daily wages" });
  recordJobExpense({ bookingId: testBookingId, category: ExpenseCategory.CABLING_CONSUMABLES, amountPaise: 200000, description: "Cat6 reels & clips" });

  const jobPL = calculateJobPL({ bookingId: testBookingId });
  assert.strictEqual(jobPL.financialSummary.totalRevenuePaise, 5900000); // 50,000 + 18% GST = ₹59,000.00
  assert.strictEqual(jobPL.financialSummary.totalCostsPaise, 1000000); // ₹10,000.00 direct expenses
  assert.strictEqual(jobPL.financialSummary.grossProfitPaise, 4900000); // ₹49,000.00 profit
  assert.ok(jobPL.financialSummary.grossMarginPercent > 80.0, "High gross margin percentage");
  console.log(`✓ Test 6 Passed: Job P&L computed: Revenue ₹${jobPL.financialSummary.totalRevenueRupees}, Direct Costs ₹${jobPL.financialSummary.totalCostsRupees}, Profit ₹${jobPL.financialSummary.grossProfitRupees} (${jobPL.financialSummary.grossMarginPercent}% margin).`);

  // 4. Payroll with Automated Advance Recovery (PRD §13.8 & REVIEW_FIXES #18)
  const staffId = "DS-T-2611-0088";

  // Step A: Staff was issued an advance of ₹4,000.00 = 400,000 paise previously
  recordLedgerEntry(staffId, {
    type: TransactionType.ADVANCE_ISSUED,
    amountPaise: 400000,
    reason: "Festival cash advance",
  });

  const initialAdvance = getStaffAdvanceSummary(staffId);
  assert.strictEqual(initialAdvance.balancePaise, 400000, "Outstanding advance is ₹4,000.00");

  // Step B: Run payroll for 10 days worked @ ₹800.00/day = ₹8,000.00 (800,000 paise gross earnings)
  // System should automatically deduct the ₹4,000.00 advance, leaving Net Payable = ₹4,000.00!
  const payroll = runPayroll({
    staffId,
    daysWorked: 10,
    dailyRatePaise: 80000,
    maxAdvanceRecoveryCapPercent: 100, // allow full offset
    notes: "Duty completed at Kalna Election booths",
  });

  assert.ok(payroll.payrollId.startsWith("PAY-"));
  assert.strictEqual(payroll.grossEarningsPaise, 800000); // ₹8,000.00 gross
  assert.strictEqual(payroll.advanceRecoveryDeductedPaise, 400000); // ₹4,000.00 recovered
  assert.strictEqual(payroll.remainingAdvancePaise, 0); // 0 advance balance remaining
  assert.strictEqual(payroll.netPayablePaise, 400000); // ₹4,000.00 net payable to technician

  // Verify staff advance ledger was updated with recovery deduction entry
  const updatedAdvance = getStaffAdvanceSummary(staffId);
  assert.strictEqual(updatedAdvance.balancePaise, 0, "Advance ledger balance must be 0 after payroll recovery");
  console.log(`✓ Test 7 Passed: Payroll run ${payroll.payrollId} automatically recovered ₹4,000.00 advance from ₹8,000.00 earnings; advance ledger balance reconciled to ₹0.00.`);

  // 5. API Layer Checks
  const authHeaders = { Authorization: `Bearer ${ownerToken}` };

  // A. Invoices API
  const invRes = await getInvoicesApi(new Request("http://localhost:3000/api/v1/billing/invoices", { headers: authHeaders }));
  const invJson = await invRes.json();
  assert.strictEqual(invRes.status, 200);
  assert.ok(invJson.count >= 1);
  console.log("✓ API Test 1: GET /api/v1/billing/invoices returned 200.");

  // B. Ageing API
  const ageRes = await getAgeingApi(new Request("http://localhost:3000/api/v1/billing/ageing", { headers: authHeaders }));
  const ageJson = await ageRes.json();
  assert.strictEqual(ageRes.status, 200);
  assert.ok(ageJson.report.buckets.current_0_30 !== undefined);
  console.log("✓ API Test 2: GET /api/v1/billing/ageing returned 200 with ageing buckets.");

  // C. Repairs API
  const repRes = await getRepairsApi(new Request("http://localhost:3000/api/v1/billing/repairs?type=vendors", { headers: authHeaders }));
  const repJson = await repRes.json();
  assert.strictEqual(repRes.status, 200);
  assert.ok(repJson.count >= 1);
  console.log("✓ API Test 3: GET /api/v1/billing/repairs returned 200.");

  // D. Job P&L API
  const plRes = await getJobPlApi(new Request(`http://localhost:3000/api/v1/billing/job-pl?bookingId=${testBookingId}`, { headers: authHeaders }));
  const plJson = await plRes.json();
  assert.strictEqual(plRes.status, 200);
  assert.strictEqual(plJson.financialSummary.grossProfitPaise, 4900000);
  console.log("✓ API Test 4: GET /api/v1/billing/job-pl returned 200 with P&L analysis.");

  // E. Payroll API
  const payRes = await getPayrollApi(new Request(`http://localhost:3000/api/v1/billing/payroll?staffId=${staffId}`, { headers: authHeaders }));
  const payJson = await payRes.json();
  assert.strictEqual(payRes.status, 200);
  assert.strictEqual(payJson.count, 1);
  console.log("✓ API Test 5: GET /api/v1/billing/payroll returned 200.");

  console.log("=== ALL REPAIRS, PAYROLL ADVANCE RECOVERY & JOB P&L TESTS PASSED ===\n");
}

await runRepairsPayrollAndPlTests();
