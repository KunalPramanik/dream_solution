import assert from "assert";
import {
  createFullSystemBackup,
  verifyBackupIntegrity,
  restoreFullSystemFromBackup,
  getBackupHistory,
  _resetBackupStore,
} from "../lib/admin/backup-restore.js";
import { registerAsset, getAllAssets, _resetStockStore, AssetCategory } from "../lib/inventory/stock-ledger.js";
import { registerVenue, getVenuesList, _resetVenuesStore } from "../lib/deployments/venue-registry.js";
import { appendAuditLog, getAuditChain, _resetAuditChain } from "../lib/audit/hash-chain.js";
import { Roles } from "../lib/auth/rbac-rls.js";

console.log("=== RUNNING SPRINT 11 BACKUP & RESTORE DRILL SUITE ===");

// 1. Reset state
_resetBackupStore();
_resetStockStore();
_resetVenuesStore();
_resetAuditChain();

// 2. Populate test data
registerAsset({
  serialNumber: "CAM-BKP-01",
  category: AssetCategory.CCTV_CAMERA,
  brand: "CP-PLUS",
  model: "CP-VNP-2200L20",
  purchaseCostPaise: 450000,
});
registerAsset({
  serialNumber: "CAM-BKP-02",
  category: AssetCategory.CCTV_CAMERA,
  brand: "HIKVISION",
  model: "DS-2CD2143G2-I",
  purchaseCostPaise: 550000,
});

registerVenue({
  venueId: "VEN-BKP-01",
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
  payload: { scenario: "Backup and Restore Validation" },
});

// Test 1: Generate Full System Backup
const backup = createFullSystemBackup({ actorId: "DS-OWNER-01" });
assert.ok(backup.backupId.startsWith("BKP-"), "Backup ID must match format.");
assert.ok(backup.checksumSha256.length === 64, "SHA-256 checksum must be 64 hex chars.");
assert.ok(backup.totalRecords >= 3, "Total records in backup must be >= 3.");
assert.strictEqual(backup.manifest.inventoryCount, 2);
assert.strictEqual(backup.manifest.venuesCount, 1);
assert.strictEqual(getBackupHistory().length, 1);
console.log(`✓ Test 1 Passed: Full system backup generated (${backup.backupId}) with SHA-256 manifest (${backup.checksumSha256.slice(0, 16)}...).`);

// Test 2: Verify Backup Integrity
const verification = verifyBackupIntegrity(backup);
assert.strictEqual(verification.valid, true, "Intact backup must pass verification.");
assert.strictEqual(verification.backupId, backup.backupId);
console.log("✓ Test 2 Passed: Cryptographic checksum and embedded audit chain verification passed.");

// Test 3: Tampered Backup Rejection
const tamperedBackup = {
  ...backup,
  payloadString: backup.payloadString.replace("Disaster Recovery", "Attacker Infiltration"),
};
const tamperedVerification = verifyBackupIntegrity(tamperedBackup);
assert.strictEqual(tamperedVerification.valid, false, "Tampered backup must FAIL verification.");
assert.ok(tamperedVerification.reason.includes("Checksum mismatch"), "Reason must specify checksum mismatch.");
console.log("✓ Test 3 Passed: Tampered backup payload rejected by cryptographic checksum verification.");

// Test 4: Full Restore Drill
// Wipe out live assets and venues to simulate disaster
_resetStockStore();
_resetVenuesStore();
assert.strictEqual(getAllAssets(Roles.OWNER).length, 0, "Assets wiped out.");
assert.strictEqual(getVenuesList().length, 0, "Venues wiped out.");

// Restore from backup
const restoreResult = restoreFullSystemFromBackup(backup, { actorId: "DS-OWNER-01" });
assert.strictEqual(restoreResult.success, true);
assert.strictEqual(restoreResult.backupId, backup.backupId);

// Verify restored state
const restoredAssets = getAllAssets(Roles.OWNER);
assert.strictEqual(restoredAssets.length, 2, "All 2 assets restored successfully.");
assert.strictEqual(restoredAssets[0].serialNumber, "CAM-BKP-01");

const restoredVenues = getVenuesList();
assert.strictEqual(restoredVenues.length, 1, "Venue restored successfully.");
assert.strictEqual(restoredVenues[0].venueId, "VEN-BKP-01");

// Verify audit chain contains restore event
const currentAuditChain = getAuditChain();
const lastEvent = currentAuditChain[currentAuditChain.length - 1];
assert.strictEqual(lastEvent.action, "SYSTEM_RESTORED_FROM_BACKUP");
console.log("✓ Test 4 Passed: Full disaster recovery restore drill completed with 100% data recovery.");

_resetBackupStore();
_resetStockStore();
_resetVenuesStore();
_resetAuditChain();

console.log("=== ALL SPRINT 11 BACKUP & RESTORE DRILL TESTS PASSED ===");
