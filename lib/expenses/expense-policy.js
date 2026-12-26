import crypto from "crypto";

export const ExpenseCategory = {
  PETROL_FUEL: "PETROL_FUEL",
  FOOD: "FOOD",
  LODGING: "LODGING",
  TOLL: "TOLL",
  PARKING: "PARKING",
  LOCAL_TRAVEL: "LOCAL_TRAVEL",
  TRAIN_BUS_TICKET: "TRAIN_BUS_TICKET",
  MATERIAL_PURCHASE: "MATERIAL_PURCHASE",
  REPAIR: "REPAIR",
  TOOLS: "TOOLS",
  COMMUNICATION: "COMMUNICATION",
  OTHER: "OTHER",
};

export const PaymentMode = {
  CASH: "CASH",
  UPI: "UPI",
  CARD: "CARD",
  COMPANY_ADVANCE: "COMPANY_ADVANCE",
};

export const ExpenseStatus = {
  DRAFT: "DRAFT",
  SUBMITTED: "SUBMITTED",
  SUPERVISOR_APPROVED: "SUPERVISOR_APPROVED",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  PAID: "PAID",
};

// Default policy limits (in paise and km rates)
export const DEFAULT_EXPENSE_POLICIES = {
  [ExpenseCategory.PETROL_FUEL]: {
    name: "Petrol / Fuel",
    ratePerKmPaise: 350, // ₹3.50 per km for 2-wheelers / field technicians
    receiptRequiredAbovePaise: 0, // Receipt always mandatory for fuel
    maxSingleClaimPaise: 250000, // ₹2,500.00
    maxDailyPaise: 400000, // ₹4,000.00
    requiresOdometer: true,
  },
  [ExpenseCategory.FOOD]: {
    name: "Food & Meals",
    receiptRequiredAbovePaise: 20000, // ₹200.00
    maxSingleClaimPaise: 60000, // ₹600.00
    maxDailyPaise: 120000, // ₹1,200.00
    requiresOdometer: false,
  },
  [ExpenseCategory.LODGING]: {
    name: "Lodging / Stay",
    receiptRequiredAbovePaise: 0, // Mandatory tax invoice
    maxSingleClaimPaise: 250000, // ₹2,500.00
    maxDailyPaise: 300000, // ₹3,000.00
    requiresOdometer: false,
  },
  [ExpenseCategory.TOLL]: {
    name: "Toll Charges",
    receiptRequiredAbovePaise: 0,
    maxSingleClaimPaise: 100000, // ₹1,000.00
    maxDailyPaise: 200000, // ₹2,000.00
    requiresOdometer: false,
  },
  [ExpenseCategory.PARKING]: {
    name: "Parking Charges",
    receiptRequiredAbovePaise: 5000, // ₹50.00
    maxSingleClaimPaise: 30000, // ₹300.00
    maxDailyPaise: 50000, // ₹500.00
    requiresOdometer: false,
  },
  [ExpenseCategory.LOCAL_TRAVEL]: {
    name: "Local Travel (Auto/Taxi/Rickshaw)",
    receiptRequiredAbovePaise: 25000, // ₹250.00
    maxSingleClaimPaise: 100000, // ₹1,000.00
    maxDailyPaise: 200000, // ₹2,000.00
    requiresOdometer: false,
  },
  [ExpenseCategory.TRAIN_BUS_TICKET]: {
    name: "Train / Bus Ticket",
    receiptRequiredAbovePaise: 0,
    maxSingleClaimPaise: 300000, // ₹3,000.00
    maxDailyPaise: 500000, // ₹5,000.00
    requiresOdometer: false,
  },
  [ExpenseCategory.MATERIAL_PURCHASE]: {
    name: "Material Purchase (Cables/Clamps/Consumables)",
    receiptRequiredAbovePaise: 0,
    maxSingleClaimPaise: 1000000, // ₹10,000.00
    maxDailyPaise: 2000000, // ₹20,000.00
    requiresOdometer: false,
  },
  [ExpenseCategory.REPAIR]: {
    name: "Equipment / Tool Repair",
    receiptRequiredAbovePaise: 0,
    maxSingleClaimPaise: 500000, // ₹5,000.00
    maxDailyPaise: 1000000, // ₹10,000.00
    requiresOdometer: false,
  },
  [ExpenseCategory.TOOLS]: {
    name: "Field Tools & Safety Gear",
    receiptRequiredAbovePaise: 0,
    maxSingleClaimPaise: 500000, // ₹5,000.00
    maxDailyPaise: 1000000, // ₹10,000.00
    requiresOdometer: false,
  },
  [ExpenseCategory.COMMUNICATION]: {
    name: "Communication / Mobile / SIM Recharge",
    receiptRequiredAbovePaise: 0,
    maxSingleClaimPaise: 50000, // ₹500.00
    maxDailyPaise: 100000, // ₹1,000.00
    requiresOdometer: false,
  },
  [ExpenseCategory.OTHER]: {
    name: "Other Operational Expense",
    receiptRequiredAbovePaise: 0,
    maxSingleClaimPaise: 200000, // ₹2,000.00
    maxDailyPaise: 400000, // ₹4,000.00
    requiresOdometer: false,
  },
};

