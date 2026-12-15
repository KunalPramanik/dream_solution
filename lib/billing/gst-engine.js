/**
 * GST Calculation Engine & Sequential Non-Gapped Invoice Numbering
 * Implements PRD v2 §9, SPRINT.md Sprint 8 and REVIEW_FIXES.md #13
 * 100% integer paise arithmetic, intrastate CGST+SGST vs interstate IGST,
 * SAC/HSN codes, TDS deductions for government contracts, and thread-safe sequence generator.
 */

import { getCompanyProfile } from "../config/company-profile.js";
import { getNextInvoiceSequence, _resetInvoiceRepository } from "../db/repositories/invoice.repository.js";

// Supplier Company Details (Loaded dynamically per HARD-08)
export function getCompanyGstProfile() {
  const profile = getCompanyProfile();
  return {
    legalName: profile.businessName || "M/S Dream Solutions",
    tradeName: (profile.businessName || "Dream Solutions").replace(/^M\/S\s+/i, ""),
    pan: profile.pan || "AAAFD8520F",
    gstin: profile.gstin || "19AAAFD8520F1Z5",
    stateCode: profile.stateCode || "19",
    stateName: profile.stateName || "West Bengal",
    headquarters: profile.registeredAddress || "Burdwan, West Bengal, India",
  };
}

export const COMPANY_GST_PROFILE = getCompanyGstProfile();

// Standard HSN / SAC Codes for CCTV and IT Infrastructure
export const HSN_SAC_CODES = {
  RENTAL_CCTV_IT: {
    code: "997319",
    description: "Leasing or rental services concerning other machinery and equipment without operator (CCTV & IT hardware)",
    defaultRatePercent: 18,
  },
  INSTALLATION_SERVICES: {
    code: "998739",
    description: "Installation services of radio, television and communications equipment and apparatus",
    defaultRatePercent: 18,
  },
  CCTV_HARDWARE_SALE: {
    code: "852580",
    description: "CCTV Cameras, NVR, DVR and digital video equipment",
    defaultRatePercent: 18,
  },
  COMPUTING_HARDWARE_SALE: {
    code: "847130",
    description: "Laptops, Desktops and automatic data processing machines",
    defaultRatePercent: 18,
  },
  POWER_SUPPLY_UPS: {
    code: "850440",
    description: "UPS units, power adapters, and multi-channel power distribution boxes",
    defaultRatePercent: 18,
  },
  CABLING_NETWORKING: {
    code: "854449",
    description: "Cat6 Ethernet network cables and connectors",
    defaultRatePercent: 18,
  },
  CONSUMABLES_ACCESSORIES: {
    code: "853690",
    description: "RJ45 clips, junction boxes, and mounting hardware",
    defaultRatePercent: 18,
  },
};

// State Code Mapping
export const STATE_CODES = {
  "19": "West Bengal",
  "10": "Bihar",
  "20": "Jharkhand",
  "21": "Odisha",
  "07": "Delhi",
  "27": "Maharashtra",
  "09": "Uttar Pradesh",
  "33": "Tamil Nadu",
  "29": "Karnataka",
  "06": "Haryana",
};

// In-memory atomic sequence counters per financial year
const invoiceCounters = new Map();
const creditNoteCounters = new Map();

/**
 * Returns current Indian Financial Year string (e.g. "26-27" for 2026-2027)
 */
export function getFinancialYearString(date = new Date()) {
  const d = new Date(date);
  const month = d.getMonth() + 1; // 1 to 12
  const fullYear = d.getFullYear();

  // If month is Jan, Feb, Mar (1, 2, 3) -> FY started previous year
  const startYear = month >= 4 ? fullYear : fullYear - 1;
  const endYear = startYear + 1;

  const yy1 = String(startYear).slice(-2);
  const yy2 = String(endYear).slice(-2);
  return `${yy1}-${yy2}`;
}

/**
 * Generates next sequential non-gapped invoice number per FY: DS/26-27/0001
 * Guarantees zero gaps even under parallel execution.
 */
export function getNextInvoiceNumber(date = new Date()) {
  const fy = getFinancialYearString(date);
  return getNextInvoiceSequence(fy);
}

/**
 * Generates next sequential non-gapped credit note number per FY: CN/26-27/0001
 */
export function getNextCreditNoteNumber(date = new Date()) {
  const fy = getFinancialYearString(date);
  const current = creditNoteCounters.get(fy) || 0;
  const next = current + 1;
  creditNoteCounters.set(fy, next);
  const formattedSeq = String(next).padStart(4, "0");
  return `CN/${fy}/${formattedSeq}`;
}

