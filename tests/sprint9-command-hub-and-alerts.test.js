import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Command Hub & Telemetry
import {
  getCommandHubKPIs,
  getStreamTelemetry,
  getQuadLiveFeeds,
  getStaffLiveRadar,
  triggerEmergencySos,
  clearEmergencySos,
  _resetCommandStore,
} from "../lib/command/command-service.js";

// Alert Center & 12 PRD Types
import {
  AlertType,
  AlertSeverity,
  PRD_ALERT_TYPES,
  listAlerts,
  getUnseenAlertCount,
  markAlertSeen,
  markAllAlertsSeen,
  generateBrowserNotificationPayload,
  _resetAlertStore,
  fireGeofenceOverrideAlert,
  fireGpsSpoofAlert,
  fireOnSiteFaultAlert,
  fireInstantDispatchAlert,
  fireLossThresholdAlert,
  fireRentalOverdueAlert,
  firePassExpiringAlert,
  fireSecurityTamperAlert,
  fireEmergencySosAlert,
  fireReceivableOverdueAlert,
  fireStockDepletionAlert,
  fireSecurityViolationAlert,
} from "../lib/alerts/alert-center.js";

// Backup & Disaster Recovery
import {
  createFullSystemBackup,
  verifyBackupIntegrity,
  restoreFullSystemFromBackup,
  _resetBackupStore,
} from "../lib/admin/backup-restore.js";

// Fixture stores
import { registerAsset, _resetStockStore, AssetCategory } from "../lib/inventory/stock-ledger.js";
import { registerVenue, _resetVenuesStore } from "../lib/deployments/venue-registry.js";
import { appendAuditLog, _resetAuditChain } from "../lib/audit/hash-chain.js";

