/**
 * Venue Registration & Geofence Verification Engine
 * Implements PRD v2 §3, REVIEW_FIXES.md #10 & #9, and CODING_STANDARDS.md §6
 * High-precision Haversine geodesic calculation, accuracy-aware verification,
 * mock location detection, and owner-alerted geofence override.
 */

import crypto from "crypto";
import { appendAuditLog } from "../audit/hash-chain.js";
import { createAlert, AlertType, AlertSeverity } from "../alerts/alert-center.js";

export const ScenarioModule = {
  ELECTIONS: "ELECTIONS",
  BOARD_EXAMS: "BOARD_EXAMS",
  PUJA_EVENTS: "PUJA_EVENTS",
  INDUSTRIAL: "INDUSTRIAL",
  RESIDENTIAL: "RESIDENTIAL",
  MELA: "MELA",
};

export const GeofenceStatus = {
  INSIDE: "INSIDE",
  OUTSIDE: "OUTSIDE",
  RETRY_REQUIRED: "RETRY_REQUIRED",
  SPOOF_DETECTED: "SPOOF_DETECTED",
  OVERRIDDEN_INSIDE: "OVERRIDDEN_INSIDE",
};

// In-memory venue store and sequence tracker
let venueSequence = 0;
let venues = new Map();
let checkInHistory = []; // user history for speed & audit check

const EARTH_RADIUS_METERS = 6371000;
const MAX_FEASIBLE_SPEED_KMH = 150; // max reasonable road speed between check-ins

/**
 * Calculates geodesic distance between two coordinate pairs using Haversine formula.
 * Returns distance in meters.
 */
export function calculateHaversineDistance(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c * 100) / 100;
}

/**
 * Generates sequential venue ID: VN-YYMM-NNNN
 */
function generateVenueId() {
  venueSequence++;
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const nnnn = String(venueSequence).padStart(4, "0");
  return `VN-${yy}${mm}-${nnnn}`;
}

/**
 * Registers a new deployment venue with map coordinate lock and geofence radius.
 */
export function registerVenue({
  name,
  scenario = ScenarioModule.ELECTIONS,
  state = "West Bengal",
  district,
  block = "",
  municipality = "",
  village = "",
  ward = "",
  boothNo = "",
  pinCode,
  latitude,
  longitude,
  geofenceRadiusMeters = 100, // Default 100m per PRD §3
  contactPerson = "",
  contactPhone = "",
  actorId = "DS-OWNER-01",
}) {
  if (!name || !district || latitude === undefined || longitude === undefined) {
    throw new Error("Venue name, district, latitude, and longitude are required.");
  }

  const lat = Number(latitude);
  const lon = Number(longitude);
  if (isNaN(lat) || lat < -90 || lat > 90 || isNaN(lon) || lon < -180 || lon > 180) {
    throw new Error("Invalid GPS coordinates provided.");
  }

  const radius = Math.max(50, Math.trunc(Number(geofenceRadiusMeters)) || 100);

  const venueId = arguments[0]?.venueId || generateVenueId();
  const venue = {
    id: venueId,
    venueId,
    name: String(name).trim(),
    scenario,
    state: String(state).trim(),
    district: String(district).trim(),
    block: String(block).trim(),
    municipality: String(municipality).trim(),
    village: String(village).trim(),
    ward: String(ward).trim(),
    boothNo: String(boothNo).trim(),
    pinCode: String(pinCode || "").trim(),
    latitude: lat,
    longitude: lon,
    geofenceRadiusMeters: radius,
    contactPerson: String(contactPerson).trim(),
    contactPhone: String(contactPhone).trim(),
    active: true,
    registeredAt: new Date().toISOString(),
  };

  venues.set(venueId, venue);

  appendAuditLog({
    actorId,
    actorRole: "admin",
    action: "VENUE_REGISTERED",
    entityType: "VENUE",
    entityId: venueId,
    payload: { name: venue.name, district: venue.district, scenario, radius },
  });

  return venue;
}

export function getVenueById(venueId) {
  return venues.get(venueId) || null;
}

export function listVenues({ district = null, scenario = null, activeOnly = true } = {}) {
  let list = Array.from(venues.values());
  if (activeOnly) {
    list = list.filter((v) => v.active);
  }
  if (district && district !== "Pan-India") {
    list = list.filter((v) => v.district.toLowerCase() === district.toLowerCase());
  }
  if (scenario) {
    list = list.filter((v) => v.scenario === scenario);
  }
  return list;
}

