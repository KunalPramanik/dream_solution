/**
 * Central Alert Center Engine
 * Implements real-time alerting per PRD v2 §1.4, §3, §4.6, §5.1, §7, §9, §11, §13.12, §13.19
 * and CODING_STANDARDS.md §8. Zero emojis, structured severity, audit-compatible.
 */

import crypto from "crypto";

export const AlertSeverity = {
  INFO: "INFO",
  WARNING: "WARNING",
  HIGH: "HIGH",
  CRITICAL: "CRITICAL",
};

export const AlertType = {
  // PRD §1.4 / REVIEW_FIXES #9: Geofence override requires reason, logged in audit, owner alerted
  GEOFENCE_OVERRIDE: "GEOFENCE_OVERRIDE",
  GEOFENCE_OVERRIDE_ALERT: "GEOFENCE_OVERRIDE",

  // PRD §3 / §10: GPS mock-location or velocity leap detected
  GPS_SPOOF: "GPS_SPOOF",
  SPOOF_ATTEMPT_ALERT: "GPS_SPOOF",

  // PRD §3 / §4.6: On-site equipment fault (Signal Lost, Broken Lens, Tamper)
  ON_SITE_FAULT: "ON_SITE_FAULT",
  HARDWARE_FAULT_ALERT: "ON_SITE_FAULT",

  // PRD §3: Fault logged -> instant dispatch request to warehouse
  INSTANT_DISPATCH: "INSTANT_DISPATCH",
  INSTANT_DISPATCH_ALERT: "INSTANT_DISPATCH",

  // PRD §4.6: Category failure rate crosses threshold
  LOSS_THRESHOLD_EXCEEDED: "LOSS_THRESHOLD_EXCEEDED",

  // PRD §7 / §13.12: Booking overdue return penalty trigger
  RENTAL_OVERDUE: "RENTAL_OVERDUE",

  // PRD §5.1 / §5.4: Temp staff or observer pass nearing expiry
  PASS_EXPIRING: "PASS_EXPIRING",

  // PRD §11 / REVIEW_FIXES #8: Hash-chained audit tamper or signature breach detected
  SECURITY_TAMPER: "SECURITY_TAMPER",

  // PRD §13.19: Field technician emergency SOS trigger
  EMERGENCY_SOS: "EMERGENCY_SOS",

  // PRD §9 / §13.12: Unpaid receivables in 90+ days aging bucket
  RECEIVABLE_OVERDUE: "RECEIVABLE_OVERDUE",

  // PRD §4.6 / §13.5: Stock in depot falls below safety reserve threshold
  STOCK_DEPLETION: "STOCK_DEPLETION",
  STOCK_DEPLETION_ALERT: "STOCK_DEPLETION",

  // PRD §5.5 / §11: KYC unmasked access or unauthorized gate bypass attempt
  SECURITY_VIOLATION: "SECURITY_VIOLATION",
  SECURITY_VIOLATION_ALERT: "SECURITY_VIOLATION",
};

export const PRD_ALERT_TYPES = [
  AlertType.GEOFENCE_OVERRIDE,
  AlertType.GPS_SPOOF,
  AlertType.ON_SITE_FAULT,
  AlertType.INSTANT_DISPATCH,
  AlertType.LOSS_THRESHOLD_EXCEEDED,
  AlertType.RENTAL_OVERDUE,
  AlertType.PASS_EXPIRING,
  AlertType.SECURITY_TAMPER,
  AlertType.EMERGENCY_SOS,
  AlertType.RECEIVABLE_OVERDUE,
  AlertType.STOCK_DEPLETION,
  AlertType.SECURITY_VIOLATION,
];

let alerts = [];

export function createAlert({
  type,
  severity = AlertSeverity.INFO,
  title,
  message,
  entityId = null,
  district = "Pan-India",
  metadata = {},
}) {
  if (!type || !title || !message) {
    throw new Error("Alert type, title, and message are required.");
  }

  const alert = {
    id: `ALT-${Date.now()}-${(crypto.randomBytes(2).readUInt16BE(0) % 10000).toString().padStart(4, "0")}`,
    type,
    severity,
    title: String(title).trim(),
    message: String(message).trim(),
    entityId: entityId ? String(entityId) : null,
    district: String(district).trim(),
    metadata: metadata || {},
    seen: false,
    createdAt: new Date().toISOString(),
  };

  alerts.unshift(alert);
  return alert;
}

