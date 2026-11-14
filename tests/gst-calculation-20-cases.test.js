import assert from "assert";
import { calculateGSTBreakdown } from "../lib/billing/gst-engine.js";

async function run20GstTaxCases() {
  console.log("=== RUNNING 20 HAND-CALCULATED GST TAX VERIFICATION CASES ===");

  // Case 1: Intrastate 18% GST (Rental: 10 cameras @ ₹350/day x 2 days = ₹7,000.00)
  // Taxable: 700,000 paise. CGST 9% = 63,000 paise. SGST 9% = 63,000 paise. Total: 826,000 paise.
  const c1 = calculateGSTBreakdown({
    items: [{ description: "Camera Rental", quantity: 10, unitRatePaise: 70000, gstRatePercent: 18 }],
    placeOfSupply: "19", // West Bengal
  });
  assert.strictEqual(c1.isIntrastate, true);
  assert.strictEqual(c1.taxableTotalPaise, 700000);
  assert.strictEqual(c1.cgstTotalPaise, 63000);
  assert.strictEqual(c1.sgstTotalPaise, 63000);
  assert.strictEqual(c1.igstTotalPaise, 0);
  assert.strictEqual(c1.grossInvoicePaise, 826000);
  console.log("✓ Case 1 Passed: Intrastate 18% GST (CGST 9% + SGST 9%).");

  // Case 2: Interstate 18% GST (Same rental supplied to Bihar POS: 10)
  // Taxable: 700,000 paise. IGST 18% = 126,000 paise. CGST=0, SGST=0. Total: 826,000 paise.
  const c2 = calculateGSTBreakdown({
    items: [{ description: "Camera Rental", quantity: 10, unitRatePaise: 70000, gstRatePercent: 18 }],
    placeOfSupply: "10", // Bihar
  });
  assert.strictEqual(c2.isIntrastate, false);
  assert.strictEqual(c2.taxableTotalPaise, 700000);
  assert.strictEqual(c2.cgstTotalPaise, 0);
  assert.strictEqual(c2.sgstTotalPaise, 0);
  assert.strictEqual(c2.igstTotalPaise, 126000);
  assert.strictEqual(c2.grossInvoicePaise, 826000);
  console.log("✓ Case 2 Passed: Interstate 18% GST (IGST 18%).");

  // Case 3: Intrastate 18% Installation service (₹1,500.00 setup base fee)
  // Taxable: 150,000 paise. CGST 9% = 13,500 paise. SGST 9% = 13,500 paise. Total: 177,000 paise.
  const c3 = calculateGSTBreakdown({
    items: [{ description: "Setup & Commissioning", quantity: 1, unitRatePaise: 150000, gstRatePercent: 18 }],
    placeOfSupply: "West Bengal",
  });
  assert.strictEqual(c3.taxableTotalPaise, 150000);
  assert.strictEqual(c3.cgstTotalPaise, 13500);
  assert.strictEqual(c3.sgstTotalPaise, 13500);
  assert.strictEqual(c3.grossInvoicePaise, 177000);
  console.log("✓ Case 3 Passed: Intrastate 18% Installation services.");

  // Case 4: Interstate 18% Installation service (Jharkhand POS: 20)
  // Taxable: 150,000 paise. IGST 18% = 27,000 paise. Total: 177,000 paise.
  const c4 = calculateGSTBreakdown({
    items: [{ description: "Setup & Commissioning", quantity: 1, unitRatePaise: 150000, gstRatePercent: 18 }],
    placeOfSupply: "20",
  });
  assert.strictEqual(c4.igstTotalPaise, 27000);
  assert.strictEqual(c4.grossInvoicePaise, 177000);
  console.log("✓ Case 4 Passed: Interstate 18% Installation services.");

  // Case 5: Multi-line Intrastate (4 cameras @ ₹700 + 1 setup @ ₹1500 + 100m Cat6 @ ₹25)
  // Line 1: 4 x 70,000 = 280,000 paise
  // Line 2: 1 x 150,000 = 150,000 paise
  // Line 3: 100 x 2,500 = 250,000 paise
  // Total Taxable: 680,000 paise. CGST 9% = 61,200. SGST 9% = 61,200. Total: 802,400 paise.
  const c5 = calculateGSTBreakdown({
    items: [
      { description: "Cameras", quantity: 4, unitRatePaise: 70000, gstRatePercent: 18 },
      { description: "Setup Fee", quantity: 1, unitRatePaise: 150000, gstRatePercent: 18 },
      { description: "Cat6 Cable", quantity: 100, unitRatePaise: 2500, gstRatePercent: 18 },
    ],
    placeOfSupply: "19",
  });
  assert.strictEqual(c5.taxableTotalPaise, 680000);
  assert.strictEqual(c5.cgstTotalPaise, 61200);
  assert.strictEqual(c5.sgstTotalPaise, 61200);
  assert.strictEqual(c5.grossInvoicePaise, 802400);
  console.log("✓ Case 5 Passed: Multi-line invoice Intrastate.");

  // Case 6: Multi-line Interstate (Same to Odisha POS: 21)
  // Total Taxable: 680,000 paise. IGST 18% = 122,400 paise. Total: 802,400 paise.
  const c6 = calculateGSTBreakdown({
    items: [
      { description: "Cameras", quantity: 4, unitRatePaise: 70000, gstRatePercent: 18 },
      { description: "Setup Fee", quantity: 1, unitRatePaise: 150000, gstRatePercent: 18 },
      { description: "Cat6 Cable", quantity: 100, unitRatePaise: 2500, gstRatePercent: 18 },
    ],
    placeOfSupply: "21",
  });
  assert.strictEqual(c6.igstTotalPaise, 122400);
  assert.strictEqual(c6.grossInvoicePaise, 802400);
  console.log("✓ Case 6 Passed: Multi-line invoice Interstate.");

  // Case 7: Intrastate 28% Luxury/Specialized Item (e.g. PTZ Drone @ ₹20,000.00 = 2,000,000 paise)
  // CGST 14% = 280,000 paise. SGST 14% = 280,000 paise. Total: 2,560,000 paise.
  const c7 = calculateGSTBreakdown({
    items: [{ description: "360 PTZ Drone Unit", quantity: 1, unitRatePaise: 2000000, gstRatePercent: 28 }],
    placeOfSupply: "19",
  });
  assert.strictEqual(c7.cgstTotalPaise, 280000);
  assert.strictEqual(c7.sgstTotalPaise, 280000);
  assert.strictEqual(c7.grossInvoicePaise, 2560000);
  console.log("✓ Case 7 Passed: Intrastate 28% rate item.");

  // Case 8: Interstate 28% Item (Delhi POS: 07)
  // IGST 28% = 560,000 paise. Total: 2,560,000 paise.
  const c8 = calculateGSTBreakdown({
    items: [{ description: "360 PTZ Drone Unit", quantity: 1, unitRatePaise: 2000000, gstRatePercent: 28 }],
    placeOfSupply: "07",
  });
  assert.strictEqual(c8.igstTotalPaise, 560000);
  assert.strictEqual(c8.grossInvoicePaise, 2560000);
  console.log("✓ Case 8 Passed: Interstate 28% rate item.");

  // Case 9: Intrastate 12% Hardware item (Network Switch @ ₹4,500.00 = 450,000 paise)
  // CGST 6% = 27,000 paise. SGST 6% = 27,000 paise. Total: 504,000 paise.
  const c9 = calculateGSTBreakdown({
    items: [{ description: "PoE Switch", quantity: 1, unitRatePaise: 450000, gstRatePercent: 12 }],
    placeOfSupply: "19",
  });
  assert.strictEqual(c9.cgstTotalPaise, 27000);
  assert.strictEqual(c9.sgstTotalPaise, 27000);
  assert.strictEqual(c9.grossInvoicePaise, 504000);
  console.log("✓ Case 9 Passed: Intrastate 12% rate item.");

  // Case 10: Interstate 12% Hardware item (Assam POS: 18)
  // IGST 12% = 54,000 paise. Total: 504,000 paise.
  const c10 = calculateGSTBreakdown({
    items: [{ description: "PoE Switch", quantity: 1, unitRatePaise: 450000, gstRatePercent: 12 }],
    placeOfSupply: "18",
  });
  assert.strictEqual(c10.igstTotalPaise, 54000);
  assert.strictEqual(c10.grossInvoicePaise, 504000);
  console.log("✓ Case 10 Passed: Interstate 12% rate item.");

  // Case 11: Intrastate 5% Peripherals (Consumables @ ₹1,200.00 = 120,000 paise)
  // CGST 2.5% = 3,000 paise. SGST 2.5% = 3,000 paise. Total: 126,000 paise.
  const c11 = calculateGSTBreakdown({
    items: [{ description: "Clips & Connectors", quantity: 1, unitRatePaise: 120000, gstRatePercent: 5 }],
    placeOfSupply: "19",
  });
  assert.strictEqual(c11.cgstTotalPaise, 3000);
  assert.strictEqual(c11.sgstTotalPaise, 3000);
  assert.strictEqual(c11.grossInvoicePaise, 126000);
  console.log("✓ Case 11 Passed: Intrastate 5% rate item.");

  // Case 12: Interstate 5% Peripherals (Bihar POS: 10)
  // IGST 5% = 6,000 paise. Total: 126,000 paise.
  const c12 = calculateGSTBreakdown({
    items: [{ description: "Clips & Connectors", quantity: 1, unitRatePaise: 120000, gstRatePercent: 5 }],
    placeOfSupply: "10",
  });
  assert.strictEqual(c12.igstTotalPaise, 6000);
  assert.strictEqual(c12.grossInvoicePaise, 126000);
  console.log("✓ Case 12 Passed: Interstate 5% rate item.");

  // Case 13: Nil-Rated / Exempt Item (0% GST: Civic monitoring service @ ₹5,000.00 = 500,000 paise)
  // Total: 500,000 paise, Tax = 0.
  const c13 = calculateGSTBreakdown({
    items: [{ description: "Civic Observation", quantity: 1, unitRatePaise: 500000, gstRatePercent: 0 }],
    placeOfSupply: "19",
  });
  assert.strictEqual(c13.totalGstPaise, 0);
  assert.strictEqual(c13.grossInvoicePaise, 500000);
  console.log("✓ Case 13 Passed: Nil-rated (0% GST) item.");

  // Case 14: Fractional paise rounding accuracy Intrastate
  // Odd amount: 1 unit @ ₹333.33 = 33,333 paise @ 18% Intrastate.
  // CGST 9% = round(2999.97) = 3000 paise. SGST 9% = round(2999.97) = 3000 paise. Total: 39,333 paise.
  const c14 = calculateGSTBreakdown({
    items: [{ description: "Odd Unit", quantity: 1, unitRatePaise: 33333, gstRatePercent: 18 }],
    placeOfSupply: "19",
  });
  assert.strictEqual(c14.cgstTotalPaise, 3000);
  assert.strictEqual(c14.sgstTotalPaise, 3000);
  assert.strictEqual(c14.grossInvoicePaise, 39333);
  console.log("✓ Case 14 Passed: Fractional paise rounding Intrastate.");

  // Case 15: Fractional paise rounding accuracy Interstate
  // 33,333 paise @ 18% IGST. IGST 18% = round(5999.94) = 6000 paise. Total: 39,333 paise.
  const c15 = calculateGSTBreakdown({
    items: [{ description: "Odd Unit", quantity: 1, unitRatePaise: 33333, gstRatePercent: 18 }],
    placeOfSupply: "10",
  });
  assert.strictEqual(c15.igstTotalPaise, 6000);
  assert.strictEqual(c15.grossInvoicePaise, 39333);
  console.log("✓ Case 15 Passed: Fractional paise rounding Interstate.");

  // Case 16: Government Contract TDS 2% Deduction (Taxable: ₹3,00,000.00 = 30,000,000 paise > ₹2.5 lakh threshold)
  // Intrastate 18%: CGST 9% = 2,700,000. SGST 9% = 2,700,000. Gross = 35,400,000 paise.
  // TDS 2% on taxable (30,000,000 x 2%) = 600,000 paise. Net Payable: 34,800,000 paise.
  const c16 = calculateGSTBreakdown({
    items: [{ description: "Election Webcasting Contract", quantity: 1, unitRatePaise: 30000000, gstRatePercent: 18 }],
    placeOfSupply: "19",
    isGovernmentContract: true,
  });
  assert.strictEqual(c16.taxableTotalPaise, 30000000);
  assert.strictEqual(c16.grossInvoicePaise, 35400000);
  assert.strictEqual(c16.tdsDeductionPaise, 600000);
  assert.strictEqual(c16.netPayablePaise, 34800000);
  console.log("✓ Case 16 Passed: Government Contract Section 51 TDS (2%) deduction above threshold.");

  // Case 17: Government Contract below ₹2.5 lakh threshold (Taxable: ₹1,50,000.00 = 15,000,000 paise)
  // No TDS deducted (tds = 0). Net Payable = Gross = 17,700,000 paise.
  const c17 = calculateGSTBreakdown({
    items: [{ description: "Sub-division Monitoring", quantity: 1, unitRatePaise: 15000000, gstRatePercent: 18 }],
    placeOfSupply: "19",
    isGovernmentContract: true,
  });
  assert.strictEqual(c17.tdsDeductionPaise, 0);
  assert.strictEqual(c17.grossInvoicePaise, 17700000);
  assert.strictEqual(c17.netPayablePaise, 17700000);
  console.log("✓ Case 17 Passed: Government Contract below threshold (0 TDS).");

  // Case 18: Reverse Charge Mechanism (RCM = true)
  // Taxable: ₹10,000.00 = 1,000,000 paise. Supplier GST = 0. Gross = 1,000,000 paise.
  const c18 = calculateGSTBreakdown({
    items: [{ description: "Security Services (RCM)", quantity: 1, unitRatePaise: 1000000, gstRatePercent: 18 }],
    placeOfSupply: "19",
    isRcm: true,
  });
  assert.strictEqual(c18.totalGstPaise, 0);
  assert.strictEqual(c18.grossInvoicePaise, 1000000);
  assert.strictEqual(c18.isRcm, true);
  console.log("✓ Case 18 Passed: Reverse Charge Mechanism (RCM).");

  // Case 19: Advance adjustment deduction
  // Taxable: ₹10,000.00 @ 18% = ₹11,800.00 (1,180,000 paise). Advance paid: ₹5,000.00 (500,000 paise).
  // Net Payable = 680,000 paise.
  const c19 = calculateGSTBreakdown({
    items: [{ description: "Event CCTV Package", quantity: 1, unitRatePaise: 1000000, gstRatePercent: 18 }],
    placeOfSupply: "19",
    advanceAdjustmentPaise: 500000,
  });
  assert.strictEqual(c19.grossInvoicePaise, 1180000);
  assert.strictEqual(c19.advanceAdjustmentPaise, 500000);
  assert.strictEqual(c19.netPayablePaise, 680000);
  console.log("✓ Case 19 Passed: Advance adjustment offset.");

  // Case 20: Complex multi-rate invoice (18%, 12%, and 5% items combined)
  // Line 1 (18%): 1 x 500,000 = 500,000 paise -> CGST 45,000, SGST 45,000
  // Line 2 (12%): 1 x 300,000 = 300,000 paise -> CGST 18,000, SGST 18,000
  // Line 3 (5%):  1 x 200,000 = 200,000 paise -> CGST 5,000,  SGST 5,000
  // Total Taxable = 1,000,000 paise. Total CGST = 68,000 paise. Total SGST = 68,000 paise. Total GST = 136,000 paise. Gross = 1,136,000 paise.
  const c20 = calculateGSTBreakdown({
    items: [
      { description: "CCTV Rental", quantity: 1, unitRatePaise: 500000, gstRatePercent: 18 },
      { description: "Networking Hub", quantity: 1, unitRatePaise: 300000, gstRatePercent: 12 },
      { description: "Connectors", quantity: 1, unitRatePaise: 200000, gstRatePercent: 5 },
    ],
    placeOfSupply: "19",
  });
  assert.strictEqual(c20.taxableTotalPaise, 1000000);
  assert.strictEqual(c20.cgstTotalPaise, 68000);
  assert.strictEqual(c20.sgstTotalPaise, 68000);
  assert.strictEqual(c20.totalGstPaise, 136000);
  assert.strictEqual(c20.grossInvoicePaise, 1136000);
  console.log("✓ Case 20 Passed: Multi-rate mixed invoice (18%, 12%, 5%).");

  console.log("=== ALL 20 HAND-CALCULATED GST CASES VERIFIED WITH 100% PAISA ACCURACY ===\n");
}

run20GstTaxCases().catch((err) => {
  console.error("20 GST Tax Cases failed:", err);
  process.exit(1);
});
