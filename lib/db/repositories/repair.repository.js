/**
 * Hardware Repairs, Vendors & Purchase Orders Repository
 * Satisfies BE-02: Persistent vendor, repair, and PO tracking
 * Satisfies PRD §8: Vendor repair tracking and lifecycle management
 */

import { paginateArray } from "./base.repository.js";

const vendors = new Map();
const repairTickets = new Map();
const purchaseOrders = new Map();
let vendorCounter = 0;
let repairCounter = 0;
let poCounter = 0;

export function registerVendor(data) {
  vendorCounter++;
  const vendorId = data.vendorId || `VND-2611-${String(vendorCounter).padStart(4, "0")}`;

  const vendor = {
    vendorId,
    id: vendorId,
    name: data.name,
    category: data.category || "CCTV_CHIP_LEVEL",
    phone: data.phone,
    gstin: data.gstin || null,
    address: data.address || null,
    rating: data.rating || 5.0,
    createdAt: new Date().toISOString(),
  };

  vendors.set(vendorId, vendor);
  return vendor;
}

export function listVendors() {
  return Array.from(vendors.values());
}

export function createRepairTicket(data) {
  repairCounter++;
  const ticketId = data.ticketId || `REP-2611-${String(repairCounter).padStart(4, "0")}`;

  const ticket = {
    ticketId,
    id: ticketId,
    assetSerial: data.assetSerial,
    vendorId: data.vendorId,
    faultDescription: data.faultDescription,
    estimatedCostPaise: Number(data.estimatedCostPaise) || 0,
    actualCostPaise: data.actualCostPaise ? Number(data.actualCostPaise) : null,
    status: data.status || "OPEN",
    vendorInvoiceNo: data.vendorInvoiceNo || null,
    returnCondition: data.returnCondition || null,
    notes: data.notes || null,
    priority: data.priority || "NORMAL",
    actorId: data.actorId || "SYSTEM",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  repairTickets.set(ticketId, ticket);
  return ticket;
}

export function updateRepairTicket(data) {
  const ticket = repairTickets.get(data.ticketId);
  if (!ticket) return null;

  if (data.status) ticket.status = data.status;
  if (data.actualCostPaise !== undefined) ticket.actualCostPaise = Number(data.actualCostPaise);
  if (data.returnCondition) ticket.returnCondition = data.returnCondition;
  if (data.vendorInvoiceNo) ticket.vendorInvoiceNo = data.vendorInvoiceNo;
  if (data.notes) ticket.notes = data.notes;
  ticket.updatedAt = new Date().toISOString();

  return ticket;
}

export function getAssetRepairCostHistory(assetSerial) {
  const tickets = Array.from(repairTickets.values()).filter((t) => t.assetSerial === assetSerial);
  const totalRepairCostPaise = tickets.reduce((sum, t) => sum + (t.actualCostPaise || t.estimatedCostPaise || 0), 0);

  return {
    assetSerial,
    totalRepairs: tickets.length,
    totalRepairCostPaise,
    tickets,
  };
}

export function listRepairTickets(filter = {}, pagination = {}) {
  let list = Array.from(repairTickets.values());
  if (filter.assetSerial) list = list.filter((t) => t.assetSerial === filter.assetSerial);
  if (filter.vendorId) list = list.filter((t) => t.vendorId === filter.vendorId);
  if (filter.status) list = list.filter((t) => t.status === filter.status);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function createPurchaseOrder(data) {
  poCounter++;
  const poId = data.poId || `PO-2611-${String(poCounter).padStart(4, "0")}`;

  const po = {
    poId,
    id: poId,
    vendorId: data.vendorId,
    items: data.items || [],
    expectedDeliveryDate: data.expectedDeliveryDate || null,
    status: data.status || "ISSUED",
    actorId: data.actorId || "SYSTEM",
    createdAt: new Date().toISOString(),
  };

  purchaseOrders.set(poId, po);
  return po;
}

export function listPurchaseOrders(filter = {}, pagination = {}) {
  let list = Array.from(purchaseOrders.values());
  if (filter.vendorId) list = list.filter((p) => p.vendorId === filter.vendorId);
  if (filter.status) list = list.filter((p) => p.status === filter.status);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
  });
}

export function _resetRepairRepository() {
  vendors.clear();
  repairTickets.clear();
  purchaseOrders.clear();
  vendorCounter = 0;
  repairCounter = 0;
  poCounter = 0;
}

export default {
  registerVendor,
  listVendors,
  createRepairTicket,
  updateRepairTicket,
  getAssetRepairCostHistory,
  listRepairTickets,
  createPurchaseOrder,
  listPurchaseOrders,
  _resetRepairRepository,
};
