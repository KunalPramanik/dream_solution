import assert from "assert";
import {
  getCurrentRates,
  getPublishedRates,
  updateRates,
  publishRatesToWebsite,
  createRateQuote,
  _resetRateMatrix,
} from "../lib/commercial/rate-matrix.js";

console.log("=== RUNNING RATES SYNC & QUOTE INTEGRITY TESTS ===");

_resetRateMatrix();

// 1. Initial State: Version 1
const initial = getCurrentRates();
assert.strictEqual(initial.version, 1);
assert.strictEqual(initial.rates["CP Plus Dome 4MP"].dailyRentalPaise, 25000); // ₹250.00

// 2. Generate Quote 1 using Version 1 rates (10 cameras for 1 day = ₹2,500.00)
const quote1 = createRateQuote([{ name: "CP Plus Dome 4MP", quantity: 10 }], 1);
assert.strictEqual(quote1.rateVersionApplied, 1);
assert.strictEqual(quote1.subtotalDailyRentPaise, 250000); // ₹2,500.00
assert.strictEqual(quote1.subtotalDailyRentRupees, "2500.00");
console.log(`✓ Step 1: Historical Quote 1 bound to Rate Version v1 (₹${quote1.subtotalDailyRentRupees}).`);

// 3. Owner updates daily rent in Portal to ₹350.00 (35000 paise)
const v2Record = updateRates({
  newRates: {
    "CP Plus Dome 4MP": { dailyRentalPaise: 35000, purchasePaise: 380000, category: "CCTV_CAMERA" },
  },
  reason: "Durga Puja seasonal peak demand revision",
  actorId: "DS-OWNER-01",
});
assert.strictEqual(v2Record.version, 2);

// 4. Owner Publishes Version 2 to Public Website
const publishResult = publishRatesToWebsite("DS-OWNER-01");
assert.strictEqual(publishResult.success, true);
assert.strictEqual(publishResult.publishedVersion, 2);
assert.ok(publishResult.syncLatencySec < 60, "Sync latency must be < 60 seconds");

// 5. GATE ITEM VERIFICATION: Website immediately sees updated rent (< 60s)
const publicRates = getPublishedRates();
assert.strictEqual(publicRates.version, 2);
assert.strictEqual(publicRates.rates["CP Plus Dome 4MP"].dailyRentalPaise, 35000); // Now ₹350.00
assert.ok(publicRates.lastPublishedAgoSec < 60, "Gate Requirement: New rent visible on website within 60s");
console.log(`✓ Gate Item Passed: Rent change published to website within ${publicRates.lastPublishedAgoSec}s (Rent: ₹350.00).`);

// 6. GATE ITEM VERIFICATION: Historical Quote 1 remains completely unchanged!
const quote1Rechecked = createRateQuote([{ name: "CP Plus Dome 4MP", quantity: 10 }], quote1.rateVersionApplied);
assert.strictEqual(quote1Rechecked.rateVersionApplied, 1);
assert.strictEqual(quote1Rechecked.subtotalDailyRentPaise, 250000);
assert.strictEqual(quote1Rechecked.subtotalDailyRentRupees, "2500.00", "Gate Requirement: Old quote must remain unchanged!");
console.log("✓ Gate Item Passed: Historical Quote 1 remains completely unchanged at ₹2,500.00.");

// 7. New Quote 2 generated with current published rates uses v2 (10 cameras = ₹3,500.00)
const quote2 = createRateQuote([{ name: "CP Plus Dome 4MP", quantity: 10 }]);
assert.strictEqual(quote2.rateVersionApplied, 2);
assert.strictEqual(quote2.subtotalDailyRentPaise, 350000);
assert.strictEqual(quote2.subtotalDailyRentRupees, "3500.00");
console.log("✓ New Quote 2 successfully created with updated v2 published rates (₹3,500.00).");

console.log("=== ALL RATES SYNC & QUOTE INTEGRITY TESTS PASSED ===\n");
