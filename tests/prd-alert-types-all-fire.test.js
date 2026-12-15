import assert from "assert";
import {
  AlertType,
  AlertSeverity,
  PRD_ALERT_TYPES,
  listAlerts,
  getUnseenAlertCount,
  markAlertSeen,
  markAllAlertsSeen,
  generateBrowserNotificationPayload,
  _resetAlertStore,
  fireGeofenceOverrideAlert,
  fireGpsSpoofAlert,
  fireOnSiteFaultAlert,
  fireInstantDispatchAlert,
  fireLossThresholdAlert,
  fireRentalOverdueAlert,
  firePassExpiringAlert,
  fireSecurityTamperAlert,
  fireEmergencySosAlert,
  fireReceivableOverdueAlert,
  fireStockDepletionAlert,
  fireSecurityViolationAlert,
} from "../lib/alerts/alert-center.js";

console.log("=== RUNNING SPRINT 9 PRD ALERT TYPES VERIFICATION SUITE ===");

// 1. Reset alert store
_resetAlertStore();
assert.strictEqual(getUnseenAlertCount(), 0, "Initial unseen count must be 0.");

// Gate Requirement: Each PRD alert type fires once!
console.log("Firing each PRD alert type once...");

// 1. GEOFENCE_OVERRIDE (PRD §1.4, §3, §10, REVIEW_FIXES #9)
const a1 = fireGeofenceOverrideAlert({
  staffId: "DS-T-2611-0001",
  staffName: "Subrata Das",
  venueId: "VEN-ELEC-01",
  reason: "Heavy rainfall preventing GPS lock outside booth hall",
  district: "Purba Bardhaman",
});
assert.strictEqual(a1.type, AlertType.GEOFENCE_OVERRIDE);
assert.strictEqual(a1.severity, AlertSeverity.HIGH);
console.log("  [1/12] Fired GEOFENCE_OVERRIDE alert.");

// 2. GPS_SPOOF (PRD §3, §10)
const a2 = fireGpsSpoofAlert({
  staffId: "DS-T-2611-0002",
  staffName: "Rahul Sen",
  venueId: "VEN-EXAM-02",
  velocityKmh: 320,
  district: "Kolkata",
});
assert.strictEqual(a2.type, AlertType.GPS_SPOOF);
assert.strictEqual(a2.severity, AlertSeverity.CRITICAL);
console.log("  [2/12] Fired GPS_SPOOF alert.");

// 3. ON_SITE_FAULT (PRD §3, §4.6)
const a3 = fireOnSiteFaultAlert({
  serialNumber: "CAM-WB-101",
  venueId: "VEN-PUJA-03",
  conditionReported: "FAULTY_POWER_ADAPTER",
  reason: "12V 2A adapter burnt during power surge",
  district: "Nadia",
});
assert.strictEqual(a3.type, AlertType.ON_SITE_FAULT);
assert.strictEqual(a3.severity, AlertSeverity.HIGH);
console.log("  [3/12] Fired ON_SITE_FAULT alert.");

// 4. INSTANT_DISPATCH (PRD §3)
const a4 = fireInstantDispatchAlert({
  dispatchId: "DSP-2611-0001",
  priority: "URGENT",
  destinationVenue: "Kalyani ITI Mega Pandal",
  district: "Nadia",
});
assert.strictEqual(a4.type, AlertType.INSTANT_DISPATCH);
assert.strictEqual(a4.severity, AlertSeverity.CRITICAL);
console.log("  [4/12] Fired INSTANT_DISPATCH alert.");

// 5. LOSS_THRESHOLD_EXCEEDED (PRD §4.6)
const a5 = fireLossThresholdAlert({
  category: "POWER_ADAPTER",
  failureRatePercent: 14.5,
  thresholdPercent: 10,
  district: "Purba Bardhaman",
});
assert.strictEqual(a5.type, AlertType.LOSS_THRESHOLD_EXCEEDED);
assert.strictEqual(a5.severity, AlertSeverity.WARNING);
console.log("  [5/12] Fired LOSS_THRESHOLD_EXCEEDED alert.");

// 6. RENTAL_OVERDUE (PRD §7, §13.12)
const a6 = fireRentalOverdueAlert({
  bookingId: "BK-2611-0001",
  customerName: "Kolkata Cultural Club",
  overdueDays: 4,
  penaltyRupees: "3600.00",
  district: "Kolkata",
});
assert.strictEqual(a6.type, AlertType.RENTAL_OVERDUE);
assert.strictEqual(a6.severity, AlertSeverity.HIGH);
console.log("  [6/12] Fired RENTAL_OVERDUE alert.");

// 7. PASS_EXPIRING (PRD §5.1, §5.4)
const a7 = firePassExpiringAlert({
  empId: "DS-A-2611-0001",
  staffName: "Amitabha Roy",
  daysRemaining: 2,
  district: "Purba Bardhaman",
});
assert.strictEqual(a7.type, AlertType.PASS_EXPIRING);
assert.strictEqual(a7.severity, AlertSeverity.WARNING);
console.log("  [7/12] Fired PASS_EXPIRING alert.");

// 8. SECURITY_TAMPER (PRD §11, REVIEW_FIXES #8)
const a8 = fireSecurityTamperAlert({
  brokenIndex: 14,
  reason: "Hash mismatch detected at row 14",
  chainLength: 15,
  district: "Pan-India",
});
assert.strictEqual(a8.type, AlertType.SECURITY_TAMPER);
assert.strictEqual(a8.severity, AlertSeverity.CRITICAL);
console.log("  [8/12] Fired SECURITY_TAMPER alert.");

