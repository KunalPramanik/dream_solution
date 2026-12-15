/**
 * Commercial Rate Matrix, Auxiliary Fees, and Versioning Engine
 * PRD §8 (Daily rent & purchase price, labour, cable, setup fee, versioning, audit)
 */

import { appendAuditLog } from "../audit/hash-chain.js";

// Rate versions history: versionNumber -> { version, effectiveAt, rates, auxFees, publishedAt }
const rateVersions = new Map();
let currentVersionNumber = 1;
let publishedVersionNumber = 1;
let lastPublishTimestamp = 0;

// Default initial rates (Version 1) in integer paise
const initialRates = {
  // CCTV Cameras (daily rent paise, purchase cost paise)
  "CP Plus Dome 4MP": { dailyRentalPaise: 25000, purchasePaise: 380000, category: "CCTV_CAMERA" },
  "CP Plus Bullet 4MP": { dailyRentalPaise: 28000, purchasePaise: 420000, category: "CCTV_CAMERA" },
  "CP Plus PTZ 360 4MP": { dailyRentalPaise: 85000, purchasePaise: 1850000, category: "CCTV_CAMERA" },
  "Hikvision Bullet 4MP": { dailyRentalPaise: 30000, purchasePaise: 450000, category: "CCTV_CAMERA" },
  "Dahua Dome 4MP": { dailyRentalPaise: 26000, purchasePaise: 390000, category: "CCTV_CAMERA" },

  // IT & Surveillance Hardware
  "Dell Latitude Webcasting Laptop": { dailyRentalPaise: 80000, purchasePaise: 4500000, category: "LAPTOP" },
  "HP 21.5-inch LED Monitor": { dailyRentalPaise: 15000, purchasePaise: 750000, category: "MONITOR" },
  "CP Plus 12V 2A Power Adapter": { dailyRentalPaise: 5000, purchasePaise: 65000, category: "ADAPTER" },
  "D-Link 8-Port PoE Switch": { dailyRentalPaise: 20000, purchasePaise: 320000, category: "POE_SWITCH" },
  "TP-Link 4G IoT SIM Router": { dailyRentalPaise: 25000, purchasePaise: 280000, category: "ROUTER" },
  "Seagate SkyHawk 4TB Surveillance HDD": { dailyRentalPaise: 35000, purchasePaise: 820000, category: "HDD" },
};

const initialAuxFees = {
  electricianLabourPerPointPaise: 25000, // ₹250.00 per point
  venueSetupBaseFeePaise: 150000,        // ₹1,500.00 base setup fee
  cat6CablePerMeterPaise: 2500,          // ₹25.00 per meter
};

// Initialize Version 1
rateVersions.set(1, {
  version: 1,
  effectiveAt: new Date().toISOString(),
  publishedAt: new Date().toISOString(),
  rates: { ...initialRates },
  auxFees: { ...initialAuxFees },
});
lastPublishTimestamp = Date.now();

export function getCurrentRates() {
  return rateVersions.get(currentVersionNumber);
}

export function getRateVersion(versionNumber) {
  return rateVersions.get(Number(versionNumber)) || null;
}

export function getPublishedRates() {
  const published = rateVersions.get(publishedVersionNumber) || rateVersions.get(1);
  return {
    ...published,
    lastPublishedAgoSec: Math.floor((Date.now() - lastPublishTimestamp) / 1000),
  };
}

/**
 * Creates a new rate version when rates or aux fees change
 */
export function updateRates({ newRates = {}, newAuxFees = {}, actorId = "DS-OWNER-01", reason = "Scheduled rate adjustment" }) {
  const current = getCurrentRates();
  currentVersionNumber += 1;

  const updatedRates = {
    ...current.rates,
    ...newRates,
  };

  const updatedAuxFees = {
    ...current.auxFees,
    ...newAuxFees,
  };

  const versionRecord = {
    version: currentVersionNumber,
    effectiveAt: new Date().toISOString(),
    publishedAt: null, // Not yet published to public website until approved
    rates: updatedRates,
    auxFees: updatedAuxFees,
    reason,
  };

  rateVersions.set(currentVersionNumber, versionRecord);

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "RATE_MATRIX_VERSION_CREATED",
    entityType: "rate_matrix",
    entityId: `v${currentVersionNumber}`,
    payload: { version: currentVersionNumber, reason },
  });

  return versionRecord;
}