describe("Sprint 9: Command Hub Telemetry & Alert Escalation", () => {
  it("9.1 Executive Command Hub KPIs & Stored Health Telemetry (Zero Synthetic Formulas)", () => {
    _resetCommandStore();
    _resetStockStore();

    registerAsset({
      serialNumber: "CAM-KPI-01",
      category: AssetCategory.CCTV_CAMERA,
      brand: "CP Plus",
      model: "CP Plus Dome 4MP",
      purchaseCostPaise: 400000,
      dailyRentalPaise: 30000,
    });

    const kpisResult = getCommandHubKPIs();
    assert.ok(kpisResult.kpis);
    assert.equal(typeof kpisResult.kpis.stockInWarehouse, "number");
    assert.ok(kpisResult.kpis.stockInWarehouse >= 1);

    // Stored telemetry curve: 24 hourly data points
    const telemetry = getStreamTelemetry();
    assert.ok(Array.isArray(telemetry.telemetry24h));
    assert.equal(telemetry.telemetry24h.length, 24);

    for (const point of telemetry.telemetry24h) {
      assert.ok(point.hour !== undefined);
      assert.ok(point.uptime >= 95.0 && point.uptime <= 100.0);
      assert.ok(point.packetLossPercent >= 0 && point.packetLossPercent <= 100);
      assert.ok(point.bandwidthKbps >= 0);
    }
  });

  it("9.2 Quad CCTV Streams with mandatory [DEMO] tag on simulation", () => {
    const quad = getQuadLiveFeeds({ mode: "DEMO" });
    assert.ok(quad);
    assert.equal(quad.isDemo, true);
    assert.equal(quad.channels.length, 4);

    for (const feed of quad.channels) {
      assert.ok(feed.rtspUrl.startsWith("rtsp://") || feed.rtspUrl.startsWith("https://"));
      assert.equal(feed.isDemo, true);
      assert.equal(feed.tag, "[DEMO]");
      assert.equal(feed.status, "ONLINE");
    }
  });

  it("9.3 Staff GPS Live Radar and Emergency SOS trigger / clear lifecycle", () => {
    const radarBefore = getStaffLiveRadar();
    assert.ok(radarBefore);

    // Trigger Emergency SOS
    const sos = triggerEmergencySos({
      staffId: "EMP-TECH-99",
      venueId: "VEN-ELEC-01",
      latitude: 22.9032,
      longitude: 88.3965,
      message: "Electrical surge spark near main rack",
    });

    assert.equal(sos.success, true);
    assert.ok(sos.alertId);

    // Clear SOS
    const cleared = clearEmergencySos("EMP-TECH-99");
    assert.equal(cleared, true);
  });

  it("9.4 All 12 PRD Alert Types Fire and Generate Browser Notifications", () => {
    _resetAlertStore();
    assert.equal(getUnseenAlertCount(), 0);

    const alertsCreated = [
      fireGeofenceOverrideAlert({ staffId: "DS-T-1", staffName: "Subrata Das", venueId: "V1", reason: "Tin roof GPS block", district: "Hooghly" }),
      fireGpsSpoofAlert({ staffId: "DS-T-2", staffName: "Rahul Sen", venueId: "V2", velocityKmh: 350, district: "Kolkata" }),
      fireOnSiteFaultAlert({ staffId: "DS-T-3", venueId: "V1", assetSerial: "CAM-01", condition: "FAULTY_POWER_ADAPTER", district: "Hooghly" }),
      fireInstantDispatchAlert({ faultTicketId: "FLT-001", assetSerial: "CAM-01", venueId: "V1", replacementModel: "CP Plus Dome 4MP" }),
      fireLossThresholdAlert({ category: "CCTV_CAMERA", failureRatePercent: 8.5, totalUnits: 100, faultyUnits: 8, thresholdPercent: 5.0 }),
      fireRentalOverdueAlert({ bookingId: "BK-001", customerName: "Burdwan University", daysOverdue: 3, dailyPenaltyPaise: 50000, totalPenaltyPaise: 150000 }),
      firePassExpiringAlert({ staffId: "DS-OBS-01", staffName: "Amitabh Sen", staffType: "OBSERVER", expiresAt: new Date(Date.now() + 86400000).toISOString() }),
      fireSecurityTamperAlert({ brokenIndex: 42, reason: "Cryptographic hash mismatch at block 42", lastValidHash: "01ab34cd" }),
      fireEmergencySosAlert({ sosId: "SOS-001", staffId: "DS-T-1", staffName: "Subrata Das", venueId: "V1", reason: "Critical equipment smoke" }),
      fireReceivableOverdueAlert({ invoiceNumber: "DS/26-27/0012", clientName: "Hooghly Zilla Parishad", daysPastDue: 95, outstandingPaise: 2500000 }),
      fireStockDepletionAlert({ category: "POWER_ADAPTER_12V", availableStock: 3, safetyReserve: 10, deficit: 7 }),
      fireSecurityViolationAlert({ actorId: "DS-T-4", action: "UNMASK_AADHAAR_ATTEMPT", reason: "Unauthorized attempt to view unmasked Aadhaar KYC" }),
    ];

    assert.equal(alertsCreated.length, 12);
    assert.equal(getUnseenAlertCount(), 12);

    // Browser notification payload test
    const notif = generateBrowserNotificationPayload(alertsCreated[0]);
    assert.ok(notif.title);
    assert.ok(notif.body);

    // Mark all as seen
    markAllAlertsSeen("DS-OWNER-01");
    assert.equal(getUnseenAlertCount(), 0);
  });

  it("9.5 Encrypted, SHA-256 Sealed Full System Backup and Disaster Recovery Drill", () => {
    _resetBackupStore();
    _resetStockStore();
    _resetVenuesStore();
    _resetAuditChain();

    registerAsset({
      serialNumber: "CAM-BKP-99",
      category: AssetCategory.CCTV_CAMERA,
      brand: "CP Plus",
      model: "CP Plus Dome 4MP",
      purchaseCostPaise: 450000,
    });

    registerVenue({
      venueId: "VEN-BKP-99",
      name: "Disaster Recovery Testing Center",
      district: "Purba Bardhaman",
      latitude: 23.2324,
      longitude: 87.8615,
    });

    appendAuditLog({
      actorId: "DS-OWNER-01",
      actorRole: "owner",
      action: "DRILL_INITIALIZED",
      entityType: "drill",
      entityId: "DR-01",
      payload: { scenario: "Disaster Recovery Verification" },
    });

    // Generate Backup
    const backup = createFullSystemBackup({ actorId: "DS-OWNER-01" });
    assert.ok(backup.backupId.startsWith("BKP-"));
    assert.equal(backup.checksumSha256.length, 64);
    assert.ok(backup.totalRecords >= 3);

    // Verify Integrity
    const verified = verifyBackupIntegrity(backup);
    assert.equal(verified.valid, true);

    // Disaster Recovery: Clear stores then restore
    _resetStockStore();
    _resetVenuesStore();
    _resetAuditChain();

    const restore = restoreFullSystemFromBackup(backup, { actorId: "DS-OWNER-01" });
    assert.equal(restore.success, true);
    assert.equal(restore.recordsRestored, backup.totalRecords);
  });
});