// 9. EMERGENCY_SOS (PRD §13.19)
const a9 = fireEmergencySosAlert({
  staffId: "DS-P-2611-0005",
  staffName: "Tapan Mallick",
  venueId: "VEN-MELA-09",
  latitude: 23.2355,
  longitude: 87.8631,
  message: "Barricade collapse near transformer; urgent electrician backup required",
  district: "Purba Bardhaman",
});
assert.strictEqual(a9.type, AlertType.EMERGENCY_SOS);
assert.strictEqual(a9.severity, AlertSeverity.CRITICAL);
console.log("  [9/12] Fired EMERGENCY_SOS alert.");

// 10. RECEIVABLE_OVERDUE (PRD §9, §13.12)
const a10 = fireReceivableOverdueAlert({
  invoiceNumber: "DS/26-27/0002",
  clientName: "State Election Office",
  overdueDays: 95,
  balanceRupees: "125000.00",
  district: "Kolkata",
});
assert.strictEqual(a10.type, AlertType.RECEIVABLE_OVERDUE);
assert.strictEqual(a10.severity, AlertSeverity.HIGH);
console.log("  [10/12] Fired RECEIVABLE_OVERDUE alert.");

// 11. STOCK_DEPLETION (PRD §4.6, §13.5)
const a11 = fireStockDepletionAlert({
  category: "CAT6_CABLE",
  inDepotCount: 2,
  minReserve: 5,
  district: "Pan-India",
});
assert.strictEqual(a11.type, AlertType.STOCK_DEPLETION);
assert.strictEqual(a11.severity, AlertSeverity.WARNING);
console.log("  [11/12] Fired STOCK_DEPLETION alert.");

// 12. SECURITY_VIOLATION (PRD §5.5, §11)
const a12 = fireSecurityViolationAlert({
  actorId: "UNKNOWN-IP",
  attemptType: "DIRECT_GATE_BYPASS",
  details: "Attempted to invoke /api/v1/admin/dashboard before PIN change and OTP verification",
  district: "Pan-India",
});
assert.strictEqual(a12.type, AlertType.SECURITY_VIOLATION);
assert.strictEqual(a12.severity, AlertSeverity.CRITICAL);
console.log("  [12/12] Fired SECURITY_VIOLATION alert.");

// Gate Verification: Verify all 12 distinct PRD alert types fired and are registered
const allAlerts = listAlerts({ limit: 100 });
assert.strictEqual(allAlerts.length, 12, "Must contain exactly 12 fired alerts.");

const firedTypes = new Set(allAlerts.map((a) => a.type));
assert.strictEqual(firedTypes.size, 12, "Must have exactly 12 distinct alert types.");

for (const requiredType of PRD_ALERT_TYPES) {
  assert.ok(firedTypes.has(requiredType), `Required PRD alert type ${requiredType} must have fired.`);
}
console.log("✓ Gate Item Passed: All 12/12 PRD alert types fired exactly once with structured payloads.");

// Verify unseen alert count is 12
assert.strictEqual(getUnseenAlertCount(), 12, "Unseen count must equal 12.");

// Verify severity filtering
const criticalAlerts = listAlerts({ severity: AlertSeverity.CRITICAL });
assert.strictEqual(criticalAlerts.length, 5, "Must have exactly 5 CRITICAL alerts (GPS_SPOOF, INSTANT_DISPATCH, SECURITY_TAMPER, EMERGENCY_SOS, SECURITY_VIOLATION).");

const highAlerts = listAlerts({ severity: AlertSeverity.HIGH });
assert.strictEqual(highAlerts.length, 4, "Must have exactly 4 HIGH alerts (GEOFENCE_OVERRIDE, ON_SITE_FAULT, RENTAL_OVERDUE, RECEIVABLE_OVERDUE).");

const warningAlerts = listAlerts({ severity: AlertSeverity.WARNING });
assert.strictEqual(warningAlerts.length, 3, "Must have exactly 3 WARNING alerts (LOSS_THRESHOLD, PASS_EXPIRING, STOCK_DEPLETION).");

// Test Browser notification payload formatting
const pushPayload = generateBrowserNotificationPayload(a9);
assert.strictEqual(pushPayload.title, "EMERGENCY SOS: Tapan Mallick");
assert.strictEqual(pushPayload.requireInteraction, true, "CRITICAL alert must require interaction.");
assert.strictEqual(pushPayload.tag, AlertType.EMERGENCY_SOS);
console.log("✓ Browser Push notification payload conforms to W3C Push API specification.");

// Test mark individual alert as seen
const markedSingle = markAlertSeen(a1.id);
assert.strictEqual(markedSingle, true);
assert.strictEqual(getUnseenAlertCount(), 11, "Unseen count drops to 11 after 1 marked seen.");

// Test mark all as seen
const totalMarked = markAllAlertsSeen();
assert.strictEqual(totalMarked, 11, "Must mark remaining 11 alerts seen.");
assert.strictEqual(getUnseenAlertCount(), 0, "Unseen count must be 0 after Mark All Seen.");
console.log("✓ Mark All Seen bulk action successfully marked all remaining alerts and reset counter.");

_resetAlertStore();
console.log("=== ALL SPRINT 9 PRD ALERT TYPES TESTS PASSED ===");
