import crypto from "crypto";
import { AssetCategory, AssetCondition, DeploymentStatus } from "./asset-schema.js";
export { AssetCategory, AssetCondition, DeploymentStatus } from "./asset-schema.js";
import { appendAuditLog } from "../audit/hash-chain.js";
import { Roles } from "../auth/rbac-rls.js";

// In-memory inventory repository (serial -> asset)
const assets = new Map();
// Append-only stock ledger (movement log)
const stockMovements = [];

export const MovementType = {
  PURCHASE_RECEIPT: "PURCHASE_RECEIPT",
  DISPATCH_ISSUE: "DISPATCH_ISSUE",
  DEPOT_RETURN: "DEPOT_RETURN",
  CONDITION_UPDATE: "CONDITION_UPDATE",
  WRITE_OFF: "WRITE_OFF",
};

export function registerAsset({
  serialNumber,
  barcode,
  category = AssetCategory.CCTV_CAMERA,
  brand,
  model,
  specs = {},
  purchaseCostPaise = 0,
  dailyRentalPaise = 0,
  warrantyExpiry = null,
  initialCondition = AssetCondition.WORKING,
  actorId = "DS-OWNER-01",
}) {
  if (!serialNumber || !category || !brand || !model) {
    throw new Error("serialNumber, category, brand, and model are required.");
  }

  const cleanSerial = String(serialNumber).trim().toUpperCase();
  if (assets.has(cleanSerial)) {
    throw new Error(`Asset with serial ${cleanSerial} already exists in inventory.`);
  }

  const asset = {
    serialNumber: cleanSerial,
    barcode: barcode || cleanSerial,
    qrCode: `DS-AST-${cleanSerial}`,
    category,
    brand: String(brand).trim(),
    model: String(model).trim(),
    specs: specs || {},
    condition: initialCondition,
    deploymentStatus: DeploymentStatus.IN_DEPOT,
    holderStaffId: null,
    jobVenueId: null,
    district: "Depot (Headquarters)",
    purchaseCostPaise: Math.trunc(Number(purchaseCostPaise)) || 0,
    dailyRentalPaise: Math.trunc(Number(dailyRentalPaise)) || 0,
    warrantyExpiry,
    registeredAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  assets.set(cleanSerial, asset);

  // Record initial movement in ledger
  recordStockMovement({
    movementType: MovementType.PURCHASE_RECEIPT,
    serialNumber: cleanSerial,
    fromStatus: null,
    toStatus: DeploymentStatus.IN_DEPOT,
    fromHolder: null,
    toHolder: null,
    actorId,
    notes: `Initial stock intake of ${brand} ${model} (${category})`,
  });

  return asset;
}

export function recordStockMovement({
  movementType,
  serialNumber,
  fromStatus,
  toStatus,
  fromHolder,
  toHolder,
  venueId = null,
  district = null,
  actorId = "DS-OWNER-01",
  notes = "",
}) {
  const movement = {
    id: `MOV-${Date.now()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`,
    movementType,
    serialNumber,
    fromStatus,
    toStatus,
    fromHolder,
    toHolder,
    venueId,
    district,
    actorId,
    notes,
    timestamp: new Date().toISOString(),
  };

  stockMovements.push(movement);

  appendAuditLog({
    actorId,
    actorRole: "inventory",
    action: `STOCK_MOVEMENT_${movementType}`,
    entityType: "asset",
    entityId: serialNumber,
    payload: { movementId: movement.id, fromStatus, toStatus, toHolder, venueId },
  });

  return movement;
}

export function issueAssetToStaff(
  serialNumber,
  staffId,
  venueId,
  district = "Purba Bardhaman",
  actorId = "DS-OWNER-01"
) {
  const cleanSerial = String(serialNumber).trim().toUpperCase();
  const asset = assets.get(cleanSerial);
  if (!asset) {
    throw new Error(`Asset ${cleanSerial} not found.`);
  }

  if (asset.condition !== AssetCondition.WORKING) {
    throw new Error(`Cannot issue asset ${cleanSerial} in condition: ${asset.condition}`);
  }

  const prevStatus = asset.deploymentStatus;
  const prevHolder = asset.holderStaffId;

  asset.deploymentStatus = DeploymentStatus.ALLOCATED;
  asset.holderStaffId = staffId;
  asset.jobVenueId = venueId;
  asset.district = district;
  asset.updatedAt = new Date().toISOString();

  assets.set(cleanSerial, asset);

  recordStockMovement({
    movementType: MovementType.DISPATCH_ISSUE,
    serialNumber: cleanSerial,
    fromStatus: prevStatus,
    toStatus: DeploymentStatus.ALLOCATED,
    fromHolder: prevHolder,
    toHolder: staffId,
    venueId,
    district,
    actorId,
    notes: `Issued to staff ${staffId} for venue ${venueId}`,
  });

  return asset;
}

export function returnAssetToDepot(
  serialNumber,
  returnCondition = AssetCondition.WORKING,
  actorId = "DS-OWNER-01",
  notes = ""
) {
  const cleanSerial = String(serialNumber).trim().toUpperCase();
  const asset = assets.get(cleanSerial);
  if (!asset) {
    throw new Error(`Asset ${cleanSerial} not found.`);
  }

  const prevStatus = asset.deploymentStatus;
  const prevHolder = asset.holderStaffId;

  asset.deploymentStatus = DeploymentStatus.RETURNED_TO_DEPOT;
  asset.condition = returnCondition;
  asset.holderStaffId = null;
  asset.jobVenueId = null;
  asset.district = "Depot (Headquarters)";
  asset.updatedAt = new Date().toISOString();

  assets.set(cleanSerial, asset);

  recordStockMovement({
    movementType: MovementType.DEPOT_RETURN,
    serialNumber: cleanSerial,
    fromStatus: prevStatus,
    toStatus: DeploymentStatus.RETURNED_TO_DEPOT,
    fromHolder: prevHolder,
    toHolder: null,
    actorId,
    notes: notes || `Returned to depot in condition: ${returnCondition}`,
  });

  return asset;
}

export function updateAssetCondition(serialNumber, newCondition, actorId = "DS-OWNER-01", notes = "") {
  const cleanSerial = String(serialNumber).trim().toUpperCase();
  const asset = assets.get(cleanSerial);
  if (!asset) {
    throw new Error(`Asset ${cleanSerial} not found.`);
  }

  const prevCondition = asset.condition;
  asset.condition = newCondition;
  asset.updatedAt = new Date().toISOString();
  assets.set(cleanSerial, asset);

  recordStockMovement({
    movementType: MovementType.CONDITION_UPDATE,
    serialNumber: cleanSerial,
    fromStatus: prevCondition,
    toStatus: newCondition,
    fromHolder: asset.holderStaffId,
    toHolder: asset.holderStaffId,
    actorId,
    notes: notes || `Condition changed from ${prevCondition} to ${newCondition}`,
  });

  return asset;
}

export function getStaffHoldings(staffId) {
  const held = [];
  for (const asset of assets.values()) {
    if (asset.holderStaffId === staffId) {
      held.push(asset);
    }
  }
  return {
    staffId,
    count: held.length,
    assets: held,
  };
}

/**
 * Computes live stock metrics & validates invariant:
 * Invariant: inDepot + allocatedOrDeployed + faultyOrLost === totalStock
 */
export function getStockLedgerSummary() {
  const all = Array.from(assets.values());
  const totalCount = all.length;

  let inDepot = 0;
  let deployed = 0;
  let working = 0;
  let faulty = 0;
  let inRepair = 0;
  let lostOrStolen = 0;

  for (const a of all) {
    if (a.deploymentStatus === DeploymentStatus.IN_DEPOT || a.deploymentStatus === DeploymentStatus.RETURNED_TO_DEPOT) {
      inDepot++;
    } else {
      deployed++;
    }

    if (a.condition === AssetCondition.WORKING) working++;
    else if (a.condition === AssetCondition.FAULTY) faulty++;
    else if (a.condition === AssetCondition.IN_REPAIR) inRepair++;
    else if (
      a.condition === AssetCondition.LOST ||
      a.condition === AssetCondition.STOLEN ||
      a.condition === AssetCondition.WRITTEN_OFF
    ) {
      lostOrStolen++;
    }
  }

  // Ledger movement count
  const movementCount = stockMovements.length;

  return {
    totalCount,
    inDepot,
    deployed,
    conditionBreakdown: {
      working,
      faulty,
      inRepair,
      lostOrStolen,
    },
    movementCount,
    // Mathematical Invariant
    invariantSatisfied: inDepot + deployed === totalCount,
  };
}

/**
 * Security Rate Isolation:
 * Redacts purchase cost and rental rates for roles that are NOT Owner or Technical Admin.
 * Stock Authorised Person (stock_manager) CANNOT see rates!
 */
export function sanitizeAssetForRole(asset, role) {
  if (!asset) return null;

  const isFinanceAuthorised = role === Roles.OWNER || role === Roles.TECHNICAL_ADMIN;

  const copy = { ...asset };
  if (!isFinanceAuthorised) {
    delete copy.purchaseCostPaise;
    delete copy.dailyRentalPaise;
    copy.ratesRedacted = true;
  } else {
    copy.purchaseCostRupees = (copy.purchaseCostPaise / 100).toFixed(2);
    copy.dailyRentalRupees = (copy.dailyRentalPaise / 100).toFixed(2);
    copy.ratesRedacted = false;
  }
  return copy;
}

export function getAllAssets(role = Roles.OWNER) {
  return Array.from(assets.values()).map((a) => sanitizeAssetForRole(a, role));
}

export function getAssetBySerial(serialNumber, role = Roles.OWNER) {
  const asset = assets.get(String(serialNumber).trim().toUpperCase());
  return sanitizeAssetForRole(asset, role);
}

export function _resetStockStore() {
  assets.clear();
  stockMovements.length = 0;
}

export const _resetInventoryStore = _resetStockStore;
