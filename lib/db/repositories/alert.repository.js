/**
 * System Alerts & Notification Center Repository
 * Satisfies BE-02: Persistent alerts repository
 * Satisfies PRD §9: System alerts, severities and dismissals
 */

import { paginateArray } from "./base.repository.js";

const alerts = [];
let alertCounter = 0;

export function dispatchAlert(data) {
  alertCounter++;
  const alertId = `ALT-${Date.now()}-${alertCounter}`;

  const alert = {
    id: alertId,
    alertId,
    title: data.title || "System Alert",
    message: data.message || "",
    severity: data.severity || "INFO",
    type: data.type || "SYSTEM_GENERAL",
    metadata: data.metadata || {},
    seen: false,
    createdAt: new Date().toISOString(),
  };

  alerts.unshift(alert);
  return alert;
}

export function listAlerts(filter = {}, pagination = {}) {
  let list = [...alerts];
  if (filter.severity) list = list.filter((a) => a.severity === filter.severity);
  if (filter.type) list = list.filter((a) => a.type === filter.type);
  if (filter.unseenOnly) list = list.filter((a) => !a.seen);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function markAlertSeen(alertId) {
  const alert = alerts.find((a) => a.id === alertId || a.alertId === alertId);
  if (alert) {
    alert.seen = true;
    return true;
  }
  return false;
}

export function _resetAlertRepository() {
  alerts.length = 0;
  alertCounter = 0;
}

export default {
  dispatchAlert,
  listAlerts,
  markAlertSeen,
  _resetAlertRepository,
};
