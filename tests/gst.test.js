import test from "node:test";
import assert from "node:assert/strict";
import "./test-env.js";
import {
  calculateGSTBreakdown,
  getFinancialYearString,
  getNextInvoiceNumber,
  getNextCreditNoteNumber,
  resolveStateCode,
  _resetSequenceCounters,
  HSN_SAC_CODES,
} from "../lib/billing/gst-engine.js";

test("GST: intrastate West Bengal supply splits into equal CGST and SGST", () => {
  const result = calculateGSTBreakdown({
    placeOfSupply: "19",
    items: [{ description: "CCTV rental", quantity: 2, unitRatePaise: 10000, gstRatePercent: 18 }],
  });
  assert.equal(result.isIntrastate, true);
  assert.equal(result.taxableTotalPaise, 20000);
  assert.equal(result.cgstTotalPaise, 1800);
  assert.equal(result.sgstTotalPaise, 1800);
  assert.equal(result.igstTotalPaise, 0);
  assert.equal(result.totalGstPaise, 3600);
  assert.equal(result.grossInvoicePaise, 23600);
  assert.equal(result.items[0].totalPaise, 23600);
});

test("GST: interstate supply charges full IGST", () => {
  const result = calculateGSTBreakdown({
    placeOfSupply: "Maharashtra",
    items: [{ description: "NVR installation", quantity: 1, unitRatePaise: 50000, gstRatePercent: 18 }],
  });
  assert.equal(result.placeOfSupplyCode, "27");
  assert.equal(result.isIntrastate, false);
  assert.equal(result.cgstTotalPaise, 0);
  assert.equal(result.sgstTotalPaise, 0);
  assert.equal(result.igstTotalPaise, 9000);
  assert.equal(result.grossInvoicePaise, 59000);
});

test("GST: reverse charge mechanism produces zero tax", () => {
  const result = calculateGSTBreakdown({
    placeOfSupply: "19",
    isRcm: true,
    items: [{ quantity: 1, unitRatePaise: 12345, gstRatePercent: 18 }],
  });
  assert.equal(result.isRcm, true);
  assert.equal(result.totalGstPaise, 0);
  assert.equal(result.grossInvoicePaise, 12345);
  assert.equal(result.items[0].cgstPaise, 0);
  assert.equal(result.items[0].igstPaise, 0);
});

test("GST: government contract applies 2% TDS only above threshold and handles advance", () => {
  const below = calculateGSTBreakdown({
    isGovernmentContract: true,
    items: [{ quantity: 1, unitRatePaise: 24999999, gstRatePercent: 0 }],
  });
  assert.equal(below.tdsDeductionPaise, 0);

  const above = calculateGSTBreakdown({
    isGovernmentContract: true,
    advanceAdjustmentPaise: 500000,
    items: [{ quantity: 1, unitRatePaise: 25000000, gstRatePercent: 0 }],
  });
  assert.equal(above.tdsDeductionPaise, 500000);
  assert.equal(above.advanceAdjustmentPaise, 500000);
  assert.equal(above.netPayablePaise, 24000000);
});

test("GST: per-line rounding is integer-paise safe", () => {
  const result = calculateGSTBreakdown({
    items: [{ quantity: 1, unitRatePaise: 999, gstRatePercent: 18 }],
  });
  assert.equal(result.cgstTotalPaise, 90);
  assert.equal(result.sgstTotalPaise, 90);
  assert.equal(result.totalGstPaise, 180);
  assert.equal(result.items[0].totalPaise, 1179);
  assert.ok(Number.isInteger(result.items[0].totalPaise));
});

test("GST: HSN/SAC catalogue contains expected codes", () => {
  assert.equal(HSN_SAC_CODES.RENTAL_CCTV_IT.code, "997319");
  assert.equal(HSN_SAC_CODES.INSTALLATION_SERVICES.code, "998739");
  assert.equal(HSN_SAC_CODES.CCTV_HARDWARE_SALE.code, "852580");
});

test("GST: state resolution defaults to West Bengal for unknown values", () => {
  assert.equal(resolveStateCode("West Bengal"), "19");
  assert.equal(resolveStateCode("27"), "27");
  assert.equal(resolveStateCode("unknown"), "19");
  assert.equal(resolveStateCode(""), "19");
});

test("GST: financial year and invoice numbering are sequential and non-gapped per FY", () => {
  _resetSequenceCounters();
  assert.equal(getFinancialYearString(new Date("2026-05-01T00:00:00Z")), "26-27");
  assert.equal(getFinancialYearString(new Date("2027-01-15T00:00:00Z")), "26-27");
  assert.equal(getFinancialYearString(new Date("2027-04-01T00:00:00Z")), "27-28");

  assert.equal(getNextInvoiceNumber(new Date("2026-05-01T00:00:00Z")), "DS/26-27/0001");
  assert.equal(getNextInvoiceNumber(new Date("2026-06-01T00:00:00Z")), "DS/26-27/0002");
  assert.equal(getNextInvoiceNumber(new Date("2027-04-01T00:00:00Z")), "DS/27-28/0001");
  assert.equal(getNextCreditNoteNumber(new Date("2026-05-01T00:00:00Z")), "CN/26-27/0001");
  assert.equal(getNextCreditNoteNumber(new Date("2026-05-01T00:00:00Z")), "CN/26-27/0002");
  _resetSequenceCounters();
});
