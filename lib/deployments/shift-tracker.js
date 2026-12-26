/**
 * Shift Tracker, Attendance & Offline-Sync Engine
 * Implements PRD v2 §3, SPRINT.md Sprint 6 (Shift Tracker & Works offline then syncs)
 * Supports START, PERIODIC_HEARTBEAT, MAINTENANCE, and END events.
 * Timestamps in Indian Standard Time (IST: UTC+05:30).
 * Idempotent batch sync for offline-queued mobile events.
 * RFC-4180 compliant CSV export.
 */

import crypto from "crypto";
import { evaluateGeofence, getVenueById, GeofenceStatus } from "./venue-registry.js";
import { appendAuditLog } from "../audit/hash-chain.js";

export const ShiftEventType = {
  START: "START",
  PERIODIC_HEARTBEAT: "PERIODIC_HEARTBEAT",
  MAINTENANCE: "MAINTENANCE",
  END: "END",
};

let shiftEvents = [];
let processedClientEvents = new Set(); // For idempotency deduplication

/**
 * Converts a UTC ISO date string into Indian Standard Time (IST) formatted string.
 * Example: "01/11/2026, 15:30:00 IST"
 */
export function formatToIST(isoDateString) {
  const date = new Date(isoDateString);
  if (isNaN(date.getTime())) {
    return "INVALID_DATE";
  }

  // IST is UTC + 5 hours 30 minutes
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(date.getTime() + istOffsetMs);

  const pad = (n) => String(n).padStart(2, "0");
  const day = pad(istDate.getUTCDate());
  const month = pad(istDate.getUTCMonth() + 1);
  const year = istDate.getUTCFullYear();
  const hours = pad(istDate.getUTCHours());
  const minutes = pad(istDate.getUTCMinutes());
  const seconds = pad(istDate.getUTCSeconds());

  return `${day}/${month}/${year}, ${hours}:${minutes}:${seconds} IST`;
}

/**
 * Records a single real-time or synced shift event.
 */
export function recordShiftEvent({
  clientEventId = null,
  staffId,
  staffName = "Technician",
  venueId,
  eventType = ShiftEventType.PERIODIC_HEARTBEAT,
  latitude,
  longitude,
  gpsAccuracyMeters = 10,
  photoSelfieHash = null,
  telemetry = {},
  notes = "",
  timestamp = null,
  offlineSynced = false,
}) {
  if (!staffId || !venueId) {
    throw new Error("staffId and venueId are required.");
  }

  if (!Object.values(ShiftEventType).includes(eventType)) {
    throw new Error(`Invalid shift event type: ${eventType}`);
  }

  // Idempotency check if clientEventId is supplied
  if (clientEventId && processedClientEvents.has(clientEventId)) {
    return {
      duplicate: true,
      clientEventId,
      message: "Event already processed.",
    };
  }

  const venue = getVenueById(venueId);
  const eventTimeIso = timestamp ? new Date(timestamp).toISOString() : new Date().toISOString();
  const istFormatted = formatToIST(eventTimeIso);

  // Evaluate geofence
  let geofenceResult = null;
  if (latitude !== undefined && longitude !== undefined) {
    geofenceResult = evaluateGeofence({
      venueId,
      staffId,
      latitude,
      longitude,
      gpsAccuracyMeters,
      timestamp: eventTimeIso,
    });
  }

  const shiftEventId = `SH-${Date.now()}-${(crypto.randomBytes(2).readUInt16BE(0) % 10000).toString().padStart(4, "0")}`;

  const eventRecord = {
    shiftEventId,
    clientEventId: clientEventId || shiftEventId,
    staffId: String(staffId).trim(),
    staffName: String(staffName).trim(),
    venueId,
    venueName: venue ? venue.name : "Unknown Venue",
    district: venue ? venue.district : "Unknown District",
    eventType,
    timestamp: eventTimeIso,
    istTime: istFormatted,
    latitude: latitude !== undefined ? Number(latitude) : null,
    longitude: longitude !== undefined ? Number(longitude) : null,
    gpsAccuracyMeters: Number(gpsAccuracyMeters) || 0,
    geofenceStatus: geofenceResult ? geofenceResult.status : "UNVERIFIED",
    distanceFromVenueMeters: geofenceResult ? geofenceResult.distanceMeters : null,
    photoSelfieHash: photoSelfieHash || null,
    telemetry: telemetry || {},
    notes: String(notes || "").trim(),
    offlineSynced: Boolean(offlineSynced),
  };

  shiftEvents.push(eventRecord);

  if (clientEventId) {
    processedClientEvents.add(clientEventId);
  }

  appendAuditLog({
    actorId: staffId,
    actorRole: "technician",
    action: `SHIFT_${eventType}`,
    entityType: "SHIFT_EVENT",
    entityId: shiftEventId,
    payload: {
      venueId,
      eventType,
      geofenceStatus: eventRecord.geofenceStatus,
      offlineSynced,
    },
  });

  return eventRecord;
}