/**
 * Computes deterministic duplicate hash from bill metadata.
 */
export function computeDuplicateHash({ amountPaise, billDate, vendorName, billNumber = "" }) {
  const normVendor = String(vendorName || "")
    .trim()
    .toLowerCase();
  const normDate = String(billDate || "").trim();
  const normBillNo = String(billNumber || "")
    .trim()
    .toUpperCase();
  const payload = `${amountPaise}|${normDate}|${normVendor}|${normBillNo}`;
  return crypto.createHash("sha256").update(payload).digest("hex");
}

/**
 * Evaluates expense against category policies, odometer constraints, and thresholds.
 */
export function evaluateExpensePolicy({
  category,
  amountPaise,
  receiptFiles = [],
  billDate,
  petrolData = null,
  policies = DEFAULT_EXPENSE_POLICIES,
}) {
  const violations = [];
  const warnings = [];

  const policy = policies[category] || policies[ExpenseCategory.OTHER];

  // 1. Amount validity
  if (!amountPaise || amountPaise <= 0 || !Number.isInteger(amountPaise)) {
    violations.push({ code: "INVALID_AMOUNT", message: "Expense amount must be a positive integer in paise." });
  }

  // 2. Single claim cap
  if (amountPaise > policy.maxSingleClaimPaise) {
    violations.push({
      code: "EXCEEDS_SINGLE_CLAIM_LIMIT",
      message: `Amount (₹${(amountPaise / 100).toFixed(2)}) exceeds standard limit of ₹${(policy.maxSingleClaimPaise / 100).toFixed(2)} for ${policy.name}. Requires Owner level escalation.`,
    });
  }

  // 3. Receipt requirements
  const hasReceipt = Array.isArray(receiptFiles) && receiptFiles.length > 0;
  if (amountPaise > policy.receiptRequiredAbovePaise && !hasReceipt) {
    violations.push({
      code: "RECEIPT_MANDATORY",
      message: `Receipt is mandatory for ${policy.name} claims above ₹${(policy.receiptRequiredAbovePaise / 100).toFixed(2)}.`,
    });
  }

  // 4. Backdate rule (bills older than 14 days flagged)
  if (billDate) {
    const claimTime = new Date(billDate).getTime();
    const now = Date.now();
    const ageDays = (now - claimTime) / (1000 * 60 * 60 * 24);
    if (ageDays > 14) {
      warnings.push({
        code: "BACKDATED_BILL",
        message: `Bill is ${Math.round(ageDays)} days old. Claims older than 14 days require written supervisor justification.`,
      });
    }
  }

  // 5. Petrol / Odometer policy
  if (category === ExpenseCategory.PETROL_FUEL && policy.requiresOdometer) {
    if (!petrolData) {
      violations.push({
        code: "MISSING_ODOMETER_DATA",
        message: "Odometer start, odometer end, and fuel details are required for petrol claims.",
      });
    } else {
      const { odometerStart, odometerEnd, distanceKm, litres } = petrolData;
      if (odometerStart === undefined || odometerEnd === undefined) {
        violations.push({ code: "INCOMPLETE_ODOMETER", message: "Both odometer start and end values are required." });
      } else if (odometerEnd <= odometerStart) {
        violations.push({
          code: "INVALID_ODOMETER_SEQUENCE",
          message: `Odometer end (${odometerEnd}) must be strictly greater than odometer start (${odometerStart}).`,
        });
      } else {
        const calculatedDistance = odometerEnd - odometerStart;
        if (distanceKm && Math.abs(distanceKm - calculatedDistance) > 1) {
          violations.push({
            code: "DISTANCE_MISMATCH",
            message: `Stated distance (${distanceKm} km) does not match odometer delta (${calculatedDistance} km).`,
          });
        }

        // Compare claim to policy rate per km
        const expectedMaxPaise = calculatedDistance * (policy.ratePerKmPaise || 350);
        if (amountPaise > expectedMaxPaise * 1.3) {
          // Allowed up to 30% margin for congested city mileage
          warnings.push({
            code: "HIGH_FUEL_EXPENSE_RATIO",
            message: `Fuel cost per km exceeds standard allowance (Claimed ₹${(amountPaise / 100 / calculatedDistance).toFixed(2)}/km vs Policy ₹${((policy.ratePerKmPaise || 350) / 100).toFixed(2)}/km).`,
          });
        }
      }
    }
  }

  return {
    valid: violations.length === 0,
    requiresOwnerEscalation: violations.some((v) => v.code === "EXCEEDS_SINGLE_CLAIM_LIMIT") || amountPaise >= 250000,
    violations,
    warnings,
  };
}
