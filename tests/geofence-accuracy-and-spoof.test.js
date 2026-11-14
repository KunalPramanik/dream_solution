import assert from "assert";
import {
  registerVenue,
  evaluateGeofence,
  recordCheckIn,
  listCheckIns,
  ScenarioModule,
  GeofenceStatus,
  calculateHaversineDistance,
  _resetVenueStore,
} from "../lib/deployments/venue-registry.js";
import { _resetAlertStore, listAlerts, AlertType } from "../lib/alerts/alert-center.js";
import { verifyAuditChain, _resetAuditChain } from "../lib/audit/hash-chain.js";

async function runGeofenceTests() {
  console.log("=== RUNNING GEOFENCE ACCURACY, SPOOF & OVERRIDE TESTS ===");
  _resetVenueStore();
  _resetAlertStore();
  _resetAuditChain();

  // Venue coordinates: Burdwan Town Hall (Purba Bardhaman)
  const venueLat = 23.2415;
  const venueLon = 87.8631;

  // 1. Register Venue (Default 100m radius)
  const electionVenue = registerVenue({
    name: "Burdwan Town Hall Counting Center",
    scenario: ScenarioModule.ELECTIONS,
    state: "West Bengal",
    district: "Purba Bardhaman",
    block: "Burdwan I",
    municipality: "Burdwan Municipality",
    boothNo: "BH-101",
    pinCode: "713101",
    latitude: venueLat,
    longitude: venueLon,
    geofenceRadiusMeters: 100,
  });

  assert.ok(electionVenue.venueId.startsWith("VN-"), "Venue ID format valid");
  assert.strictEqual(electionVenue.geofenceRadiusMeters, 100, "Geofence radius set to 100m");
  console.log(`✓ Test 1 Passed: Venue registered (${electionVenue.venueId}) with 100m geofence.`);

  // 2. Gate Item: Inside check-in within radius passes
  // Point 30 meters away from center
  const insideLat = 23.2417; // approx 22 meters north
  const insideLon = 87.8631;
  const insideEval = evaluateGeofence({
    venueId: electionVenue.venueId,
    latitude: insideLat,
    longitude: insideLon,
    gpsAccuracyMeters: 8,
  });

  assert.strictEqual(insideEval.status, GeofenceStatus.INSIDE, "Inside status confirmed");
  assert.strictEqual(insideEval.flagged, false, "Not flagged");
  assert.ok(insideEval.distanceMeters <= 100, "Distance within 100m");
  console.log(`✓ Test 2 Passed: Inside check-in verified (${insideEval.distanceMeters}m from center).`);

  // 3. Gate Item: An outside check-in is flagged
  // Point 250 meters away (outside 100m radius)
  const outsideLat = 23.2438;
  const outsideLon = 87.8631;
  const outsideEval = evaluateGeofence({
    venueId: electionVenue.venueId,
    latitude: outsideLat,
    longitude: outsideLon,
    gpsAccuracyMeters: 10,
  });

  assert.strictEqual(outsideEval.status, GeofenceStatus.OUTSIDE, "Outside status confirmed");
  assert.strictEqual(outsideEval.flagged, true, "Outside check-in is flagged");
  assert.ok(outsideEval.excessMeters > 0, "Excess distance computed");
  console.log(`✓ Gate Item Passed: Outside check-in flagged (${outsideEval.distanceMeters}m distance, ${outsideEval.excessMeters}m outside).`);

  // 4. Gate Item: Low-accuracy GPS prompts a retry
  // Even if within coordinates, if reported accuracy is 120m (> 100m radius), prompt retry!
  const lowAccEval = evaluateGeofence({
    venueId: electionVenue.venueId,
    latitude: venueLat,
    longitude: venueLon,
    gpsAccuracyMeters: 125, // Wider than 100m radius
  });

  assert.strictEqual(lowAccEval.status, GeofenceStatus.RETRY_REQUIRED, "Low accuracy status is RETRY_REQUIRED");
  assert.strictEqual(lowAccEval.promptRetry, true, "promptRetry flag is true");
  assert.ok(lowAccEval.reason.includes("wider than geofence radius"), "Informative retry reason provided");
  console.log(`✓ Gate Item Passed: Low-accuracy GPS (125m > 100m) prompts retry: "${lowAccEval.reason}".`);

  // 5. Gate Item: Spoof / mock-location flagged
  // Case A: Mock location provider enabled
  const mockEval = evaluateGeofence({
    venueId: electionVenue.venueId,
    latitude: venueLat,
    longitude: venueLon,
    gpsAccuracyMeters: 5,
    isMock: true,
  });

  assert.strictEqual(mockEval.status, GeofenceStatus.SPOOF_DETECTED, "Mock provider detected");
  assert.strictEqual(mockEval.flagged, true, "Mock location flagged");
  console.log("✓ Gate Item Passed: Mock location provider flagged as SPOOF_DETECTED.");

  // Case B: Impossible velocity jump check (> 150 km/h)
  const staffId = "DS-T-2611-0005";
  // Initial check-in at Burdwan
  recordCheckIn({
    staffId,
    venueId: electionVenue.venueId,
    latitude: venueLat,
    longitude: venueLon,
    gpsAccuracyMeters: 10,
  });

  // Sudden check-in 100 km away in Kolkata 2 minutes later
  const kolkataLat = 22.5726;
  const kolkataLon = 88.3639;
  const jumpEval = evaluateGeofence({
    venueId: electionVenue.venueId,
    staffId,
    latitude: kolkataLat,
    longitude: kolkataLon,
    gpsAccuracyMeters: 10,
  });

  assert.strictEqual(jumpEval.status, GeofenceStatus.SPOOF_DETECTED, "Velocity jump detected");
  assert.strictEqual(jumpEval.flagged, true, "Velocity leap flagged");
  assert.ok(jumpEval.reason.includes("velocity leap detected"), "Reason notes physical impossibility");
  console.log(`✓ Gate Item Passed: Impossible velocity jump flagged: "${jumpEval.reason}".`);

  // 6. Geofence Override Workflow (PRD §1 & REVIEW_FIXES #9)
  // Attempt override without reason -> Rejects
  assert.throws(
    () => {
      recordCheckIn({
        staffId: "DS-T-2611-0008",
        venueId: electionVenue.venueId,
        latitude: outsideLat,
        longitude: outsideLon,
        gpsAccuracyMeters: 10,
        override: true,
        overrideReason: "short", // < 10 chars
      });
    },
    /detailed override reason of at least 10 characters/,
    "Short/missing override reason correctly blocked"
  );

  // Authorized override with complete reason
  const overrideCheckIn = recordCheckIn({
    staffId: "DS-T-2611-0008",
    venueId: electionVenue.venueId,
    latitude: outsideLat,
    longitude: outsideLon,
    gpsAccuracyMeters: 10,
    override: true,
    overrideReason: "Stationed at external electrical relay pole 150m outside perimeter for transformer cabling.",
  });

  assert.strictEqual(overrideCheckIn.status, GeofenceStatus.OVERRIDDEN_INSIDE, "Override granted");
  assert.strictEqual(overrideCheckIn.overridden, true, "Overridden flag true");

  // Verify owner alert was dispatched
  const overrideAlerts = listAlerts({ severity: "HIGH" });
  assert.ok(overrideAlerts.length > 0, "Alert created");
  assert.strictEqual(overrideAlerts[0].type, AlertType.GEOFENCE_OVERRIDE_ALERT, "Correct alert type");
  assert.ok(overrideAlerts[0].message.includes("transformer cabling"), "Alert includes technician reason");
  console.log("✓ Test 6 Passed: Geofence override enforces reason, creates audit entry, and alerts owner.");

  // Verify cryptographic audit chain integrity
  const auditVerification = verifyAuditChain();
  assert.strictEqual(auditVerification.valid, true, "Cryptographic audit chain remains 100% untampered");
  console.log("=== ALL GEOFENCE ACCURACY, SPOOF & OVERRIDE TESTS PASSED ===\n");
}

runGeofenceTests().catch((err) => {
  console.error("Geofence test failure:", err);
  process.exit(1);
});