export function listAlerts({ unreadOnly = false, severity = null, district = null, limit = 50 } = {}) {
  let filtered = [...alerts];

  if (unreadOnly) {
    filtered = filtered.filter((a) => !a.seen);
  }

  if (severity) {
    filtered = filtered.filter((a) => a.severity === severity);
  }

  if (district && district !== "Pan-India") {
    filtered = filtered.filter((a) => a.district === district || a.district === "Pan-India");
  }

  return filtered.slice(0, limit);
}

export function markAlertSeen(alertId) {
  const alert = alerts.find((a) => a.id === alertId);
  if (!alert) {
    return false;
  }
  alert.seen = true;
  return true;
}

export const markAlertAsSeen = markAlertSeen;

export function markAllAlertsSeen() {
  let count = 0;
  for (const alert of alerts) {
    if (!alert.seen) {
      alert.seen = true;
      count++;
    }
  }
  return count;
}

export function getUnseenAlertCount(district = null) {
  let list = alerts.filter((a) => !a.seen);
  if (district && district !== "Pan-India") {
    list = list.filter((a) => a.district === district || a.district === "Pan-India");
  }
  return list.length;
}

// ==========================================
// Specialized Helper Dispatchers for all PRD Alert Types
// ==========================================

export function fireGeofenceOverrideAlert({ staffId, staffName, venueId, reason, district = "Pan-India" }) {
  return createAlert({
    type: AlertType.GEOFENCE_OVERRIDE,
    severity: AlertSeverity.HIGH,
    title: `Geofence Override: ${staffName || staffId}`,
    message: `Manual attendance override logged for venue ${venueId}. Reason: ${reason}`,
    entityId: staffId,
    district,
    metadata: { staffId, venueId, reason },
  });
}

export function fireGpsSpoofAlert({ staffId, staffName, venueId, velocityKmh, district = "Pan-India" }) {
  return createAlert({
    type: AlertType.GPS_SPOOF,
    severity: AlertSeverity.CRITICAL,
    title: `GPS Spoof Detected: ${staffName || staffId}`,
    message: `Mock location or impossible velocity (${velocityKmh || ">150"} km/h) detected during check-in at ${venueId}.`,
    entityId: staffId,
    district,
    metadata: { staffId, venueId, velocityKmh },
  });
}

export function fireOnSiteFaultAlert({ serialNumber, venueId, conditionReported, reason, district = "Pan-India" }) {
  return createAlert({
    type: AlertType.ON_SITE_FAULT,
    severity: AlertSeverity.HIGH,
    title: `On-Site Equipment Fault: ${serialNumber}`,
    message: `Hardware marked ${conditionReported} at venue ${venueId}. Reason: ${reason}`,
    entityId: serialNumber,
    district,
    metadata: { serialNumber, venueId, conditionReported },
  });
}

export function fireInstantDispatchAlert({ dispatchId, priority, destinationVenue, district = "Pan-India" }) {
  return createAlert({
    type: AlertType.INSTANT_DISPATCH,
    severity: priority === "URGENT" ? AlertSeverity.CRITICAL : AlertSeverity.HIGH,
    title: `Instant Dispatch Request: ${dispatchId}`,
    message: `Priority replacement hardware requested for immediate dispatch to ${destinationVenue}.`,
    entityId: dispatchId,
    district,
    metadata: { dispatchId, priority, destinationVenue },
  });
}

export function fireLossThresholdAlert({
  category,
  failureRatePercent,
  thresholdPercent = 10,
  district = "Pan-India",
}) {
  return createAlert({
    type: AlertType.LOSS_THRESHOLD_EXCEEDED,
    severity: AlertSeverity.WARNING,
    title: `Failure Rate Threshold Exceeded: ${category}`,
    message: `Category ${category} failure rate reached ${failureRatePercent}%, exceeding safe threshold of ${thresholdPercent}%.`,
    entityId: category,
    district,
    metadata: { category, failureRatePercent, thresholdPercent },
  });
}

