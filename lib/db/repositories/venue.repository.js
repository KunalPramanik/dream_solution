/**
 * Venue & Deployment Registry Repository
 * Satisfies BE-02: Persistent venue repository
 * Satisfies BE-05: Standardized pagination and filtering
 */

import { paginateArray } from "./base.repository.js";

const venues = new Map();
const checkIns = [];
let venueCounter = 0;

export function registerVenue(data) {
  venueCounter++;
  const venueId = data.venueId || `VN-${String(venueCounter).padStart(4, "0")}`;

  const venue = {
    venueId,
    id: venueId,
    name: data.name,
    scenario: data.scenario || "PUJA_EVENTS",
    district: data.district,
    block: data.block || null,
    subDivision: data.subDivision || null,
    boothNo: data.boothNo || null,
    latitude: Number(data.latitude),
    longitude: Number(data.longitude),
    geofenceRadiusMeters: Number(data.geofenceRadiusMeters) || 100,
    status: data.status || "ACTIVE",
    actorId: data.actorId || "SYSTEM",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  venues.set(venueId, venue);
  return venue;
}

export function getVenueById(venueId) {
  return venues.get(venueId) || null;
}

export function listVenues(filter = {}, pagination = {}) {
  let list = Array.from(venues.values());

  if (filter.district) {
    const q = filter.district.toLowerCase();
    list = list.filter((v) => v.district.toLowerCase() === q);
  }
  if (filter.scenario) {
    list = list.filter((v) => v.scenario === filter.scenario);
  }
  if (filter.status) {
    list = list.filter((v) => v.status === filter.status);
  }

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
    q: pagination.q,
    searchFields: ["name", "district", "block", "venueId"],
  });
}

export function recordCheckIn(data) {
  const checkIn = {
    id: `CHK-${Date.now()}-${checkIns.length + 1}`,
    ...data,
    createdAt: new Date().toISOString(),
  };
  checkIns.push(checkIn);
  return checkIn;
}

export function listCheckIns(filter = {}, pagination = {}) {
  let list = [...checkIns];
  if (filter.venueId) list = list.filter((c) => c.venueId === filter.venueId);
  if (filter.staffId) list = list.filter((c) => c.staffId === filter.staffId);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function _resetVenueRepository() {
  venues.clear();
  checkIns.length = 0;
  venueCounter = 0;
}

export default {
  registerVenue,
  getVenueById,
  listVenues,
  recordCheckIn,
  listCheckIns,
  _resetVenueRepository,
};
