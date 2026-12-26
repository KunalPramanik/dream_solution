/**
 * Vendor Management, Repair Tickets & Purchase Orders Engine
 * Implements PRD v2 §13.4, §13.5 and SPRINT.md Sprint 8
 * Repair tickets with cost history per asset (identifies "lemon" devices),
 * vendor registry, purchase orders, and stock replenishment integration.
 */

import { getAssetBySerial, updateAssetCondition, registerAsset } from "../inventory/stock-ledger.js";
import { AssetCondition, AssetCategory } from "../inventory/asset-schema.js";
import { appendAuditLog } from "../audit/hash-chain.js";

export const RepairStatus = {
  OPEN: "OPEN",
  SENT_TO_VENDOR: "SENT_TO_VENDOR",
  DISPATCHED_TO_VENDOR: "SENT_TO_VENDOR",
  REPAIRED: "REPAIRED",
  COMPLETED_RETURNED: "REPAIRED",
  SCRAPPED: "SCRAPPED",
  RETURNED_UNREPAIRED: "RETURNED_UNREPAIRED",
};

export const PurchaseOrderStatus = {
  DRAFT: "DRAFT",
  APPROVED: "APPROVED",
  DELIVERED: "DELIVERED",
  CANCELLED: "CANCELLED",
};

let vendorSequence = 0;
let ticketSequence = 0;
let poSequence = 0;

let vendors = new Map(); // vendorId -> vendor
let repairTickets = new Map(); // ticketId -> ticket
let purchaseOrders = new Map(); // poId -> po

function generateVendorId() {
  vendorSequence++;
  return `VND-${String(vendorSequence).padStart(3, "0")}`;
}

function generateTicketId() {
  ticketSequence++;
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `REP-${yy}${mm}-${String(ticketSequence).padStart(4, "0")}`;
}

function generatePoId() {
  poSequence++;
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `PO-${yy}${mm}-${String(poSequence).padStart(4, "0")}`;
}

/**
 * Registers an approved hardware repair or procurement vendor.
 */
export function registerVendor({
  name,
  category = "CCTV_SERVICE",
  phone,
  email = "",
  gstin = null,
  address = "",
  bankDetails = {},
}) {
  if (!name || !phone) {
    throw new Error("Vendor name and phone number are required.");
  }

  const vendorId = generateVendorId();
  const vendor = {
    vendorId,
    name: String(name).trim(),
    category: String(category).trim(),
    phone: String(phone).trim(),
    email: String(email || "").trim(),
    gstin: gstin ? String(gstin).trim().toUpperCase() : null,
    address: String(address || "").trim(),
    bankDetails: bankDetails || {},
    active: true,
    registeredAt: new Date().toISOString(),
  };

  vendors.set(vendorId, vendor);
  return vendor;
}

export function getVendorById(vendorId) {
  return vendors.get(vendorId) || null;
}

export function listVendors() {
  return Array.from(vendors.values());
}

/**
 * Creates an authorized repair ticket for a faulty or damaged asset.
 */
export function createRepairTicket({
  assetSerial,
  vendorId,
  faultDescription,
  estimatedCostPaise = 0,
  priority = "NORMAL",
  actorId = "DS-OWNER-01",
}) {
  const cleanSerial = String(assetSerial).trim().toUpperCase();
  const asset = getAssetBySerial(cleanSerial);
  if (!asset) {
    throw new Error(`Asset ${cleanSerial} was not found in inventory.`);
  }

  const vendor = vendors.get(vendorId);
  if (!vendor) {
    throw new Error(`Vendor ${vendorId} not found.`);
  }

  // Update asset condition to IN_REPAIR
  updateAssetCondition(cleanSerial, AssetCondition.IN_REPAIR, actorId, `Sent to ${vendor.name} for repair.`);

  const ticketId = generateTicketId();
  const ticket = {
    ticketId,
    assetSerial: cleanSerial,
    assetCategory: asset.category,
    assetModel: asset.model,
    vendorId,
    vendorName: vendor.name,
    faultDescription: String(faultDescription).trim(),
    priority,
    estimatedCostPaise: Math.trunc(Number(estimatedCostPaise)) || 0,
    actualCostPaise: 0,
    status: RepairStatus.SENT_TO_VENDOR,
    sentDate: new Date().toISOString(),
    returnDate: null,
    vendorInvoiceNo: null,
    notes: "",
    createdBy: actorId,
    updatedAt: new Date().toISOString(),
  };

  repairTickets.set(ticketId, ticket);

  appendAuditLog({
    actorId,
    actorRole: "stock_manager",
    action: "REPAIR_TICKET_CREATED",
    entityType: "REPAIR_TICKET",
    entityId: ticketId,
    payload: { assetSerial: cleanSerial, vendorName: vendor.name, estimatedCostPaise: ticket.estimatedCostPaise },
  });

  return ticket;
}

/**
 * Updates a repair ticket and returns device to working or written-off condition.
 */