export function fireRentalOverdueAlert({
  bookingId,
  customerName,
  overdueDays,
  penaltyRupees,
  district = "Pan-India",
}) {
  return createAlert({
    type: AlertType.RENTAL_OVERDUE,
    severity: AlertSeverity.HIGH,
    title: `Rental Return Overdue: ${bookingId}`,
    message: `Customer ${customerName} has not returned equipment (${overdueDays} days overdue). Accrued penalty: INR ${penaltyRupees}.`,
    entityId: bookingId,
    district,
    metadata: { bookingId, customerName, overdueDays, penaltyRupees },
  });
}

export function firePassExpiringAlert({ empId, staffName, daysRemaining, district = "Pan-India" }) {
  return createAlert({
    type: AlertType.PASS_EXPIRING,
    severity: AlertSeverity.WARNING,
    title: `Duty Pass Expiring Soon: ${staffName || empId}`,
    message: `Staff pass for ${empId} expires in ${daysRemaining} day(s). One-click extension available.`,
    entityId: empId,
    district,
    metadata: { empId, staffName, daysRemaining },
  });
}

export function fireSecurityTamperAlert({ brokenIndex, reason, chainLength, district = "Pan-India" }) {
  return createAlert({
    type: AlertType.SECURITY_TAMPER,
    severity: AlertSeverity.CRITICAL,
    title: "SECURITY ALERT: Audit Log Tamper Detected",
    message: `Cryptographic audit hash chain verification failed at row index ${brokenIndex}. Reason: ${reason} (Chain Length: ${chainLength}).`,
    entityId: `ROW-${brokenIndex}`,
    district,
    metadata: { brokenIndex, reason, chainLength },
  });
}

export function fireEmergencySosAlert({
  staffId,
  staffName,
  venueId,
  latitude,
  longitude,
  message,
  district = "Pan-India",
}) {
  return createAlert({
    type: AlertType.EMERGENCY_SOS,
    severity: AlertSeverity.CRITICAL,
    title: `EMERGENCY SOS: ${staffName || staffId}`,
    message: `Field technician triggered SOS at venue ${venueId || "Unknown"}. Coords: ${latitude}, ${longitude}. Message: ${message || "Immediate assistance requested."}`,
    entityId: staffId,
    district,
    metadata: { staffId, staffName, venueId, latitude, longitude, message },
  });
}

export function fireReceivableOverdueAlert({
  invoiceNumber,
  clientName,
  overdueDays,
  balanceRupees,
  district = "Pan-India",
}) {
  return createAlert({
    type: AlertType.RECEIVABLE_OVERDUE,
    severity: AlertSeverity.HIGH,
    title: `Receivable Overdue (90+ Days): ${invoiceNumber}`,
    message: `Invoice ${invoiceNumber} for ${clientName} is ${overdueDays} days overdue. Unpaid balance: INR ${balanceRupees}.`,
    entityId: invoiceNumber,
    district,
    metadata: { invoiceNumber, clientName, overdueDays, balanceRupees },
  });
}

export function fireStockDepletionAlert({ category, inDepotCount, minReserve = 5, district = "Pan-India" }) {
  return createAlert({
    type: AlertType.STOCK_DEPLETION,
    severity: AlertSeverity.WARNING,
    title: `Low Depot Stock: ${category}`,
    message: `Available depot stock for ${category} has dropped to ${inDepotCount} unit(s) (Safety reserve: ${minReserve}).`,
    entityId: category,
    district,
    metadata: { category, inDepotCount, minReserve },
  });
}

export function fireSecurityViolationAlert({ actorId, attemptType, details, district = "Pan-India" }) {
  return createAlert({
    type: AlertType.SECURITY_VIOLATION,
    severity: AlertSeverity.CRITICAL,
    title: `Security Violation: ${attemptType}`,
    message: `Unauthorized attempt by ${actorId}: ${details}`,
    entityId: actorId,
    district,
    metadata: { actorId, attemptType, details },
  });
}

/**
 * Generates browser Web Push notification payload conforming to W3C Push API
 */
export function generateBrowserNotificationPayload(alert) {
  return {
    title: alert.title,
    body: alert.message,
    icon: "/icons/icon-192x192.png",
    badge: "/icons/badge-72x72.png",
    tag: alert.type,
    data: {
      alertId: alert.id,
      severity: alert.severity,
      entityId: alert.entityId,
      district: alert.district,
      url: `/portal?tab=alerts&id=${alert.id}`,
    },
    requireInteraction: alert.severity === AlertSeverity.CRITICAL,
  };
}

export function _resetAlertStore() {
  alerts = [];
}
