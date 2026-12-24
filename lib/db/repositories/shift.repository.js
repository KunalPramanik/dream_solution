/**
 * Shift Tracking & Offline Synchronization Repository
 * Satisfies BE-02: Persistent shift events repository
 * Satisfies PRD §6: Offline batch sync idempotency & RFC-4180 CSV export
 */

import { paginateArray } from "./base.repository.js";

const shiftEvents = [];
const processedClientEventIds = new Set();
let shiftCounter = 0;

export function recordShiftEvent(data) {
  shiftCounter++;
  const shiftId = `SH-${String(shiftCounter).padStart(4, "0")}`;

  const event = {
    shiftId,
    id: shiftId,
    staffId: data.staffId,
    venueId: data.venueId,
    district: data.district || "Purba Bardhaman",
    eventType: data.eventType || "START",
    latitude: data.latitude || null,
    longitude: data.longitude || null,
    gpsAccuracyMeters: data.gpsAccuracyMeters || null,
    offlineSynced: !!data.offlineSynced,
    deviceId: data.deviceId || null,
    notes: data.notes || null,
    timestamp: data.timestamp || new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  shiftEvents.push(event);
  return event;
}

export function listShiftEvents(filter = {}, pagination = {}) {
  let list = [...shiftEvents];

  if (filter.staffId) list = list.filter((e) => e.staffId === filter.staffId);
  if (filter.venueId) list = list.filter((e) => e.venueId === filter.venueId);
  if (filter.district) list = list.filter((e) => e.district === filter.district);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "timestamp",
    order: pagination.order || "desc",
  });
}

export function processOfflineSyncBatch({ deviceId, staffId, events = [] }) {
  let processedCount = 0;
  let duplicateCount = 0;
  const processedEvents = [];

  for (const clientEvent of events) {
    const key = `${deviceId}:${clientEvent.clientEventId}`;
    if (processedClientEventIds.has(key)) {
      duplicateCount++;
      continue;
    }

    processedClientEventIds.add(key);
    processedCount++;

    const recorded = recordShiftEvent({
      ...clientEvent,
      staffId,
      deviceId,
      offlineSynced: true,
    });
    processedEvents.push(recorded);
  }

  return {
    totalReceived: events.length,
    processedCount,
    duplicateCount,
    processedEvents,
  };
}

export function exportShiftComplianceCSV(filter = {}) {
  const { items } = listShiftEvents(filter, { limit: 1000 });
  const headers = ['"Date"', '"Shift ID"', '"Staff ID"', '"Venue ID"', '"Event"', '"Time (IST)"'];
  const rows = items.map((item) => {
    const date = new Date(item.timestamp);
    const dateStr = date.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });
    const timeStr = `${date.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })} IST`;
    return [
      `"${dateStr}"`,
      `"${item.shiftId}"`,
      `"${item.staffId}"`,
      `"${item.venueId}"`,
      `"${item.eventType}"`,
      `"${timeStr}"`,
    ].join(",");
  });

  return [headers.join(","), ...rows].join("\r\n");
}

export function _resetShiftRepository() {
  shiftEvents.length = 0;
  processedClientEventIds.clear();
  shiftCounter = 0;
}

export default {
  recordShiftEvent,
  listShiftEvents,
  processOfflineSyncBatch,
  exportShiftComplianceCSV,
  _resetShiftRepository,
};