/**
 * Accuracy-Aware Geofence & Spoof Evaluation Engine.
 */
export function evaluateGeofence({
  venueId,
  staffId = null,
  latitude,
  longitude,
  gpsAccuracyMeters = 10,
  isMock = false,
  timestamp = new Date().toISOString(),
}) {
  const venue = getVenueById(venueId);
  if (!venue) {
    throw new Error(`Venue with ID ${venueId} not found.`);
  }

  const lat = Number(latitude);
  const lon = Number(longitude);
  const accuracy = Math.max(0, Number(gpsAccuracyMeters) || 0);

  // 1. Mock location / GPS spoof detection
  if (isMock === true) {
    return {
      status: GeofenceStatus.SPOOF_DETECTED,
      flagged: true,
      reason: "Mock location provider detected on client device.",
      distanceMeters: null,
      venue,
    };
  }

  // 2. Velocity leap check against last known location for staffId
  if (staffId) {
    const lastCheckIn = [...checkInHistory]
      .reverse()
      .find((c) => c.staffId === staffId && c.status !== GeofenceStatus.SPOOF_DETECTED);

    if (lastCheckIn) {
      const timeDeltaMs = Math.max(0, new Date(timestamp).getTime() - new Date(lastCheckIn.timestamp).getTime());
      const timeDeltaHours = timeDeltaMs / (1000 * 3600);
      const leapDistKm = calculateHaversineDistance(lastCheckIn.latitude, lastCheckIn.longitude, lat, lon) / 1000;

      // If distance > 1 km and time is under 1 minute, or velocity exceeds 150 km/h within 2 hours
      if (
        leapDistKm > 1 &&
        (timeDeltaMs < 60000 ||
          (timeDeltaHours > 0 && timeDeltaHours < 2 && leapDistKm / timeDeltaHours > MAX_FEASIBLE_SPEED_KMH))
      ) {
        const velocityKmh = timeDeltaHours > 0 ? Math.round(leapDistKm / timeDeltaHours) : 9999;
        return {
          status: GeofenceStatus.SPOOF_DETECTED,
          flagged: true,
          reason: `Impossible physical velocity leap detected (${velocityKmh} km/h over ${Math.round(leapDistKm)} km).`,
          distanceMeters: Math.round(leapDistKm * 1000),
          venue,
        };
      }
    }
  }

  // 3. Compute geodesic distance to venue center
  const distanceMeters = calculateHaversineDistance(venue.latitude, venue.longitude, lat, lon);

  // 4. Accuracy-Aware Check (PRD §3 / REVIEW_FIXES #10):
  // If reported accuracy is wider than the geofence radius, the GPS circle overlaps uncertainty;
  // prompt for retake rather than wrongly failing the technician.
  if (accuracy > venue.geofenceRadiusMeters) {
    return {
      status: GeofenceStatus.RETRY_REQUIRED,
      promptRetry: true,
      reason: `GPS accuracy (${accuracy}m) is wider than geofence radius (${venue.geofenceRadiusMeters}m). Please move to open sky or wait for better satellite fix.`,
      distanceMeters,
      accuracyMeters: accuracy,
      venue,
    };
  }

  // 5. Standard inside/outside check
  if (distanceMeters <= venue.geofenceRadiusMeters) {
    return {
      status: GeofenceStatus.INSIDE,
      flagged: false,
      distanceMeters,
      accuracyMeters: accuracy,
      venue,
    };
  } else {
    const excessMeters = Math.round(distanceMeters - venue.geofenceRadiusMeters);
    return {
      status: GeofenceStatus.OUTSIDE,
      flagged: true,
      reason: `Outside geofence perimeter by ${excessMeters} meters.`,
      distanceMeters,
      excessMeters,
      accuracyMeters: accuracy,
      venue,
    };
  }
}

/**
 * Records a check-in event, handling geofence validation, override workflow,
 * cryptographic audit logging, and owner alerting.
 */
