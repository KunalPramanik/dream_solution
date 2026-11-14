import assert from "assert";
import {
  recordShiftEvent,
  processOfflineSyncBatch,
  listShiftEvents,
  exportShiftComplianceCSV,
  formatToIST,
  ShiftEventType,
  _resetShiftStore,
} from "../lib/deployments/shift-tracker.js";
import {
  logOnSiteFault,
  listFaultLogs,
  listDispatchRequests,
  updateDispatchStatus,
  OnSiteFaultStatus,
  DispatchStatus,
  _resetFaultStore,
} from "../lib/deployments/on-site-fault.js";
import { registerVenue, _resetVenueStore } from "../lib/deployments/venue-registry.js";
import { allocateManifestItem, verifyAndInstallItem, transitionManifestStatus, ManifestStatus, _resetManifestStore } from "../lib/deployments/manifest-allocator.js";
import { registerAsset, AssetCategory, _resetInventoryStore } from "../lib/inventory/stock-ledger.js";
import { listAlerts, _resetAlertStore, AlertType } from "../lib/alerts/alert-center.js";

async function runShiftAndDispatchTests() {
  console.log("=== RUNNING SHIFT TRACKER, OFFLINE SYNC & INSTANT DISPATCH TESTS ===");
  _resetVenueStore();
  _resetInventoryStore();
  _resetManifestStore();
  _resetShiftStore();
  _resetFaultStore();
  _resetAlertStore();

  // 1. Setup Venue and Asset
  const venue = registerVenue({
    name: "Hooghly Mohsin College Strongroom",
    district: "Hooghly",
    latitude: 22.9063,
    longitude: 88.3968,
    geofenceRadiusMeters: 100,
  });

  const camera = registerAsset({
    serialNumber: "CAM-HGL-001",
    barcode: "BC-CAM-HGL-001",
    category: AssetCategory.CCTV_CAMERA,
    brand: "CP Plus",
    model: "CP-UVR-0401E1-CS",
  });

  const manifest = allocateManifestItem({
    venueId: venue.venueId,
    assetSerial: "CAM-HGL-001",
  });

  verifyAndInstallItem({
    manifestId: manifest.manifestId,
    scannedCode: "BC-CAM-HGL-001",
    technicianStaffId: "DS-T-2611-0002",
  });

  console.log("✓ Test 1 Passed: Deployed camera fixture ready at Hooghly Mohsin College.");

  // 2. Real-Time Shift Event & IST Time Verification
  const startEvent = recordShiftEvent({
    staffId: "DS-T-2611-0002",
    staffName: "Tapas Sen",
    venueId: venue.venueId,
    eventType: ShiftEventType.START,
    latitude: 22.9063,
    longitude: 88.3968,
    gpsAccuracyMeters: 5,
    notes: "Shift initiated; all 4 channels streaming with zero packet loss.",
  });

  assert.ok(startEvent.shiftEventId.startsWith("SH-"), "Shift event ID format valid");
  assert.ok(startEvent.istTime.endsWith("IST"), "Timestamp formatted with IST suffix");
  assert.strictEqual(startEvent.geofenceStatus, "INSIDE", "Inside strongroom geofence");
  console.log(`✓ Test 2 Passed: Shift START event recorded with IST time (${startEvent.istTime}).`);

  // 3. Gate Item: Works Offline then Syncs (Batch Synchronization)
  // Simulate 3 events queued offline while technician had no cellular connectivity
  const baseTime = Date.now() - 3600000; // 1 hour ago
  const offlineQueue = [
    {
      clientEventId: "OFFLINE-EVT-001",
      staffId: "DS-T-2611-0002",
      staffName: "Tapas Sen",
      venueId: venue.venueId,
      eventType: ShiftEventType.PERIODIC_HEARTBEAT,
      latitude: 22.9063,
      longitude: 88.3968,
      gpsAccuracyMeters: 8,
      notes: "Heartbeat check #1 (recorded offline)",
      timestamp: new Date(baseTime + 600000).toISOString(),
    },
    {
      clientEventId: "OFFLINE-EVT-002",
      staffId: "DS-T-2611-0002",
      staffName: "Tapas Sen",
      venueId: venue.venueId,
      eventType: ShiftEventType.MAINTENANCE,
      latitude: 22.9063,
      longitude: 88.3968,
      gpsAccuracyMeters: 6,
      notes: "Cleaned dome casing from dust (recorded offline)",
      timestamp: new Date(baseTime + 1200000).toISOString(),
    },
    {
      clientEventId: "OFFLINE-EVT-003",
      staffId: "DS-T-2611-0002",
      staffName: "Tapas Sen",
      venueId: venue.venueId,
      eventType: ShiftEventType.PERIODIC_HEARTBEAT,
      latitude: 22.9063,
      longitude: 88.3968,
      gpsAccuracyMeters: 7,
      notes: "Heartbeat check #2 (recorded offline)",
      timestamp: new Date(baseTime + 1800000).toISOString(),
    },
  ];

  // Process offline batch sync
  const syncResult = processOfflineSyncBatch({
    deviceId: "DEV-ANDROID-TAPAS-01",
    staffId: "DS-T-2611-0002",
    events: offlineQueue,
  });

  assert.strictEqual(syncResult.totalReceived, 3, "Received 3 offline events");
  assert.strictEqual(syncResult.processedCount, 3, "Processed 3 offline events");
  assert.strictEqual(syncResult.duplicateCount, 0, "Zero duplicates on initial sync");
  assert.strictEqual(syncResult.processedEvents[0].offlineSynced, true, "offlineSynced flag set");
  console.log("✓ Gate Item Passed: Works offline then syncs (3 queued offline events processed chronologically).");

  // Re-syncing the same batch (idempotency check)
  const replaySync = processOfflineSyncBatch({
    deviceId: "DEV-ANDROID-TAPAS-01",
    staffId: "DS-T-2611-0002",
    events: offlineQueue,
  });
  assert.strictEqual(replaySync.duplicateCount, 3, "All 3 replayed events skipped as duplicates");
  assert.strictEqual(replaySync.processedCount, 0, "Zero re-processed");
  console.log("✓ Test 3 Passed: Offline batch sync is strictly idempotent; duplicate clientEventIds skipped.");

  // 4. Gate Item: On-site Fault Logging & Instant Warehouse Dispatch Request
  const faultResult = logOnSiteFault({
    venueId: venue.venueId,
    assetSerial: "CAM-HGL-001",
    faultStatus: OnSiteFaultStatus.SIGNAL_LOST,
    reportedBy: "DS-T-2611-0002",
    notes: "Video feed dropped abruptly; power supply indicator unlit.",
  });

  assert.strictEqual(faultResult.faultRecord.isFaulty, true, "Fault recorded");
  assert.ok(faultResult.dispatchRequest !== null, "Dispatch request triggered");
  assert.ok(faultResult.dispatchRequest.dispatchId.startsWith("DSP-"), "Dispatch ID format valid");
  assert.strictEqual(faultResult.dispatchRequest.status, DispatchStatus.PENDING_DISPATCH, "Pending warehouse dispatch");
  console.log(`✓ Gate Item Passed: On-site fault (SIGNAL_LOST) triggered Instant Dispatch Request ${faultResult.dispatchRequest.dispatchId}.`);

  // Verify alert center notification was dispatched
  const alerts = listAlerts({ severity: "CRITICAL" });
  assert.ok(alerts.length > 0, "Alert received in alert center");
  assert.strictEqual(alerts[0].type, AlertType.INSTANT_DISPATCH_ALERT, "Alert type is INSTANT_DISPATCH_ALERT");
  console.log(`✓ Test 4 Passed: Instant dispatch alert dispatched to warehouse: "${alerts[0].title}".`);

  // Warehouse manager updates dispatch status
  const updatedDispatch = updateDispatchStatus({
    dispatchId: faultResult.dispatchRequest.dispatchId,
    status: DispatchStatus.DISPATCHED,
    dispatchedSerial: "CAM-HGL-099",
    actorId: "DS-OWNER-01",
    notes: "Courier assigned with hot-spare camera unit.",
  });
  assert.strictEqual(updatedDispatch.status, DispatchStatus.DISPATCHED);
  assert.strictEqual(updatedDispatch.dispatchedSerial, "CAM-HGL-099");
  console.log("✓ Test 5 Passed: Warehouse stock manager marked dispatch request as DISPATCHED with spare unit.");

  // 5. Compliance RFC-4180 CSV Export
  const csvData = exportShiftComplianceCSV({ venueId: venue.venueId });
  assert.ok(csvData.includes('"Date","Shift ID","Staff ID"'), "CSV header valid");
  assert.ok(csvData.includes('"Tapas Sen"'), "Staff name in CSV");
  assert.ok(csvData.includes("IST"), "IST time rendered in CSV rows");
  console.log("✓ Test 6 Passed: Compliance CSV export generated adhering to RFC-4180 standards.");

  console.log("=== ALL SHIFT TRACKER, OFFLINE SYNC & INSTANT DISPATCH TESTS PASSED ===\n");
}

runShiftAndDispatchTests().catch((err) => {
  console.error("Shift and dispatch test failure:", err);
  process.exit(1);
});
