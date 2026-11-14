import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Gate & Staff
import {
  GateState,
  canTransition,
  computeGateProgress,
  requireActiveGate,
} from "../lib/auth/gate-state-machine.js";
import {
  createStaffMember,
  getStaffById,
  getStaffList,
  deactivateStaff,
  extendStaffValidity,
  StaffType,
  ProjectCategory,
} from "../lib/staff/staff-store.js";
import {
  maskAadhaar,
  saveKycRecord,
  inspectKycRecord,
  DocumentType,
} from "../lib/staff/kyc-service.js";

// Attendance & Shifts
import {
  recordShiftEvent,
  processBatchOfflineEvents,
  listShiftEvents,
  formatToIST,
  ShiftEventType,
  _resetShiftTracker,
} from "../lib/deployments/shift-tracker.js";
import { registerVenue, _resetVenueRegistry } from "../lib/deployments/venue-registry.js";

// Expense Engine
import {
  ExpenseCategory,
  ExpenseStatus,
  PaymentMode,
  computeDuplicateHash,
  evaluateExpensePolicy,
  DEFAULT_EXPENSE_POLICIES,
} from "../lib/expenses/expense-policy.js";
import {
  recordEmployeeExpense,
  getExpenseById,
  listExpenses,
  approveExpense,
  rejectExpense,
  markExpensePaid,
  issueStaffAdvance,
  getStaffAdvanceBalance,
  getExpenseDashboardSummary,
  exportExpensesCSV,
  _resetExpenseStore,
} from "../lib/expenses/expense-service.js";

