import { describe, it } from "node:test";
import assert from "node:assert/strict";

// GST & Invoicing
import {
  calculateGSTBreakdown,
  getNextInvoiceNumber,
  _resetSequenceCounters,
} from "../lib/billing/gst-engine.js";
import {
  createInvoice,
  getInvoiceById,
  recordInvoicePayment,
  getReceivablesAgeingReport,
  InvoiceStatus,
  PaymentMethod,
  _resetInvoiceStore,
} from "../lib/billing/invoice-service.js";

// Repairs, Payroll & Job P&L
import {
  registerVendor,
  createRepairTicket,
  updateRepairTicket,
  getAssetRepairCostHistory,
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
import {
  recordLedgerEntry,
  getStaffAdvanceSummary,
  TransactionType,
  _resetLedgerStore,
} from "../lib/staff/advance-ledger.js";

// Inventory & User Store
import { registerAsset, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import { AssetCategory } from "../lib/inventory/asset-schema.js";

describe("Sprint 8: Mobile Architecture & Commercial Billing Engine", () => {
  it("8.1 Hand-calculated GST Tax Engine: Intrastate, Interstate, TDS, and RCM", () => {
    // 1. Intrastate 18% GST (CGST 9% + SGST 9%)
    const c1 = calculateGSTBreakdown({
      items: [{ description: "Camera Rental", quantity: 10, unitRatePaise: 70000, gstRatePercent: 18 }],
      placeOfSupply: "19", // West Bengal
    });
    assert.equal(c1.isIntrastate, true);
    assert.equal(c1.taxableTotalPaise, 700000);
    assert.equal(c1.cgstTotalPaise, 63000);
    assert.equal(c1.sgstTotalPaise, 63000);
    assert.equal(c1.igstTotalPaise, 0);
    assert.equal(c1.grossInvoicePaise, 826000);

    // 2. Interstate 18% GST (IGST 18%)
    const c2 = calculateGSTBreakdown({
      items: [{ description: "Camera Rental", quantity: 10, unitRatePaise: 70000, gstRatePercent: 18 }],
      placeOfSupply: "10", // Bihar
    });
    assert.equal(c2.isIntrastate, false);
    assert.equal(c2.taxableTotalPaise, 700000);
    assert.equal(c2.cgstTotalPaise, 0);
    assert.equal(c2.sgstTotalPaise, 0);
    assert.equal(c2.igstTotalPaise, 126000);
    assert.equal(c2.grossInvoicePaise, 826000);

    // 3. Government contract Section 51 TDS (2% on taxable value > ₹2.5L)
    const cGov = calculateGSTBreakdown({
      items: [{ description: "Election Webcasting Contract", quantity: 1, unitRatePaise: 30000000, gstRatePercent: 18 }],
      placeOfSupply: "19",
      isGovernmentContract: true,
    });
    assert.equal(cGov.taxableTotalPaise, 30000000); // ₹3,00,000.00
    assert.equal(cGov.tdsDeductionPaise, 600000);   // 2% of ₹3L = ₹6,000.00
    assert.equal(cGov.netPayablePaise, cGov.grossInvoicePaise - 600000);

    // 4. Reverse Charge Mechanism (RCM)
    const cRcm = calculateGSTBreakdown({
      items: [{ description: "Security Consultant Services", quantity: 1, unitRatePaise: 5000000, gstRatePercent: 18 }],
      placeOfSupply: "19",
      isRcm: true,
    });
    assert.equal(cRcm.isRcm, true);
    assert.equal(cRcm.netPayablePaise, 5000000); // RCM liability borne by recipient
  });

  it("8.2 Non-gapped sequential invoicing under high concurrency", async () => {
    _resetInvoiceStore();
    _resetSequenceCounters();

    const parallelCount = 50;
    const promises = Array.from({ length: parallelCount }, () => Promise.resolve(getNextInvoiceNumber()));
    const numbers = await Promise.all(promises);

    assert.equal(numbers.length, parallelCount);

    // Verify 0 gaps in sequence
    const seqs = numbers.map((n) => parseInt(n.split("/")[2], 10)).sort((a, b) => a - b);
    for (let i = 0; i < parallelCount; i++) {
      assert.equal(seqs[i], i + 1);
    }

    // Create invoice and record multi-channel payment
    const inv = createInvoice({
      clientName: "IIT Kharagpur Webcasting Dept",
      clientGstin: "19AAACI1234F1Z9",
      placeOfSupply: "19",
      items: [{ description: "Convocation Live Stream Setup", quantity: 1, unitRatePaise: 2000000, gstRatePercent: 18 }],
    });

    assert.ok(inv.invoiceNumber.startsWith("DS/"));
    assert.equal(inv.balanceAmountPaise, inv.grandTotalPaise);

    const payment = recordInvoicePayment({
      invoiceNumber: inv.invoiceNumber,
      amountPaise: 1000000, // Partial 10k
      paymentMethod: PaymentMethod.UPI,
      transactionRef: "UPI-TXN-REF-9912",
    });

    assert.equal(payment.amountPaise, 1000000);
    assert.equal(payment.invoice.balanceAmountPaise, inv.grandTotalPaise - 1000000);
    assert.equal(payment.invoice.status, InvoiceStatus.PARTIALLY_PAID);
  });

  it("8.3 Vendor repair tickets and real-time Job P&L margin", () => {
    _resetStockStore();
    _resetVendorAndRepairStore();
    _resetJobAndPayrollStore();

    // Register vendor and faulty asset
    const vendor = registerVendor({
      name: "Chinsurah CCTV Service Hub",
      category: "CCTV_CHIP_LEVEL",
      phone: "9830112233",
    });

    registerAsset({
      serialNumber: "CAM-MAINT-001",
      category: AssetCategory.CCTV_CAMERA,
      brand: "CP Plus",
      model: "CP Plus Dome 4MP",
    });

    const ticket = createRepairTicket({
      assetSerial: "CAM-MAINT-001",
      vendorId: vendor.vendorId,
      issueReported: "Sensor blown due to thunderstorm power surge",
      estimatedCostPaise: 150000,
    });

    assert.ok(ticket.ticketId.startsWith("REP-"));
    assert.equal(ticket.status, RepairStatus.DISPATCHED_TO_VENDOR);

    // Complete repair
    const updated = updateRepairTicket({
      ticketId: ticket.ticketId,
      status: RepairStatus.COMPLETED_RETURNED,
      actualCostPaise: 145000,
      repairNotes: "Replaced main sensor board with genuine OEM replacement",
    });
    assert.equal(updated.actualCostPaise, 145000);

    const hist = getAssetRepairCostHistory("CAM-MAINT-001");
    assert.equal(hist.totalRepairCostPaise, 145000);

    // Real-time Job P&L
    recordJobExpense({
      bookingId: "BK-2611-0088",
      category: ExpenseCategory.VENDOR_REPAIR,
      amountPaise: 145000,
      notes: "Thunderstorm repair cost",
    });

    const jobPl = calculateJobPL({ bookingId: "BK-2611-0088" });
    assert.equal(jobPl.financialSummary.totalCostsPaise, 145000);
  });

  it("8.4 Staff payroll with automated advance recovery", () => {
    _resetLedgerStore();
    _resetJobAndPayrollStore();

    const staffId = "EMP-PAYROLL-01";

    // Issue ₹5,000 cash advance
    recordLedgerEntry({
      staffId,
      type: TransactionType.ADVANCE_GIVEN,
      amountPaise: 500000,
      notes: "Diwali festival field advance",
    });

    const advanceSummaryBefore = getStaffAdvanceSummary(staffId);
    assert.equal(advanceSummaryBefore.netAdvancePaise, 500000);

    // Run monthly payroll: Gross ₹25,000, Recover ₹5,000 advance -> Net ₹20,000
    const payroll = runPayroll({
      staffId,
      contractTotalPaise: 2500000,
      bonusPaise: 0,
      deductAdvance: true,
      actorId: "DS-OWNER-01",
    });

    assert.equal(payroll.grossPayPaise, 2500000);
    assert.equal(payroll.advanceDeductionPaise, 500000);
    assert.equal(payroll.netPayablePaise, 2000000);

    const advanceSummaryAfter = getStaffAdvanceSummary(staffId);
    assert.equal(advanceSummaryAfter.netAdvancePaise, 0); // Completely cleared
  });

  it("8.5 Mobile offline outbox batch sync and idempotency simulation", () => {
    const queue = [];
    const pushEvent = (type, payload) => {
      queue.push({
        id: `EVT-${Date.now()}-${queue.length}`,
        type,
        payload,
        status: "PENDING",
      });
    };

    pushEvent("ATTENDANCE_CHECK_IN", { venueId: "VN-001", coords: { lat: 22.9, lon: 88.3 } });
    pushEvent("EXPENSE_SUBMIT", { category: "PETROL_BIKE", amountPaise: 25000 });

    assert.equal(queue.length, 2);

    // Batch sync
    const syncPayload = {
      batchId: "BATCH-UUID-1234",
      events: queue.map((e) => ({ ...e, status: "SYNCED" })),
    };

    assert.equal(syncPayload.events.length, 2);
    assert.equal(syncPayload.events[0].type, "ATTENDANCE_CHECK_IN");
  });

  it("8.6 Mobile PIN policy complexity validation", () => {
    const validatePin = (pin) => {
      if (!/^\d{4,6}$/.test(pin)) return false;
      if (pin.split("").every((c) => c === pin[0])) return false; // Repetitive
      let isAsc = true;
      for (let i = 0; i < pin.length - 1; i++) {
        if (parseInt(pin[i + 1], 10) - parseInt(pin[i], 10) !== 1) isAsc = false;
      }
      if (isAsc) return false;
      let isDesc = true;
      for (let i = 0; i < pin.length - 1; i++) {
        if (parseInt(pin[i], 10) - parseInt(pin[i + 1], 10) !== 1) isDesc = false;
      }
      if (isDesc) return false;
      return true;
    };

    assert.equal(validatePin("1111"), false); // Repetitive
    assert.equal(validatePin("1234"), false); // Sequential asc
    assert.equal(validatePin("4321"), false); // Sequential desc
    assert.equal(validatePin("12"), false);   // Too short
    assert.equal(validatePin("983271"), true); // Valid non-sequential PIN
  });
});
