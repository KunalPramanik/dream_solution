import {
  getStates,
  getDistricts,
  getSubDivisions,
  getBlocksAndMunicipalities,
  getVillagesAndLocalities,
  getVenues,
} from "../../../../../lib/geo/geo-search-engine.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const level = searchParams.get("level") || "states";
    const stateId = searchParams.get("stateId") || "WB";
    const districtId = searchParams.get("districtId");
    const subDivId = searchParams.get("subDivId");
    const blockId = searchParams.get("blockId");
    const villageId = searchParams.get("villageId");

    switch (level) {
      case "states":
        return json({ success: true, count: 36, states: getStates() });

      case "districts": {
        const districts = getDistricts(stateId);
        return json({ success: true, stateId, count: districts.length, districts });
      }

      case "subdivisions": {
        if (!districtId) {
          return json({ error: "districtId is required for subdivisions" }, { status: 400 });
        }
        const subdivisions = getSubDivisions(districtId);
        return json({ success: true, districtId, count: subdivisions.length, subdivisions });
      }

      case "blocks": {
        if (!districtId) {
          return json({ error: "districtId is required for blocks" }, { status: 400 });
        }
        const blocks = getBlocksAndMunicipalities(districtId, subDivId);
        return json({ success: true, districtId, count: blocks.length, blocks });
      }

      case "villages": {
        if (!blockId) {
          return json({ error: "blockId is required for villages" }, { status: 400 });
        }
        const villages = getVillagesAndLocalities(blockId);
        return json({ success: true, blockId, count: villages.length, villages });
      }

      case "venues": {
        if (!villageId) {
          return json({ error: "villageId is required for venues" }, { status: 400 });
        }
        const venues = getVenues(villageId);
        return json({ success: true, villageId, count: venues.length, venues });
      }

      default:
        return json({ error: `Unknown hierarchy level: ${level}` }, { status: 400 });
    }
  } catch (err) {
    return json({ error: "Error fetching location hierarchy." }, { status: 500 });
  }
}