/**
 * Processes an offline batch synchronization queue uploaded by a client device.
 * Guarantees chronological order and idempotency.
 */
export function processOfflineSyncBatch({ deviceId, staffId, events = [] }) {
  if (!Array.isArray(events)) {
    throw new Error("Events payload must be an array.");
  }

  // Sort events chronologically by client timestamp
  const sortedEvents = [...events].sort((a, b) => {
    return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
  });

  const results = {
    totalReceived: events.length,
    processedCount: 0,
    duplicateCount: 0,
    errors: [],
    processedEvents: [],
  };

  for (const item of sortedEvents) {
    try {
      if (item.clientEventId && processedClientEvents.has(item.clientEventId)) {
        results.duplicateCount++;
        continue;
      }

      const processed = recordShiftEvent({
        clientEventId: item.clientEventId,
        staffId: staffId || item.staffId,
        staffName: item.staffName,
        venueId: item.venueId,
        eventType: item.eventType,
        latitude: item.latitude,
        longitude: item.longitude,
        gpsAccuracyMeters: item.gpsAccuracyMeters,
        photoSelfieHash: item.photoSelfieHash,
        telemetry: item.telemetry,
        notes: item.notes,
        timestamp: item.timestamp,
        offlineSynced: true,
      });

      results.processedCount++;
      results.processedEvents.push(processed);
    } catch (err) {
      results.errors.push({
        clientEventId: item.clientEventId,
        error: err.message,
      });
    }
  }

  return results;
}

export function listShiftEvents({
  staffId = null,
  venueId = null,
  district = null,
  eventType = null,
  limit = 100,
} = {}) {
  let list = [...shiftEvents];
  if (staffId) {
    list = list.filter((e) => e.staffId === staffId);
  }
  if (venueId) {
    list = list.filter((e) => e.venueId === venueId);
  }
  if (district && district !== "Pan-India") {
    list = list.filter((e) => e.district === district);
  }
  if (eventType) {
    list = list.filter((e) => e.eventType === eventType);
  }
  return list.slice(-limit).reverse();
}

/**
 * Generates an RFC-4180 compliant CSV export of shift events.
 */
export function exportShiftComplianceCSV({ staffId = null, venueId = null, district = null } = {}) {
  const events = listShiftEvents({ staffId, venueId, district, limit: 10000 });

  const headers = [
    "Date",
    "Shift ID",
    "Staff ID",
    "Staff Name",
    "Venue Name",
    "District",
    "Event Type",
    "IST Time",
    "Latitude",
    "Longitude",
    "Distance from Venue (m)",
    "Geofence Status",
    "GPS Accuracy (m)",
    "Offline Synced",
    "Notes",
  ];

  const escapeCSV = (val) => {
    if (val === null || val === undefined) return '""';
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = events.map((e) => [
    escapeCSV(e.timestamp.split("T")[0]),
    escapeCSV(e.shiftEventId),
    escapeCSV(e.staffId),
    escapeCSV(e.staffName),
    escapeCSV(e.venueName),
    escapeCSV(e.district),
    escapeCSV(e.eventType),
    escapeCSV(e.istTime),
    escapeCSV(e.latitude !== null ? e.latitude : "N/A"),
    escapeCSV(e.longitude !== null ? e.longitude : "N/A"),
    escapeCSV(e.distanceFromVenueMeters !== null ? e.distanceFromVenueMeters : "N/A"),
    escapeCSV(e.geofenceStatus),
    escapeCSV(e.gpsAccuracyMeters),
    escapeCSV(e.offlineSynced ? "Yes" : "No"),
    escapeCSV(e.notes),
  ]);

  return [headers.map(escapeCSV).join(","), ...rows.map((r) => r.join(","))].join("\r\n");
}

export const exportShiftEventsCSV = exportShiftComplianceCSV;

export function processBatchOfflineEvents(eventsArray) {
  const payload = Array.isArray(eventsArray) ? { events: eventsArray } : eventsArray;
  const res = processOfflineSyncBatch(payload);
  return {
    ...res,
    duplicatesCount: res.duplicateCount,
  };
}

export function _resetShiftStore() {
  shiftEvents = [];
  processedClientEvents.clear();
}
export const _resetShiftTracker = _resetShiftStore;
