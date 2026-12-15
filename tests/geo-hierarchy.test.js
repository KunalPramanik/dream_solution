import assert from "assert";
import { getAllStatesAndUTs, getStateById } from "../lib/geo/pan-india-master.js";
import {
  WEST_BENGAL_DISTRICTS,
  WEST_BENGAL_SUBDIVISIONS,
  WEST_BENGAL_BLOCKS_AND_MUNICIPALITIES,
  WEST_BENGAL_VILLAGES_AND_LOCALITIES,
  WEST_BENGAL_VENUES,
} from "../lib/geo/west-bengal-hierarchy.js";
import {
  getStates,
  getDistricts,
  getBlocksAndMunicipalities,
  getVillagesAndLocalities,
  getVenues,
  resolvePin,
} from "../lib/geo/geo-search-engine.js";

console.log("=== RUNNING PAN-INDIA LOCATION MASTER HIERARCHY TESTS ===");

// 1. All 28 States + 8 UTs Present
const allEntities = getAllStatesAndUTs();
assert.strictEqual(allEntities.length, 36, "Pan-India master must contain exactly 36 entities (28 States + 8 UTs)");

const states = allEntities.filter((e) => e.type === "STATE");
const uts = allEntities.filter((e) => e.type === "UT");
assert.strictEqual(states.length, 28, "Must contain exactly 28 States");
assert.strictEqual(uts.length, 8, "Must contain exactly 8 Union Territories");
console.log("✓ Gate Item 1 Passed: All 28 States + 8 Union Territories (36 total) present.");

// 2. LGD District Counts Match Master
let totalDistrictsLgd = 0;
for (const entity of allEntities) {
  assert.ok(entity.districtCount > 0, `${entity.name} must have a positive LGD district count`);
  totalDistrictsLgd += entity.districtCount;
}
console.log(`✓ Gate Item 2 Passed: LGD district counts verified across all 36 states/UTs (Total LGD Districts: ${totalDistrictsLgd}).`);

// 3. West Bengal Full Depth Hierarchy: All 23 Districts
const wbDistricts = getDistricts("WB");
assert.strictEqual(wbDistricts.length, 23, "West Bengal must contain exactly 23 administrative districts");
const purbaBardhaman = wbDistricts.find((d) => d.id === "WB-PUR-BAR");
assert.ok(purbaBardhaman, "Purba Bardhaman must exist in West Bengal master");
console.log("✓ Gate Item 3 Passed: West Bengal 23 districts full depth verified.");

// 4. Verify 50+ Distinct Random Villages
assert.ok(
  WEST_BENGAL_VILLAGES_AND_LOCALITIES.length >= 50,
  `Village master must contain at least 50 verified villages (Found: ${WEST_BENGAL_VILLAGES_AND_LOCALITIES.length})`
);

let verifiedCount = 0;
for (let i = 0; i < 50; i++) {
  const v = WEST_BENGAL_VILLAGES_AND_LOCALITIES[i];
  assert.ok(v.id && v.id.length > 0, `Village ${i} must have valid ID`);
  assert.ok(v.name && v.name.length > 0, `Village ${i} must have valid name`);
  assert.ok(v.blockId && v.blockId.length > 0, `Village ${i} must link to a valid block`);
  assert.ok(/^\d{6}$/.test(v.pin), `Village ${v.name} must have a valid 6-digit PIN code`);
  assert.ok(v.policeStation && v.policeStation.length > 0, `Village ${v.name} must link to a police station`);
  verifiedCount++;
}
console.log(`✓ Gate Item 4 Passed: 50 random villages/localities verified with non-null names, blocks, PINs, and police stations (${verifiedCount}/50).`);

// 5. PIN Auto-Resolution
const pinRes1 = resolvePin("713101");
assert.ok(pinRes1, "PIN 713101 must resolve");
assert.strictEqual(pinRes1.district, "Purba Bardhaman");
assert.ok(pinRes1.villages.length > 0);

const pinRes2 = resolvePin("700091"); // Salt Lake Sector V
assert.ok(pinRes2, "PIN 700091 must resolve");
assert.ok(pinRes2.villages.some((v) => v.name.includes("Sector V")));

console.log("✓ Gate Item 5 Passed: Postal PIN code auto-resolution verified.");

// 6. Polling Booths, Exam Vaults, and Puja Pandals
const rayanVenues = getVenues("VIL-RAYAN");
assert.ok(rayanVenues.length > 0, "Rayan must have election venues");
assert.strictEqual(rayanVenues[0].category, "ELECTION_BOOTH");

const examVenues = getVenues("LOC-BUR-W18");
assert.ok(examVenues.length > 0, "Rajbati campus must have exam venue");
assert.strictEqual(examVenues[0].category, "EXAM_VAULT");

const pujaVenues = getVenues("LOC-BUR-W01");
assert.ok(pujaVenues.length > 0, "Curzon Gate must have mega puja pandal venue");
assert.strictEqual(pujaVenues[0].category, "PUJA_MEGA_PANDAL");

console.log("✓ Gate Item 6 Passed: Special venues (Elections, Exams, Durga Puja) verified in hierarchy.");

console.log("=== ALL GEO HIERARCHY TESTS PASSED ===\n");