/**
 * Automatically adds a stock item to the working rate matrix if not already present.
 */
export function ensureStockRateEntry({
  name,
  category = "CCTV_CAMERA",
  dailyRentalPaise = 25000,
  purchasePaise = 350000,
  actorId = "DS-SYSTEM",
}) {
  const cleanName = String(name || "").trim();
  if (!cleanName) return null;
  const current = getCurrentRates();
  const existing = current?.rates?.[cleanName];
  const safeRental = Math.max(0, Math.round(Number(dailyRentalPaise) || 0));
  const safePurchase = Math.max(0, Math.round(Number(purchasePaise) || 0));

  if (existing && (!safeRental || existing.dailyRentalPaise === safeRental)) {
    return { added: false, version: current.version, itemKey: cleanName };
  }

  const versionRecord = updateRates({
    newRates: {
      [cleanName]: {
        dailyRentalPaise: safeRental || existing?.dailyRentalPaise || 25000,
        purchasePaise: safePurchase || existing?.purchasePaise || 350000,
        category: String(category || existing?.category || "CCTV_CAMERA").toUpperCase(),
        source: "STOCK_AUTO_SYNC",
      },
    },
    actorId,
    reason: `Auto-synced rate chart entry from stock: ${cleanName}`,
  });

  return { added: true, version: versionRecord.version, itemKey: cleanName };
}

/**
 * Publishes the current rate matrix version to the public website (< 60s sync)
 */
export function publishRatesToWebsite(actorId = "DS-OWNER-01") {
  publishedVersionNumber = currentVersionNumber;
  lastPublishTimestamp = Date.now();

  const record = rateVersions.get(publishedVersionNumber);
  record.publishedAt = new Date().toISOString();
  rateVersions.set(publishedVersionNumber, record);

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "RATE_MATRIX_PUBLISHED_TO_WEBSITE",
    entityType: "rate_matrix",
    entityId: `v${publishedVersionNumber}`,
    payload: { version: publishedVersionNumber, publishedAt: record.publishedAt },
  });

  return {
    success: true,
    publishedVersion: publishedVersionNumber,
    publishedAt: record.publishedAt,
    syncLatencySec: 0, // Instant cache invalidation
  };
}

/**
 * Quotes engine: generates a frozen quote using the specified rate version.
 * If no version is specified, it binds to current published version.
 * This guarantees that old quotes never change even when new versions are published!
 */
export function createRateQuote(items = [], versionNumber = null) {
  const bindVersion = versionNumber ? Number(versionNumber) : publishedVersionNumber;
  const versionData = rateVersions.get(bindVersion);
  if (!versionData) {
    throw new Error(`Rate version v${bindVersion} not found.`);
  }

  let subtotalDailyRentPaise = 0;
  const quotedItems = [];

  for (const item of items) {
    const rateInfo = versionData.rates[item.name] || { dailyRentalPaise: 0 };
    const quantity = Number(item.quantity) || 1;
    const dailyRentalPaise = rateInfo.dailyRentalPaise || 0;
    const itemTotalDailyPaise = dailyRentalPaise * quantity;

    quotedItems.push({
      name: item.name,
      quantity,
      unitDailyRentalPaise: dailyRentalPaise,
      totalDailyRentalPaise: itemTotalDailyPaise,
    });

    subtotalDailyRentPaise += itemTotalDailyPaise;
  }

  return {
    quoteId: `Q-${Date.now()}`,
    rateVersionApplied: bindVersion,
    subtotalDailyRentPaise,
    subtotalDailyRentRupees: (subtotalDailyRentPaise / 100).toFixed(2),
    items: quotedItems,
    quotedAt: new Date().toISOString(),
  };
}

export function _resetRateMatrix() {
  rateVersions.clear();
  currentVersionNumber = 1;
  publishedVersionNumber = 1;
  lastPublishTimestamp = Date.now();

  rateVersions.set(1, {
    version: 1,
    effectiveAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
    rates: { ...initialRates },
    auxFees: { ...initialAuxFees },
  });
}
