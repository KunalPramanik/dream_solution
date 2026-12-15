/**
 * Client Bookings & Equipment Availability Repository
 * Satisfies BE-02: Persistent bookings repository
 * Satisfies PRD §5: Stock collision detection, delivery challans & overdue penalty tracking
 */

import { paginateArray } from "./base.repository.js";

const bookings = new Map();
let bookingCounter = 0;
const OVERDUE_DAILY_PENALTY_PAISE = 300000; // ₹3,000.00 / day penalty

export function createBooking(data) {
  bookingCounter++;
  const bookingId = data.bookingId || `BK-2611-${String(bookingCounter).padStart(4, "0")}`;

  const booking = {
    bookingId,
    id: bookingId,
    clientName: data.clientName,
    clientMobile: data.clientMobile,
    clientEmail: data.clientEmail || null,
    eventType: data.eventType || "PUJA_EVENTS",
    venueDistrict: data.venueDistrict || "Purba Bardhaman",
    venueAddress: data.venueAddress || null,
    startDate: data.startDate,
    endDate: data.endDate,
    allocatedCameraCount: Number(data.allocatedCameraCount) || 0,
    packageKey: data.packageKey || null,
    totalAmountPaise: Number(data.totalAmountPaise) || 0,
    advancePaidPaise: Number(data.advancePaidPaise) || 0,
    balanceAmountPaise: Number(data.balanceAmountPaise) || 0,
    status: data.status || "CONFIRMED",
    challanNumber: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  bookings.set(bookingId, booking);
  return booking;
}

export function getBookingById(bookingId) {
  return bookings.get(bookingId) || null;
}

export function listBookings(filter = {}, pagination = {}) {
  let list = Array.from(bookings.values());
  if (filter.status) list = list.filter((b) => b.status === filter.status);
  if (filter.district) list = list.filter((b) => b.venueDistrict === filter.district);

  return paginateArray(list, {
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort || "createdAt",
    order: pagination.order || "desc",
    q: pagination.q,
    searchFields: ["bookingId", "clientName", "clientMobile"],
  });
}

export function checkStockAvailability({ startDate, endDate, requiredCount, totalInventory = 10 }) {
  const reqStart = new Date(startDate).getTime();
  const reqEnd = new Date(endDate).getTime();

  let maxOverlapping = 0;
  for (const b of bookings.values()) {
    if (b.status === "CANCELLED") continue;
    const bStart = new Date(b.startDate).getTime();
    const bEnd = new Date(b.endDate).getTime();

    // Overlap condition
    if (reqStart <= bEnd && reqEnd >= bStart) {
      maxOverlapping += b.allocatedCameraCount;
    }
  }

  const available = totalInventory - maxOverlapping;
  return {
    available: available >= requiredCount,
    availableUnits: Math.max(0, available),
    requiredCount,
    totalInventory,
    maxAllocatedInWindow: maxOverlapping,
  };
}

export function issueDeliveryChallan(bookingId) {
  const booking = bookings.get(bookingId);
  if (!booking) return null;

  const challanNumber = `CHAL-${bookingId}-${Date.now()}`;
  booking.challanNumber = challanNumber;
  booking.updatedAt = new Date().toISOString();
  return challanNumber;
}

export function calculateOverdueCharges(bookingId, actualReturnDate) {
  const booking = bookings.get(bookingId);
  if (!booking) return null;

  const end = new Date(booking.endDate).getTime();
  const ret = new Date(actualReturnDate).getTime();
  const diffDays = Math.max(0, Math.ceil((ret - end) / (1000 * 60 * 60 * 24)));

  const penaltyPaise = diffDays * OVERDUE_DAILY_PENALTY_PAISE;
  booking.balanceAmountPaise += penaltyPaise;
  booking.overdueDays = diffDays;
  booking.penaltyPaise = penaltyPaise;
  booking.updatedAt = new Date().toISOString();

  return {
    bookingId,
    overdueDays: diffDays,
    dailyPenaltyPaise: OVERDUE_DAILY_PENALTY_PAISE,
    totalPenaltyPaise: penaltyPaise,
    updatedBalancePaise: booking.balanceAmountPaise,
  };
}

export function _resetBookingRepository() {
  bookings.clear();
  bookingCounter = 0;
}

export default {
  createBooking,
  getBookingById,
  listBookings,
  checkStockAvailability,
  issueDeliveryChallan,
  calculateOverdueCharges,
  _resetBookingRepository,
};
