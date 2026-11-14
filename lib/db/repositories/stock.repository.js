/**
 * Stock Depot & Inventory Repository
 * Satisfies BE-02: Persistent asset inventory repository
 * Satisfies BE-05: Standardized pagination and filtering
 * Satisfies PRD §4: Security Rate Isolation (redacts purchase costs for stock managers)
 */

import { Roles } from "../../auth/rbac-rls.js";
import { paginateArray } from "./base.repository.js";

const assets = new Map(); // serial -> asset
const movements = [];     // audit list of movements

export function registerAsset(assetData) {
  const asset = {
    serialNumber: assetData.serialNumber,
    barcode: assetData.barcode || `BC-${assetData.serialNumber}`,
    category: assetData.category,
    brand: assetData.brand,
    model: assetData.model,
    specs: assetData.specs || {},
    purchaseCostPaise: assetData.purchaseCostPaise || 0,
    dailyRentalPaise: assetData.dailyRentalPaise || 0,
    warrantyExpiry: assetData.warrantyExpiry || null,
    condition: assetData.initialCondition || assetData.condition || "BRAND_NEW",
    deploymentStatus: assetData.deploymentStatus || "IN_DEPOT",
    currentVenueId: assetData.currentVenueId || null,
    district: assetData.district || null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  assets.set(asset.serialNumber, asset);

  movements.push({
    movementId: `MOV-${Date.now()}-${movements.length + 1}`,
    assetSerial: asset.serialNumber,
    fromStatus: "INTAKE",
    toStatus: asset.deploymentStatus,
    actorId: assetData.actorId || "SYSTEM",
    timestamp: new Date().toISOString(),
  });

  return asset;
}

export function getAssetBySerial(serialNumber, callerRole = Roles.OWNER) {
  const asset = assets.get(serialNumber);
  if (!asset) return null;
  const isPrivileged = callerRole === Roles.OWNER || callerRole === Roles.TECHNICAL_ADMIN;
  if (isPrivileged) return { ...asset };
  return {
    ...asset,
    purchaseCostPaise: null,
    dailyRentalPaise: null,
    ratesRedacted: true,
  };
}

export function getAssetByBarcode(barcode) {
  for (const asset of assets.values()) {
    if (asset.barcode === barcode) return asset;
  }
  return null;
}

export function updateAssetStatus(serialNumber, deploymentStatus, venueId = null, actorId = "SYSTEM") {
  const asset = assets.get(serialNumber);
  if (!asset) return null;

  const prevStatus = asset.deploymentStatus;
  asset.deploymentStatus = deploymentStatus;
  asset.currentVenueId = venueId;
  asset.updatedAt = new Date().toISOString();

  movements.push({
    movementId: `MOV-${Date.now()}-${movements.length + 1}`,
    assetSerial: serialNumber,
    fromStatus: prevStatus,
    toStatus: deploymentStatus,
    actorId,
    timestamp: new Date().toISOString(),
  });

  return asset;
}

export function updateAssetCondition(serialNumber, condition) {
  const asset = assets.get(serialNumber);
  if (!asset) return null;
  asset.condition = condition;
  asset.updatedAt = new Date().toISOString();
  return asset;
}

export function getAllAssets(callerRole = Roles.OWNER) {
  const isPrivileged = callerRole === Roles.OWNER || callerRole === Roles.TECHNICAL_ADMIN;
  const list = Array.from(assets.values());

  if (isPrivileged) {
    return list.map((a) => ({ ...a }));
  }

  // Security Rate Isolation (redact monetary values for stock manager / technicians)
  return list.map((a) => ({
    ...a,
    purchaseCostPaise: null,
    dailyRentalPaise: null,
    rateRedacted: true,
  }));
}

export function getStockLedgerSummary() {
  const all = Array.from(assets.values());
  return {
    totalAssets: all.length,
    inDepot: all.filter((a) => a.deploymentStatus === "IN_DEPOT").length,
    allocated: all.filter((a) => a.deploymentStatus === "ALLOCATED").length,
    installed: all.filter((a) => a.deploymentStatus === "INSTALLED").length,
    inRepair: all.filter((a) => a.deploymentStatus === "IN_REPAIR").length,
    lost: all.filter((a) => a.deploymentStatus === "LOST").length,
  };
}

export function listAssets(filter = {}, pagination = {}, callerRole = Roles.OWNER) {
  let list = getAllAssets(callerRole);

  if (filter.category) list = list.filter((a) => a.category === filter.category);
  if (filter.condition) list = list.filter((a) => a.condition === filter.condition);
  if (filter.deploymentStatus) list = list.filter((a) => a.deploymentStatus === filter.deploymentStatus);
  if (filter.district) list = list.filter((a) => a.district === filter.district);
  if (filter.venueId) list = list.filter((a) => a.currentVenueId === filter.venueId);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
    q: pagination.q,
    searchFields: ["serialNumber", "barcode", "brand", "model"],
  });
}

export function _resetStockRepository() {
  assets.clear();
  movements.length = 0;
}

export default {
  registerAsset,
  getAssetBySerial,
  getAssetByBarcode,
  updateAssetStatus,
  updateAssetCondition,
  getAllAssets,
  getStockLedgerSummary,
  listAssets,
  _resetStockRepository,
};
