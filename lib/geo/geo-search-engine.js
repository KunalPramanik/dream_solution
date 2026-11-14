import { PAN_INDIA_STATES_AND_UTS, getStateById } from "./pan-india-master.js";
import {
  WEST_BENGAL_DISTRICTS,
  WEST_BENGAL_SUBDIVISIONS,
  WEST_BENGAL_BLOCKS_AND_MUNICIPALITIES,
  WEST_BENGAL_VILLAGES_AND_LOCALITIES,
  WEST_BENGAL_VENUES,
} from "./west-bengal-hierarchy.js";
import { getCustomLocations, CustomLocationStatus } from "./custom-location-store.js";

// Fast lookup indices
const pinIndex = new Map(); // pin -> [village records]
const villageById = new Map();
const blockById = new Map();
const districtById = new Map();

function buildIndices() {
  pinIndex.clear();
  villageById.clear();
  blockById.clear();
  districtById.clear();

  for (const d of WEST_BENGAL_DISTRICTS) {
    districtById.set(d.id, d);
  }

  for (const b of WEST_BENGAL_BLOCKS_AND_MUNICIPALITIES) {
    blockById.set(b.id, b);
  }

  for (const v of WEST_BENGAL_VILLAGES_AND_LOCALITIES) {
    villageById.set(v.id, v);
    if (v.pin) {
      const list = pinIndex.get(v.pin) || [];
      list.push(v);
      pinIndex.set(v.pin, list);
    }
  }
}

buildIndices();

export function getStates() {
  return PAN_INDIA_STATES_AND_UTS;
}

export function getDistricts(stateId = "WB") {
  const normState = String(stateId || "").toUpperCase();
  if (normState === "WB" || normState === "WEST BENGAL" || normState === "19") {
    return WEST_BENGAL_DISTRICTS;
  }
  // For other states in pan-India scope, return placeholder representation matching LGD count
  const stateMeta = getStateById(normState);
  if (!stateMeta) return [];
  return Array.from({ length: stateMeta.districtCount }, (_, idx) => ({
    id: `${stateMeta.id}-DIST-${String(idx + 1).padStart(2, "0")}`,
    name: `${stateMeta.name} District ${idx + 1}`,
    stateId: stateMeta.id,
    districtCode: `${stateMeta.code}${String(idx + 1).padStart(2, "0")}`,
  }));
}

export function getSubDivisions(districtId) {
  return WEST_BENGAL_SUBDIVISIONS.filter((sd) => sd.districtId === districtId);
}

export function getBlocksAndMunicipalities(districtId, subDivId = null) {
  let list = WEST_BENGAL_BLOCKS_AND_MUNICIPALITIES.filter((b) => b.districtId === districtId);
  if (subDivId) {
    list = list.filter((b) => b.subDivId === subDivId);
  }

  // Include active approved custom blocks/municipalities
  const custom = getCustomLocations({ status: CustomLocationStatus.ACTIVE, parentId: districtId });
  const customBlocks = custom.filter((c) => c.type === "BLOCK" || c.type === "MUNICIPALITY");

  return [...list, ...customBlocks];
}

export function getVillagesAndLocalities(blockId) {
  const list = WEST_BENGAL_VILLAGES_AND_LOCALITIES.filter((v) => v.blockId === blockId);

  // Include active approved custom villages
  const custom = getCustomLocations({ status: CustomLocationStatus.ACTIVE, parentId: blockId });
  const customVillages = custom.filter((c) => c.type === "VILLAGE" || c.type === "LOCALITY");

  return [...list, ...customVillages];
}

export function getVenues(villageOrLocalityId) {
  const venues = WEST_BENGAL_VENUES.filter((v) => v.villageId === villageOrLocalityId);

  // Include active approved custom venues
  const custom = getCustomLocations({ status: CustomLocationStatus.ACTIVE, parentId: villageOrLocalityId });
  const customVenues = custom.filter((c) => ["BOOTH", "EXAM_CENTRE", "PUJA_PANDAL"].includes(c.type));

  return [...venues, ...customVenues];
}

export function resolvePin(pinCode) {
  const cleanPin = String(pinCode || "").trim();
  const matches = pinIndex.get(cleanPin) || [];
  if (matches.length === 0) {
    return null;
  }

  const primary = matches[0];
  const block = blockById.get(primary.blockId);
  const district = block ? districtById.get(block.districtId) : null;

  return {
    pin: cleanPin,
    state: "West Bengal",
    district: district ? district.name : "Purba Bardhaman",
    districtId: district ? district.id : null,
    block: block ? block.name : null,
    blockId: block ? block.id : null,
    policeStation: primary.policeStation || (block ? block.policeStation : null),
    villages: matches.map((m) => ({ id: m.id, name: m.name, gp: m.gp, boothCount: m.boothCount })),
  };
}

export function searchLocations(query, limit = 20) {
  const q = String(query || "").trim().toLowerCase();
  if (!q) return [];

  const results = [];

  // Match states
  for (const s of PAN_INDIA_STATES_AND_UTS) {
    if (s.name.toLowerCase().includes(q) || s.id.toLowerCase() === q) {
      results.push({ type: "STATE", id: s.id, name: s.name, state: s.name });
    }
  }

  // Match districts
  for (const d of WEST_BENGAL_DISTRICTS) {
    if (d.name.toLowerCase().includes(q)) {
      results.push({ type: "DISTRICT", id: d.id, name: d.name, district: d.name, state: "West Bengal" });
    }
  }

  // Match blocks / municipalities
  for (const b of WEST_BENGAL_BLOCKS_AND_MUNICIPALITIES) {
    if (b.name.toLowerCase().includes(q) || (b.policeStation && b.policeStation.toLowerCase().includes(q))) {
      const d = districtById.get(b.districtId);
      results.push({
        type: b.type,
        id: b.id,
        name: b.name,
        policeStation: b.policeStation,
        district: d ? d.name : "",
        state: "West Bengal",
      });
    }
  }

  // Match villages / PIN
  for (const v of WEST_BENGAL_VILLAGES_AND_LOCALITIES) {
    if (v.name.toLowerCase().includes(q) || (v.pin && v.pin.includes(q)) || (v.gp && v.gp.toLowerCase().includes(q))) {
      const b = blockById.get(v.blockId);
      const d = b ? districtById.get(b.districtId) : null;
      results.push({
        type: "VILLAGE",
        id: v.id,
        name: v.name,
        gp: v.gp,
        pin: v.pin,
        policeStation: v.policeStation,
        block: b ? b.name : "",
        district: d ? d.name : "",
        state: "West Bengal",
        boothCount: v.boothCount,
      });
    }
    if (results.length >= limit) break;
  }

  return results.slice(0, limit);
}
