/**
 * Venue & Deployment Registry Repository
 * Satisfies BE-02: Persistent venue repository (disk-backed + optional Prisma sync)
 * Satisfies BE-05: Standardized pagination and filtering
 */

import fs from "fs";
import path from "path";
import { paginateArray } from "./base.repository.js";
import { getPrisma } from "../prisma.js";

const VENUES_FILE = path.resolve(process.env.DATA_DIR || "./data", "venues-store.json");
const CHECKINS_FILE = path.resolve(process.env.DATA_DIR || "./data", "checkins-store.json");

const venues = new Map();
const checkIns = [];
let venueCounter = 0;

function isTestEnv() {
  return process.env.NODE_ENV === "test" || process.env.IS_TEST_SUITE === "true";
}

function loadVenuesFromDisk() {
  if (typeof window !== "undefined" || isTestEnv()) return;
  try {
    if (fs.existsSync(VENUES_FILE)) {
      const data = JSON.parse(fs.readFileSync(VENUES_FILE, "utf8"));
      for (const [id, v] of Object.entries(data)) {
        venues.set(id, v);
      }
      venueCounter = Math.max(venueCounter, venues.size);
    }
    if (fs.existsSync(CHECKINS_FILE)) {
      const list = JSON.parse(fs.readFileSync(CHECKINS_FILE, "utf8"));
      if (Array.isArray(list) && checkIns.length === 0) {
        checkIns.push(...list);
      }
    }
  } catch (err) {
    console.warn("[venue.repository] Failed to load disk state:", err.message);
  }
}

function saveVenuesToDisk() {
  if (typeof window !== "undefined" || isTestEnv()) return;
  try {
    fs.mkdirSync(path.dirname(VENUES_FILE), { recursive: true });
    const tmpV = `${VENUES_FILE}.tmp.${process.pid}`;
    fs.writeFileSync(tmpV, JSON.stringify(Object.fromEntries(venues), null, 2), "utf8");
    fs.renameSync(tmpV, VENUES_FILE);

    const tmpC = `${CHECKINS_FILE}.tmp.${process.pid}`;
    fs.writeFileSync(tmpC, JSON.stringify(checkIns.slice(-2000), null, 2), "utf8");
    fs.renameSync(tmpC, CHECKINS_FILE);
  } catch (err) {
    console.warn("[venue.repository] Failed to persist disk state:", err.message);
  }
}

loadVenuesFromDisk();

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
  saveVenuesToDisk();

  // Best-effort async write-through to PostgreSQL via Prisma when DATABASE_URL is active
  getPrisma()
    .then((prisma) => {
      if (!prisma) return;
      prisma.venue
        .upsert({
          where: { id: venueId },
          update: { name: venue.name, status: venue.status, geofenceRadiusMeters: venue.geofenceRadiusMeters },
          create: {
            id: venueId,
            name: venue.name,
            scenario: venue.scenario,
            district: venue.district,
            block: venue.block,
            subDivision: venue.subDivision,
            boothNo: venue.boothNo,
            latitude: venue.latitude,
            longitude: venue.longitude,
            geofenceRadiusMeters: venue.geofenceRadiusMeters,
            status: venue.status,
            actorId: venue.actorId,
          },
        })
        .catch(() => {});
    })
    .catch(() => {});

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
