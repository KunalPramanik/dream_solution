import assert from "assert";
import { generateStaffId, generateStaffIdParallel, StaffType, _resetIdSequences } from "../lib/staff/id-generator.js";

console.log("=== RUNNING STAFF AUTO-ID HIGH CONCURRENCY TEST (1000 parallel creates) ===");

_resetIdSequences();

const COUNT = 1000;
const generatedIds = await generateStaffIdParallel(StaffType.TEMPORARY, COUNT);

assert.strictEqual(generatedIds.length, COUNT, `Must return exactly ${COUNT} IDs`);

const uniqueIds = new Set(generatedIds);
assert.strictEqual(
  uniqueIds.size,
  COUNT,
  `Gate Item: All ${COUNT} parallel generated IDs must be 1000% unique without collisions! (Duplicates found: ${COUNT - uniqueIds.size})`
);

// Format verification
const sample = generatedIds[0];
assert.ok(/^DS-T-\d{4}-\d{4}$/.test(sample), `ID ${sample} must match format DS-T-YYMM-NNNN`);
const last = generatedIds[COUNT - 1];
assert.ok(/^DS-T-\d{4}-\d{4}$/.test(last), `ID ${last} must match format DS-T-YYMM-NNNN`);

console.log(`✓ Gate Item Passed: 1000 parallel IDs generated collision-free (First: ${sample}, 1000th: ${last}).`);
console.log("=== ALL STAFF ID CONCURRENCY TESTS PASSED ===\n");