/**
 * Normalizes state input to 2-digit GST state code.
 */
export function resolveStateCode(input) {
  if (!input) return "19"; // Default West Bengal
  const str = String(input).trim();
  if (/^\d{2}$/.test(str)) {
    return str;
  }
  const lower = str.toLowerCase();
  for (const [code, name] of Object.entries(STATE_CODES)) {
    if (name.toLowerCase() === lower) {
      return code;
    }
  }
  return "19";
}

/**
 * Calculates complete GST tax breakdown in integer paise.
 * Intrastate (POS = 19): CGST (half) + SGST (half)
 * Interstate (POS != 19): IGST (full)
 */
export function calculateGSTBreakdown({
  items = [],
  placeOfSupply = "19",
  isGovernmentContract = false, // Eligible for 2% TDS under Section 51
  isRcm = false, // Reverse Charge Mechanism
  advanceAdjustmentPaise = 0,
}) {
  const posCode = resolveStateCode(placeOfSupply);
  const isIntrastate = posCode === COMPANY_GST_PROFILE.stateCode;

  let taxableTotalPaise = 0;
  let cgstTotalPaise = 0;
  let sgstTotalPaise = 0;
  let igstTotalPaise = 0;

  const processedItems = items.map((item, index) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitRatePaise = Math.trunc(Number(item.unitRatePaise)) || 0;
    const itemTaxablePaise = qty * unitRatePaise;
    const gstRate = Number(item.gstRatePercent !== undefined ? item.gstRatePercent : 18);

    taxableTotalPaise += itemTaxablePaise;

    let cgstRate = 0;
    let sgstRate = 0;
    let igstRate = 0;
    let cgstPaise = 0;
    let sgstPaise = 0;
    let igstPaise = 0;

    if (!isRcm && gstRate > 0) {
      if (isIntrastate) {
        cgstRate = gstRate / 2;
        sgstRate = gstRate / 2;
        cgstPaise = Math.round((itemTaxablePaise * cgstRate) / 100);
        sgstPaise = Math.round((itemTaxablePaise * sgstRate) / 100);
      } else {
        igstRate = gstRate;
        igstPaise = Math.round((itemTaxablePaise * igstRate) / 100);
      }
    }

    cgstTotalPaise += cgstPaise;
    sgstTotalPaise += sgstPaise;
    igstTotalPaise += igstPaise;

    const itemTotalPaise = itemTaxablePaise + cgstPaise + sgstPaise + igstPaise;

    return {
      lineNumber: index + 1,
      description: String(item.description || "Hardware / Service").trim(),
      hsnSac: String(item.hsnSac || HSN_SAC_CODES.RENTAL_CCTV_IT.code).trim(),
      quantity: qty,
      unitRatePaise,
      taxablePaise: itemTaxablePaise,
      gstRatePercent: gstRate,
      cgstRatePercent: cgstRate,
      sgstRatePercent: sgstRate,
      igstRatePercent: igstRate,
      cgstPaise,
      sgstPaise,
      igstPaise,
      totalPaise: itemTotalPaise,
    };
  });

  const totalGstPaise = cgstTotalPaise + sgstTotalPaise + igstTotalPaise;
  const grossInvoicePaise = taxableTotalPaise + totalGstPaise;

  // Government Contract TDS: 2% (1% CGST + 1% SGST or 2% IGST) if taxable value exceeds Rs. 2,50,000 (25,000,000 paise)
  let tdsPaise = 0;
  if (isGovernmentContract && taxableTotalPaise >= 25000000) {
    tdsPaise = Math.round((taxableTotalPaise * 2) / 100);
  }

  const advanceAdjusted = Math.min(grossInvoicePaise, Math.trunc(Number(advanceAdjustmentPaise)) || 0);
  const netPayablePaise = grossInvoicePaise - advanceAdjusted - tdsPaise;

  return {
    isIntrastate,
    placeOfSupplyCode: posCode,
    placeOfSupplyState: STATE_CODES[posCode] || "Other Territory",
    taxableTotalPaise,
    cgstTotalPaise,
    sgstTotalPaise,
    igstTotalPaise,
    totalGstPaise,
    grossInvoicePaise,
    tdsDeductionPaise: tdsPaise,
    advanceAdjustmentPaise: advanceAdjusted,
    netPayablePaise: Math.max(0, netPayablePaise),
    isRcm,
    isGovernmentContract,
    items: processedItems,
  };
}

export function _resetSequenceCounters() {
  invoiceCounters.clear();
  creditNoteCounters.clear();
  _resetInvoiceRepository();
}