describe("Sprint 6: Staff Roster, First-Login Gate, Attendance, and Expense Module", () => {
  it("6.1 Enforces First-Login Gate state transitions and active access gate", () => {
    // Valid transitions
    assert.equal(canTransition(GateState.TEMP_PIN, GateState.PIN_CHANGED), true);
    assert.equal(canTransition(GateState.PIN_CHANGED, GateState.PROFILE_DRAFT), true);
    assert.equal(canTransition(GateState.PROFILE_COMPLETE, GateState.ACTIVE), true);

    // Invalid forward skip
    assert.equal(canTransition(GateState.TEMP_PIN, GateState.ACTIVE), false);

    // Progress computation
    assert.equal(computeGateProgress(GateState.TEMP_PIN), 15);
    assert.equal(computeGateProgress(GateState.ACTIVE), 100);

    // requireActiveGate guard
    const tempUser = { id: "U-01", accountState: GateState.TEMP_PIN };
    const guardTemp = requireActiveGate(tempUser);
    assert.equal(guardTemp.allowed, false);
    assert.equal(guardTemp.code, "GATE_INCOMPLETE");

    const activeUser = { id: "U-02", accountState: GateState.ACTIVE };
    const guardActive = requireActiveGate(activeUser);
    assert.equal(guardActive.allowed, true);
  });

  it("6.2 Registers staff with forced initial gate and masks Aadhaar KYC with audit log", () => {
    const staff = createStaffMember({
      name: "Tapan Mondal",
      mobile: "9832109876",
      email: "tapan.mondal@example.com",
      role: "technician",
      staffType: StaffType.TEMPORARY,
      projectCategory: ProjectCategory.ELECTION,
      jurisdiction: { district: "Hooghly" },
      wagesOrContractPaise: 160000,
      validityDays: 45,
    });

    assert.ok(staff.id.startsWith("EMP-") || staff.id.startsWith("TEMP-") || staff.id.startsWith("DS-"));
    assert.equal(staff.accountState, GateState.TEMP_PIN);
    assert.equal(staff.name, "Tapan Mondal");

    // Mask Aadhaar verification
    const masked = maskAadhaar("987654321098");
    assert.equal(masked, "XXXX-XXXX-1098");

    // Save KYC Record
    const kycDoc = saveKycRecord(staff.id, {
      documentType: DocumentType.AADHAAR,
      documentNumber: "987654321098",
      verifiedBy: "DS-OWNER-01",
    });
    assert.equal(kycDoc.maskedNumber, "XXXX-XXXX-1098");
    assert.equal(kycDoc.verified, true);

    // Inspect KYC Record (Audit logged)
    const inspected = inspectKycRecord(staff.id, "DS-INSPECTOR-01", "Compliance spot audit");
    assert.ok(inspected);
    assert.equal(inspected.staffId, staff.id);
    assert.equal(inspected.documents.length, 1);
  });

  it("6.3 Tracks geofenced shift events, IST formatting, and idempotent offline batch sync", () => {
    _resetShiftTracker();
    _resetVenueRegistry();

    const venue = registerVenue({
      name: "Chinsurah Polling Booth 4A",
      district: "Hooghly",
      latitude: 22.9031,
      longitude: 88.3967,
      geofenceRadiusMeters: 100,
    });

    // Record START event inside geofence
    const event = recordShiftEvent({
      staffId: "EMP-2611-001",
      staffName: "Tapan Mondal",
      venueId: venue.id,
      eventType: ShiftEventType.START,
      latitude: 22.9031,
      longitude: 88.3967,
      gpsAccuracyMeters: 5,
    });

    assert.equal(event.eventType, ShiftEventType.START);
    assert.ok(event.istTime.includes("IST"));
    assert.equal(event.geofenceStatus, "INSIDE");

    // Idempotent offline batch sync
    const offlineBatch = [
      {
        clientEventId: "CLIENT-SYNC-001",
        staffId: "EMP-2611-001",
        venueId: venue.id,
        eventType: ShiftEventType.PERIODIC_HEARTBEAT,
        latitude: 22.9031,
        longitude: 88.3967,
        gpsAccuracyMeters: 5,
      },
      {
        clientEventId: "CLIENT-SYNC-001", // duplicate to test idempotency
        staffId: "EMP-2611-001",
        venueId: venue.id,
        eventType: ShiftEventType.PERIODIC_HEARTBEAT,
        latitude: 22.9031,
        longitude: 88.3967,
        gpsAccuracyMeters: 5,
      },
    ];

    const syncResult = processBatchOfflineEvents(offlineBatch);
    assert.equal(syncResult.totalReceived, 2);
    assert.equal(syncResult.processedCount, 1);
    assert.equal(syncResult.duplicatesCount, 1);
  });

  it("6.4 Evaluates expense policies, validates petrol claims, and detects duplicates", () => {
    _resetExpenseStore();

    // 1. Policy check: invalid zero amount
    const invalidAmt = evaluateExpensePolicy({
      category: ExpenseCategory.FOOD,
      amountPaise: 0,
      receiptFiles: [],
    });
    assert.equal(invalidAmt.valid, false);

    // 2. Policy check: Petrol missing odometer
    const missingOdo = evaluateExpensePolicy({
      category: ExpenseCategory.PETROL_FUEL,
      amountPaise: 50000,
      receiptFiles: [{ name: "bill.jpg" }],
      petrolData: null,
    });
    assert.equal(missingOdo.valid, false);

    // 3. Policy check: Petrol invalid odometer sequence (end <= start)
    const reversedOdo = evaluateExpensePolicy({
      category: ExpenseCategory.PETROL_FUEL,
      amountPaise: 50000,
      receiptFiles: [{ name: "bill.jpg" }],
      petrolData: { odometerStart: 12000, odometerEnd: 11950 },
    });
    assert.equal(reversedOdo.valid, false);

    // 4. Record valid Petrol claim
    const petrolExpense = recordEmployeeExpense({
      employeeId: "EMP-2611-001",
      employeeName: "Tapan Mondal",
      category: ExpenseCategory.PETROL_FUEL,
      amountPaise: 35000, // ₹350.00
      vendorName: "Indian Oil GT Road",
      billNumber: "IOC-8842",
      billDate: "2026-11-15",
      receiptFiles: [{ name: "receipt.jpg", size: 102400 }],
      petrolData: {
        odometerStart: 15200,
        odometerEnd: 15300,
        distanceKm: 100,
        litres: 3.5,
      },
    });

    assert.ok(petrolExpense.id.startsWith("EXP-"));
    assert.equal(petrolExpense.status, ExpenseStatus.SUBMITTED);
    assert.equal(petrolExpense.amountPaise, 35000);

    // 5. Duplicate detection
    assert.throws(() => {
      recordEmployeeExpense({
        employeeId: "EMP-2611-001",
        category: ExpenseCategory.PETROL_FUEL,
        amountPaise: 35000,
        vendorName: "Indian Oil GT Road",
        billNumber: "IOC-8842",
        billDate: "2026-11-15",
        receiptFiles: [{ name: "receipt2.jpg" }],
        petrolData: { odometerStart: 15200, odometerEnd: 15300 },
      });
    }, /Duplicate bill detected/);
  });

  it("6.5 Manages expense approval workflow, advance balances, and analytics rollups", () => {
    // 1. Issue advance to staff
    const advance = issueStaffAdvance({
      employeeId: "EMP-2611-001",
      amountPaise: 200000, // ₹2,000.00
      notes: "Trip advance for Hooghly election surveillance",
    });
    assert.equal(advance.amountPaise, 200000);

    let bal = getStaffAdvanceBalance("EMP-2611-001");
    assert.equal(bal.outstandingPaise, 200000);

    // 2. Submit expense under COMPANY_ADVANCE
    const exp = recordEmployeeExpense({
      employeeId: "EMP-2611-001",
      employeeName: "Tapan Mondal",
      category: ExpenseCategory.TOLL,
      amountPaise: 40000, // ₹400.00
      vendorName: "Dankuni Toll Plaza",
      billNumber: "TOLL-991",
      billDate: "2026-11-15",
      paymentMode: PaymentMode.COMPANY_ADVANCE,
      receiptFiles: [{ name: "toll.pdf" }],
    });

    // 3. Approve expense
    const approved = approveExpense({
      expenseId: exp.id,
      approverId: "DS-SUPERVISOR-01",
      approverRole: "supervisor",
    });
    assert.equal(approved.status, ExpenseStatus.APPROVED);

    // 4. Mark Paid / Settle against advance
    const paid = markExpensePaid({
      expenseId: exp.id,
      paymentReference: "ADV-SETTLE-001",
    });
    assert.equal(paid.status, ExpenseStatus.PAID);

    // Verify advance balance was automatically deducted
    bal = getStaffAdvanceBalance("EMP-2611-001");
    assert.equal(bal.outstandingPaise, 160000); // 200000 - 40000 = 160000 paise

    // 5. Owner Dashboard Summary
    const summary = getExpenseDashboardSummary();
    assert.ok(summary.totalSpentPaise >= 40000);
    assert.ok(summary.topSpenders.length > 0);
    assert.ok(summary.gallery.length > 0);

    // 6. RFC-4180 CSV Export
    const csv = exportExpensesCSV();
    assert.ok(csv.includes("Expense ID") && csv.includes("Employee ID"));
    assert.ok(csv.includes("Dankuni Toll Plaza"));
  });
});
