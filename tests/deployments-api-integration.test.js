import assert from "assert";
import { GET as getVenues, POST as postVenues } from "../app/api/v1/deployments/venues/route.js";
import { POST as postCheckIn } from "../app/api/v1/deployments/check-in/route.js";
import { GET as getManifest, POST as postManifest } from "../app/api/v1/deployments/manifest/route.js";
import { GET as getShifts, POST as postShifts } from "../app/api/v1/deployments/shifts/route.js";
import { POST as postSync } from "../app/api/v1/deployments/sync/route.js";
import { GET as getFaults, POST as postFaults } from "../app/api/v1/deployments/faults/route.js";
import { registerAsset, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import { AssetCategory } from "../lib/inventory/asset-schema.js";
import { _resetVenueStore } from "../lib/deployments/venue-registry.js";
import { _resetManifestStore } from "../lib/deployments/manifest-allocator.js";
import { _resetShiftStore } from "../lib/deployments/shift-tracker.js";
import { _resetFaultStore } from "../lib/deployments/on-site-fault.js";
import { signToken } from "../lib/auth/jwt-session.js";
import { Roles } from "../lib/auth/rbac-rls.js";
import { GateState } from "../lib/auth/gate-state-machine.js";
import { registerUser, updateUser } from "../lib/auth/user-store.js";

async function runDeploymentsApiTests() {
  console.log("=== RUNNING DEPLOYMENTS API INTEGRATION TESTS ===");
  _resetVenueStore();
  _resetStockStore();
  _resetManifestStore();
  _resetShiftStore();
  _resetFaultStore();

  updateUser("DS-OWNER-01", { accountState: GateState.ACTIVE });
  registerUser({
    id: "DS-T-2611-0001",
    name: "Subrata Mondal",
    role: Roles.TECHNICIAN,
    accountState: GateState.ACTIVE,
  });

  const ownerToken = signToken({
    sub: "DS-OWNER-01",
    role: Roles.OWNER,
    accountState: GateState.ACTIVE,
  });
  const techToken = signToken({
    sub: "DS-T-2611-0001",
    role: Roles.TECHNICIAN,
    accountState: GateState.ACTIVE,
  });

  // 1. POST /api/v1/deployments/venues
  const venueReq = new Request("http://localhost:3000/api/v1/deployments/venues", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ownerToken}`,
    },
    body: JSON.stringify({
      name: "Salt Lake Stadium VIP Gate 1",
      scenario: "PUJA_EVENTS",
      district: "North 24 Parganas",
      latitude: 22.5697,
      longitude: 88.4069,
      geofenceRadiusMeters: 50,
    }),
  });
  const venueRes = await postVenues(venueReq);
  const venueData = await venueRes.json();
  assert.strictEqual(venueRes.status, 201);
  assert.ok(venueData.venue.venueId.startsWith("VN-"));
  const venueId = venueData.venue.venueId;
  console.log(`✓ API Test 1: Venue registered via API (${venueId}).`);

  // 2. POST /api/v1/deployments/check-in
  const checkInReq = new Request("http://localhost:3000/api/v1/deployments/check-in", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${techToken}`,
    },
    body: JSON.stringify({
      staffId: "DS-T-2611-0001",
      venueId,
      latitude: 22.5697,
      longitude: 88.4069,
      gpsAccuracyMeters: 5,
    }),
  });
  const checkInRes = await postCheckIn(checkInReq);
  const checkInData = await checkInRes.json();
  assert.strictEqual(checkInRes.status, 200);
  assert.strictEqual(checkInData.checkIn.status, "INSIDE");
  console.log("✓ API Test 2: Geofence check-in evaluated successfully via API.");

  // 3. Register Asset & Allocate Manifest via API
  registerAsset({
    serialNumber: "CAM-SLS-01",
    barcode: "BC-SLS-01",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Dahua",
    model: "DH-IPC-HFW1230S1",
  });

  const manifestReq = new Request("http://localhost:3000/api/v1/deployments/manifest", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ownerToken}`,
    },
    body: JSON.stringify({
      venueId,
      assetSerial: "CAM-SLS-01",
    }),
  });
  const manifestRes = await postManifest(manifestReq);
  const manifestData = await manifestRes.json();
  assert.strictEqual(manifestRes.status, 201);
  assert.ok(manifestData.manifestItem.manifestId.startsWith("MF-"));
  console.log(`✓ API Test 3: Asset allocated to manifest via API (${manifestData.manifestItem.manifestId}).`);

  // 4. POST /api/v1/deployments/sync (Offline Batch Sync)
  const syncReq = new Request("http://localhost:3000/api/v1/deployments/sync", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${techToken}`,
    },
    body: JSON.stringify({
      deviceId: "DEV-MOCK-001",
      events: [
        {
          clientEventId: "CLIENT-SYNC-101",
          venueId,
          eventType: "START",
          latitude: 22.5697,
          longitude: 88.4069,
          gpsAccuracyMeters: 5,
          notes: "Offline queue entry",
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  });
  const syncRes = await postSync(syncReq);
  const syncData = await syncRes.json();
  assert.strictEqual(syncRes.status, 200);
  assert.strictEqual(syncData.syncResults.processedCount, 1);
  console.log("✓ API Test 4: Offline batch sync API processed client event batch.");

  // 5. POST /api/v1/deployments/faults
  const faultReq = new Request("http://localhost:3000/api/v1/deployments/faults", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${techToken}`,
    },
    body: JSON.stringify({
      venueId,
      assetSerial: "CAM-SLS-01",
      faultStatus: "FAULTY_POWER_ADAPTER",
      notes: "Burn marks visible on 12V 2A adapter.",
    }),
  });
  const faultRes = await postFaults(faultReq);
  const faultData = await faultRes.json();
  assert.strictEqual(faultRes.status, 201);
  assert.ok(faultData.dispatchRequest.dispatchId.startsWith("DSP-"));
  console.log(`✓ API Test 5: On-site fault API triggered instant warehouse dispatch (${faultData.dispatchRequest.dispatchId}).`);

  // 6. GET /api/v1/deployments/shifts?format=csv
  const csvReq = new Request(`http://localhost:3000/api/v1/deployments/shifts?venueId=${venueId}&format=csv`, {
    headers: {
      Authorization: `Bearer ${ownerToken}`,
    },
  });
  const csvRes = await getShifts(csvReq);
  assert.strictEqual(csvRes.status, 200);
  assert.strictEqual(csvRes.headers.get("Content-Type"), "text/csv; charset=utf-8");
  const csvText = await csvRes.text();
  assert.ok(csvText.includes("Salt Lake Stadium VIP Gate 1"));
  console.log("✓ API Test 6: Shift compliance RFC-4180 CSV streamed via API.");

  console.log("=== ALL DEPLOYMENTS API INTEGRATION TESTS PASSED ===\n");
}

await runDeploymentsApiTests();
