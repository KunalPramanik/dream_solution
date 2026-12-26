import crypto from "crypto";
import { appendAuditLog } from "../audit/hash-chain.js";
import { getAllAssets } from "../inventory/stock-ledger.js";
import { Roles } from "../auth/rbac-rls.js";
import { readDB, writeDB } from "../server.js";

// bookingId -> bookingRecord
const bookings = new Map();
let bookingSeq = 1;
let skipDiskHydration = false;

export const BookingStatus = {
  NEW: "NEW",
  CONFIRMED: "CONFIRMED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

function generateBookingId() {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const num = String(bookingSeq++).padStart(4, "0");
  return `BK-${yy}${mm}-${num}`;
}

/**
 * Checks hardware stock availability for a prospective booking window
 */
export function checkStockAvailability(requestedItems = [], rentalStart, rentalEnd) {
  const allStock = getAllAssets(Roles.OWNER);
  const totalStockByCategory = {};

  for (const item of allStock) {
    totalStockByCategory[item.category] = (totalStockByCategory[item.category] || 0) + 1;
  }

  // Calculate already committed quantities during overlapping window
  const startTs = new Date(rentalStart).getTime();
  const endTs = new Date(rentalEnd).getTime();
  const committedByCategory = {};

  for (const b of bookings.values()) {
    if (b.status === BookingStatus.CONFIRMED || b.status === BookingStatus.IN_PROGRESS) {
      const bStart = new Date(b.rentalStart).getTime();
      const bEnd = new Date(b.rentalEnd).getTime();

      // Check overlap: startA <= endB && endA >= startB
      const overlaps = startTs <= bEnd && endTs >= bStart;
      if (overlaps) {
        for (const req of b.items) {
          committedByCategory[req.category] = (committedByCategory[req.category] || 0) + req.quantity;
        }
      }
    }
  }

  const availabilityResults = [];
  let allAvailable = true;

  for (const req of requestedItems) {
    const total = totalStockByCategory[req.category] || 0;
    const committed = committedByCategory[req.category] || 0;
    const available = Math.max(0, total - committed);
    const hasEnough = available >= req.quantity;

    if (!hasEnough) allAvailable = false;

    availabilityResults.push({
      category: req.category,
      requested: req.quantity,
      totalInInventory: total,
      alreadyCommitted: committed,
      availableForDates: available,
      isAvailable: hasEnough,
      shortfall: hasEnough ? 0 : req.quantity - available,
    });
  }

  return {
    isAvailable: allAvailable,
    details: availabilityResults,
  };
}

/**
 * Creates a customer booking with availability verification
 */
export function createBooking({
  customerName,
  customerPhone,
  customerEmail,
  customerGstin,
  eventName,
  venue,
  rentalStart,
  rentalEnd,
  items = [],
  advancePaidPaise = 0,
  actorId = "DS-OWNER-01",
}) {
  if (!customerName || !customerPhone || !rentalStart || !rentalEnd || items.length === 0) {
    throw new Error("customerName, customerPhone, rental dates, and items are required.");
  }

  // 1. Availability check
  const availability = checkStockAvailability(items, rentalStart, rentalEnd);
  if (!availability.isAvailable) {
    const shortfalls = availability.details
      .filter((d) => !d.isAvailable)
      .map((d) => `${d.category} (short by ${d.shortfall})`)
      .join(", ");
    const err = new Error(`Cannot book: Stock shortages during requested dates for: ${shortfalls}`);
    err.status = 409;
    err.availability = availability;
    throw err;
  }

  // 2. Compute rental duration (days)
  const dStart = new Date(rentalStart);
  const dEnd = new Date(rentalEnd);
  const durationDays = Math.max(1, Math.ceil((dEnd - dStart) / (1000 * 60 * 60 * 24)));

  let totalAmountPaise = 0;
  for (const item of items) {
    const dailyPaise = Number(item.dailyRentalPaise) || 0;
    const qty = Number(item.quantity) || 1;
    totalAmountPaise += dailyPaise * qty * durationDays;
  }

  const advancePaise = Math.trunc(Number(advancePaidPaise)) || 0;
  const balancePaise = Math.max(0, totalAmountPaise - advancePaise);

  const id = generateBookingId();
  const now = new Date().toISOString();

  const booking = {
    id,
    customerName: String(customerName).trim(),
    customerPhone: String(customerPhone).trim(),
    customerEmail: customerEmail ? String(customerEmail).trim().toLowerCase() : null,
    customerGstin: customerGstin ? String(customerGstin).trim().toUpperCase() : null,
    eventName: String(eventName || "Surveillance Rental").trim(),
    venue: venue || "West Bengal Venue",
    rentalStart,
    rentalEnd,
    durationDays,
    items,
    totalAmountPaise,
    totalAmountRupees: (totalAmountPaise / 100).toFixed(2),
    advancePaidPaise: advancePaise,
    advancePaidRupees: (advancePaise / 100).toFixed(2),
    balancePaise,
    balanceDuePaise: balancePaise,
    balanceRupees: (balancePaise / 100).toFixed(2),
    status: BookingStatus.CONFIRMED,
    challan: null,
    overdueFeePaise: 0,
    createdAt: now,
  };

  bookings.set(id, booking);

  appendAuditLog({
    actorId,
    actorRole: "commercial",
    action: "BOOKING_CREATED",
    entityType: "booking",
    entityId: id,
    payload: { customerName: booking.customerName, totalAmountPaise, balancePaise },
  });

  return booking;
}

/**
 * Issues delivery challan with receiver e-signature hash
 */
export function generateDeliveryChallan(
  bookingId,
  { receiverName, receiverSignature, serialNumbersIssued = [], actorId = "DS-OWNER-01" }
) {
  const booking = bookings.get(bookingId);
  if (!booking) throw new Error(`Booking ${bookingId} not found.`);

  const challanId = `CHAL-${bookingId}-${Date.now()}`;
  const now = new Date().toISOString();

  const signatureHash = crypto
    .createHash("sha256")
    .update(`${challanId}|${receiverName}|${receiverSignature || "verified_token"}|${now}`)
    .digest("hex");

  const challan = {
    challanId,
    bookingId,
    customerName: booking.customerName,
    receiverName: receiverName || booking.customerName,
    serialNumbersIssued,
    signatureHash,
    issuedAt: now,
    status: "DELIVERED_AND_ACKNOWLEDGED",
    terms: "Equipment received in working order. Overdue penalty applies for unreturned items past rental end date.",
  };

  booking.challan = challan;
  booking.status = BookingStatus.IN_PROGRESS;
  bookings.set(bookingId, booking);

  appendAuditLog({
    actorId,
    actorRole: "operations",
    action: "DELIVERY_CHALLAN_SIGNED",
    entityType: "challan",
    entityId: challanId,
    payload: { bookingId, receiverName, signatureHash },
  });

  return challan;
}

/**
 * Overdue return calculator:
 * Applies 1.5x daily rental rate per day past rentalEnd
 */
export function calculateOverdueReturn(bookingId, actualReturnDate) {
  const booking = bookings.get(bookingId);
  if (!booking) throw new Error(`Booking ${bookingId} not found.`);

  const endTs = new Date(booking.rentalEnd).getTime();
  const returnTs = new Date(actualReturnDate).getTime();

  if (returnTs <= endTs) {
    return { overdueDays: 0, overduePenaltyPaise: 0, overduePenaltyRupees: "0.00" };
  }

  const overdueDays = Math.ceil((returnTs - endTs) / (1000 * 60 * 60 * 24));
  let dailyBasePaise = 0;
  for (const item of booking.items) {
    dailyBasePaise += (Number(item.dailyRentalPaise) || 0) * (Number(item.quantity) || 1);
  }

  // 1.5x daily rate penalty per overdue day
  const overduePenaltyPaise = Math.round(dailyBasePaise * 1.5 * overdueDays);

  booking.overdueFeePaise = overduePenaltyPaise;
  booking.balancePaise += overduePenaltyPaise;
  booking.balanceRupees = (booking.balancePaise / 100).toFixed(2);
  bookings.set(bookingId, booking);

  return {
    bookingId,
    overdueDays,
    dailyBasePaise,
    overduePenaltyPaise,
    overduePenaltyRupees: (overduePenaltyPaise / 100).toFixed(2),
    newBalanceRupees: booking.balanceRupees,
  };
}

function normalizeWebsiteBooking(b) {
  const totalPaise = Math.round(Number(b.total || b.sub || 0) * 100);
  const advancePaise = Math.round(Number(b.advance || 0) * 100);
  const balancePaise = Math.max(0, totalPaise - advancePaise);
  const rawStatus = String(b.status || "NEW").toUpperCase();
  const status =
    rawStatus === "NEW" || rawStatus === "New" ? BookingStatus.NEW : BookingStatus[rawStatus] || BookingStatus.NEW;

  return {
    id: b.id,
    customerName: b.name || "Website Client",
    customerPhone: b.mobile || "",
    customerEmail: b.email || "",
    venueName: b.address || b.district || "Website Booking",
    eventName: b.eventType || b.mode || "CCTV Surveillance",
    rentalStart: b.from || (b.t ? b.t.slice(0, 10) : ""),
    rentalEnd: b.to || b.from || (b.t ? b.t.slice(0, 10) : ""),
    rentalDays: Number(b.days) || 1,
    cameraCount: b.cameraCount || b.q?.cam || 1,
    cameraBrand: b.brand || "",
    cameraResolution: b.cameraResolution || "",
    recorderType: b.recorderType || "",
    district: b.district || "",
    cameraPlan: b.cameraPlan || null,
    items: Array.isArray(b.items) ? b.items : [{ category: "Camera", quantity: Number(b.q?.cam || 1) }],
    totalAmountPaise: totalPaise,
    totalAmountRupees: (totalPaise / 100).toFixed(2),
    advancePaidPaise: advancePaise,
    advancePaidRupees: (advancePaise / 100).toFixed(2),
    balancePaise,
    balanceDuePaise: balancePaise,
    balanceRupees: (balancePaise / 100).toFixed(2),
    status,
    source: "website",
    notes: b.notes || "",
    createdAt: b.t || new Date().toISOString(),
  };
}

export function recordWebsiteBooking(entry) {
  if (!entry?.id) return null;
  const record = normalizeWebsiteBooking(entry);
  bookings.set(record.id, record);
  return record;
}

export function getBookingById(bookingId) {
  return bookings.get(bookingId) || null;
}

export function getBookingsList(filter = {}) {
  if (!skipDiskHydration) {
    try {
      const db = readDB();
      if (Array.isArray(db?.book)) {
        for (const wb of db.book) {
          if (wb?.id && !bookings.has(wb.id)) {
            bookings.set(wb.id, normalizeWebsiteBooking(wb));
          }
        }
      }
    } catch {}
  }

  let list = Array.from(bookings.values());
  if (filter.status) list = list.filter((b) => b.status === filter.status);
  return list;
}

export function updateBookingStatus(bookingId, nextStatus, actorId = "DS-OWNER-01") {
  let booking = bookings.get(bookingId);
  if (!booking) {
    getBookingsList();
    booking = bookings.get(bookingId);
  }
  if (!booking) throw new Error(`Booking ${bookingId} not found.`);
  booking.status = nextStatus;
  bookings.set(bookingId, booking);

  try {
    const db = readDB();
    if (Array.isArray(db?.book)) {
      const idx = db.book.findIndex((b) => b.id === bookingId);
      if (idx !== -1) {
        db.book[idx].status = nextStatus;
        writeDB(db);
      }
    }
  } catch {}

  appendAuditLog({
    actorId,
    actorRole: "commercial",
    action: "BOOKING_STATUS_UPDATED",
    entityType: "booking",
    entityId: bookingId,
    payload: { nextStatus },
  });

  return booking;
}

export function exportBookingsToCSV(bookingsList = []) {
  const headers = [
    "Booking ID",
    "Customer Name",
    "Phone",
    "Event",
    "Start Date",
    "End Date",
    "Total (INR)",
    "Advance (INR)",
    "Balance (INR)",
    "Status",
  ];
  const rows = bookingsList.map((b) => [
    b.id,
    `"${b.customerName}"`,
    b.customerPhone,
    `"${b.eventName}"`,
    b.rentalStart,
    b.rentalEnd,
    b.totalAmountRupees,
    b.advancePaidRupees,
    b.balanceRupees,
    b.status,
  ]);
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");
}

export function _resetBookingsStore() {
  bookings.clear();
  bookingSeq = 1;
  skipDiskHydration = true;
}
export const _resetBookingsLedger = _resetBookingsStore;