export function recordCheckIn({
  staffId,
  venueId,
  latitude,
  longitude,
  gpsAccuracyMeters = 10,
  isMock = false,
  override = false,
  overrideReason = "",
  actorRole = "technician",
  ipAddress = "127.0.0.1",
}) {
  if (!staffId || !venueId) {
    throw new Error("staffId and venueId are required.");
  }

  const evalResult = evaluateGeofence({
    venueId,
    staffId,
    latitude,
    longitude,
    gpsAccuracyMeters,
    isMock,
  });

  let finalStatus = evalResult.status;
  let overridden = false;

  if (evalResult.status === GeofenceStatus.SPOOF_DETECTED) {
    // Alert owner immediately of spoof attempt
    createAlert({
      type: AlertType.SPOOF_ATTEMPT_ALERT,
      severity: AlertSeverity.CRITICAL,
      title: "GPS Spoofing Attempt Detected",
      message: `Staff ${staffId} attempted check-in at ${evalResult.venue.name} with spoofed GPS coordinates: ${evalResult.reason}`,
      entityId: staffId,
      district: evalResult.venue.district,
      metadata: { venueId, latitude, longitude, isMock },
    });

    appendAuditLog({
      actorId: staffId,
      actorRole,
      action: "GEOFENCE_SPOOF_DETECTED",
      entityType: "CHECK_IN",
      entityId: venueId,
      payload: { staffId, reason: evalResult.reason, latitude, longitude },
      ipAddress,
    });

    const checkInRecord = {
      checkInId: `CHK-${Date.now()}-${(crypto.randomBytes(2).readUInt16BE(0) % 1000).toString().padStart(3, "0")}`,
      staffId,
      venueId,
      status: GeofenceStatus.SPOOF_DETECTED,
      flagged: true,
      distanceMeters: evalResult.distanceMeters,
      accuracyMeters: evalResult.accuracyMeters,
      reason: evalResult.reason,
      timestamp: new Date().toISOString(),
    };
    checkInHistory.push(checkInRecord);
    return checkInRecord;
  }

  if (evalResult.status === GeofenceStatus.OUTSIDE) {
    if (override === true) {
      // Validate override reason per PRD §1 & REVIEW_FIXES #9
      if (!overrideReason || String(overrideReason).trim().length < 10) {
        throw new Error("A detailed override reason of at least 10 characters is mandatory to override geofence.");
      }

      finalStatus = GeofenceStatus.OVERRIDDEN_INSIDE;
      overridden = true;

      // Cryptographic audit log for override
      appendAuditLog({
        actorId: staffId,
        actorRole,
        action: "GEOFENCE_OVERRIDE",
        entityType: "CHECK_IN",
        entityId: venueId,
        payload: {
          staffId,
          venueId,
          distanceMeters: evalResult.distanceMeters,
          excessMeters: evalResult.excessMeters,
          overrideReason: String(overrideReason).trim(),
        },
        ipAddress,
      });

      // Emit instant alert to owner
      createAlert({
        type: AlertType.GEOFENCE_OVERRIDE_ALERT,
        severity: AlertSeverity.HIGH,
        title: "Geofence Override Executed",
        message: `Staff ${staffId} logged an authorized geofence override at ${evalResult.venue.name} (${evalResult.excessMeters}m outside). Reason: ${overrideReason}`,
        entityId: staffId,
        district: evalResult.venue.district,
        metadata: { venueId, excessMeters: evalResult.excessMeters, overrideReason },
      });
    }
  }

  const checkInRecord = {
    checkInId: `CHK-${Date.now()}-${(crypto.randomBytes(2).readUInt16BE(0) % 1000).toString().padStart(3, "0")}`,
    staffId,
    venueId,
    latitude: Number(latitude),
    longitude: Number(longitude),
    status: finalStatus,
    flagged: evalResult.flagged && !overridden,
    promptRetry: evalResult.promptRetry || false,
    distanceMeters: evalResult.distanceMeters,
    accuracyMeters: evalResult.accuracyMeters,
    overridden,
    overrideReason: overridden ? String(overrideReason).trim() : null,
    reason: evalResult.reason || null,
    timestamp: new Date().toISOString(),
  };

  checkInHistory.push(checkInRecord);
  return checkInRecord;
}

export function listCheckIns({ staffId = null, venueId = null, limit = 50 } = {}) {
  let list = [...checkInHistory];
  if (staffId) {
    list = list.filter((c) => c.staffId === staffId);
  }
  if (venueId) {
    list = list.filter((c) => c.venueId === venueId);
  }
  return list.slice(-limit).reverse();
}

export const getVenuesList = listVenues;

export function _resetVenueStore() {
  venueSequence = 0;
  venues.clear();
  checkInHistory = [];
}

export const _resetVenuesStore = _resetVenueStore;
export const _resetVenueRegistry = _resetVenueStore;