export function updateRepairTicket({
  ticketId,
  status,
  actualCostPaise = 0,
  returnCondition = AssetCondition.WORKING,
  vendorInvoiceNo = null,
  notes = "",
  actorId = "DS-OWNER-01",
}) {
  const ticket = repairTickets.get(ticketId);
  if (!ticket) {
    throw new Error(`Repair ticket ${ticketId} not found.`);
  }

  ticket.status = status;
  ticket.actualCostPaise = Math.trunc(Number(actualCostPaise)) || ticket.actualCostPaise;
  ticket.vendorInvoiceNo = vendorInvoiceNo ? String(vendorInvoiceNo).trim() : ticket.vendorInvoiceNo;
  ticket.notes = notes ? `${ticket.notes} | ${notes}` : ticket.notes;
  ticket.updatedAt = new Date().toISOString();

  if (status === RepairStatus.REPAIRED) {
    ticket.returnDate = new Date().toISOString();
    // Return asset back to WORKING condition in stock ledger
    updateAssetCondition(
      ticket.assetSerial,
      returnCondition,
      actorId,
      `Returned repaired from vendor: ${ticket.vendorName}`
    );
  } else if (status === RepairStatus.SCRAPPED) {
    ticket.returnDate = new Date().toISOString();
    updateAssetCondition(ticket.assetSerial, AssetCondition.WRITTEN_OFF, actorId, `Scrapped after irreparable fault.`);
  }

  appendAuditLog({
    actorId,
    actorRole: "stock_manager",
    action: "REPAIR_TICKET_UPDATED",
    entityType: "REPAIR_TICKET",
    entityId: ticketId,
    payload: { status, actualCostPaise: ticket.actualCostPaise, returnCondition },
  });

  return ticket;
}

/**
 * Returns cumulative repair spend and failure count per asset serial
 * (Highlights lemon or repeat-failure units per PRD §4.6).
 */
export function getAssetRepairCostHistory(assetSerial) {
  const cleanSerial = String(assetSerial).trim().toUpperCase();
  const asset = getAssetBySerial(cleanSerial);

  const assetTickets = Array.from(repairTickets.values()).filter((t) => t.assetSerial === cleanSerial);

  const totalRepairSpendPaise = assetTickets.reduce((sum, t) => sum + (t.actualCostPaise || t.estimatedCostPaise), 0);
  const isLemonAsset = assetTickets.length >= 3;

  return {
    assetSerial: cleanSerial,
    assetCategory: asset ? asset.category : "Unknown",
    totalRepairsCount: assetTickets.length,
    totalRepairSpendPaise,
    totalRepairCostPaise: totalRepairSpendPaise,
    totalRepairSpendRupees: (totalRepairSpendPaise / 100).toFixed(2),
    purchaseCostPaise: asset ? asset.purchaseCostPaise : 0,
    repairVsPurchaseRatio:
      asset && asset.purchaseCostPaise > 0
        ? Math.round((totalRepairSpendPaise / asset.purchaseCostPaise) * 100) / 100
        : 0,
    isLemonAsset,
    tickets: assetTickets,
  };
}

/**
 * Creates a formal Purchase Order for hardware refill.
 */
export function createPurchaseOrder({ vendorId, items = [], expectedDeliveryDate = null, actorId = "DS-OWNER-01" }) {
  const vendor = vendors.get(vendorId);
  if (!vendor) {
    throw new Error(`Vendor ${vendorId} not found.`);
  }

  if (!items || items.length === 0) {
    throw new Error("Purchase order must have at least one line item.");
  }

  let totalPoPaise = 0;
  const processedItems = items.map((i, idx) => {
    const qty = Math.max(1, Number(i.quantity) || 1);
    const unitPricePaise = Math.trunc(Number(i.unitPricePaise)) || 0;
    const lineTotal = qty * unitPricePaise;
    totalPoPaise += lineTotal;
    return {
      line: idx + 1,
      category: i.category || AssetCategory.CCTV_CAMERA,
      brand: String(i.brand || "Standard").trim(),
      model: String(i.model || "").trim(),
      quantity: qty,
      unitPricePaise,
      totalPaise: lineTotal,
    };
  });

  const poId = generatePoId();
  const po = {
    poId,
    vendorId,
    vendorName: vendor.name,
    items: processedItems,
    totalPoPaise,
    totalPoRupees: (totalPoPaise / 100).toFixed(2),
    status: PurchaseOrderStatus.APPROVED,
    expectedDeliveryDate,
    createdAt: new Date().toISOString(),
    createdBy: actorId,
  };

  purchaseOrders.set(poId, po);

  appendAuditLog({
    actorId,
    actorRole: "owner",
    action: "PURCHASE_ORDER_APPROVED",
    entityType: "PURCHASE_ORDER",
    entityId: poId,
    payload: { vendorName: vendor.name, totalPoPaise },
  });

  return po;
}

export function listRepairTickets({ assetSerial = null, status = null } = {}) {
  let list = Array.from(repairTickets.values());
  if (assetSerial) {
    list = list.filter((t) => t.assetSerial === String(assetSerial).trim().toUpperCase());
  }
  if (status) {
    list = list.filter((t) => t.status === status);
  }
  return list.reverse();
}

export function listPurchaseOrders({ vendorId = null, status = null } = {}) {
  let list = Array.from(purchaseOrders.values());
  if (vendorId) {
    list = list.filter((p) => p.vendorId === vendorId);
  }
  if (status) {
    list = list.filter((p) => p.status === status);
  }
  return list.reverse();
}

export function _resetVendorAndRepairStore() {
  vendorSequence = 0;
  ticketSequence = 0;
  poSequence = 0;
  vendors.clear();
  repairTickets.clear();
  purchaseOrders.clear();
}
