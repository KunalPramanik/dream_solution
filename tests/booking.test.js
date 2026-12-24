import test from "node:test";
import assert from "node:assert/strict";
import "./test-env.js";
import {
  BookingStatus,
  checkStockAvailability,
  createBooking,
  generateDeliveryChallan,
  calculateOverdueReturn,
  recordWebsiteBooking,
  getBookingById,
  getBookingsList,
  updateBookingStatus,
  exportBookingsToCSV,
  _resetBookingsStore,
} from "../lib/commercial/bookings-ledger.js";
import { registerAsset, _resetStockStore, AssetCategory, AssetCondition } from "../lib/inventory/stock-ledger.js";

function seedInventory() {
  _resetBookingsStore();
  _resetStockStore();
  registerAsset({
    serialNumber: "CAM-BOOK-1",
    category: AssetCategory.CCTV_CAMERA,
    brand: "CP Plus",
    model: "Dome",
    dailyRentalPaise: 50000,
    initialCondition: AssetCondition.WORKING,
  });
  registerAsset({
    serialNumber: "CAM-BOOK-2",
    category: AssetCategory.CCTV_CAMERA,
    brand: "CP Plus",
    model: "Bullet",
    dailyRentalPaise: 50000,
    initialCondition: AssetCondition.WORKING,
  });
}

const ITEM = {
  category: "CCTV_CAMERA",
  quantity: 1,
  dailyRentalPaise: 50000,
  serialNumber: "CAM-BOOK-1",
};

function bookingInput(overrides = {}) {
  return {
    customerName: "Test Customer",
    customerPhone: "9800000000",
    eventName: "Wedding",
    venue: "Kalna",
    rentalStart: "2026-12-01T00:00:00.000Z",
    rentalEnd: "2026-12-03T00:00:00.000Z",
    items: [ITEM],
    advancePaidPaise: 30000,
    ...overrides,
  };
}

test("Booking ledger: availability, totals, advance/balance, and no double-booking", () => {
  seedInventory();
  const available = checkStockAvailability([{ category: "CCTV_CAMERA", quantity: 1 }], "2026-12-01", "2026-12-03");
  assert.equal(available.isAvailable, true);
  assert.equal(available.details[0].totalInInventory, 2);

  const booking = createBooking(bookingInput());
  assert.match(booking.id, /^BK-\d{4}-0001$/);
  assert.equal(booking.status, BookingStatus.CONFIRMED);
  assert.equal(booking.durationDays, 2);
  assert.equal(booking.totalAmountPaise, 100000);
  assert.equal(booking.advancePaidPaise, 30000);
  assert.equal(booking.balancePaise, 70000);
  assert.equal(booking.totalAmountRupees, "1000.00");

  assert.throws(
    () => createBooking(bookingInput({ customerName: "" })),
    /customerName, customerPhone, rental dates, and items are required/
  );

  const conflict = createBooking(
    bookingInput({
      rentalStart: "2026-12-02T00:00:00.000Z",
      rentalEnd: "2026-12-04T00:00:00.000Z",
      items: [{ ...ITEM, quantity: 1 }],
    })
  );
  assert.equal(conflict.status, BookingStatus.CONFIRMED);

  assert.equal(getBookingsList().length, 2);
  const shortfall = checkStockAvailability([{ category: "CCTV_CAMERA", quantity: 1 }], "2026-12-02", "2026-12-04");
  assert.equal(shortfall.isAvailable, false);
  assert.equal(shortfall.details[0].alreadyCommitted, 2);
  assert.equal(shortfall.details[0].availableForDates, 0);
  assert.throws(
    () =>
      createBooking(
        bookingInput({
          rentalStart: "2026-12-02T00:00:00.000Z",
          rentalEnd: "2026-12-04T00:00:00.000Z",
          items: [{ ...ITEM, quantity: 1 }],
        })
      ),
    (err) => err.status === 409 && /Stock shortages/.test(err.message)
  );

  const nonOverlapping = createBooking(
    bookingInput({
      rentalStart: "2026-12-10T00:00:00.000Z",
      rentalEnd: "2026-12-11T00:00:00.000Z",
    })
  );
  assert.equal(nonOverlapping.durationDays, 1);
});

test("Booking ledger: website normalization, challan, overdue penalty, status, and CSV", () => {
  seedInventory();
  const website = recordWebsiteBooking({
    id: "BK-WEB-1",
    name: "Web Client",
    mobile: "9111111111",
    total: 1000,
    advance: 250,
    status: "New",
    from: "2026-12-05",
    to: "2026-12-06",
    q: { cam: 2 },
  });
  assert.equal(website.status, BookingStatus.NEW);
  assert.equal(website.totalAmountPaise, 100000);
  assert.equal(website.advancePaidPaise, 25000);
  assert.equal(website.balancePaise, 75000);
  assert.equal(getBookingById("BK-WEB-1").customerName, "Web Client");
  assert.equal(recordWebsiteBooking(null), null);

  const inHouse = createBooking(bookingInput());
  const challan = generateDeliveryChallan(inHouse.id, {
    receiverName: "Receiver",
    receiverSignature: "signed",
    serialNumbersIssued: ["CAM-BOOK-1"],
  });
  assert.equal(challan.status, "DELIVERED_AND_ACKNOWLEDGED");
  assert.equal(challan.signatureHash.length, 64);
  assert.equal(getBookingById(inHouse.id).status, BookingStatus.IN_PROGRESS);

  const noOverdue = calculateOverdueReturn(inHouse.id, "2026-12-03T00:00:00.000Z");
  assert.equal(noOverdue.overdueDays, 0);
  assert.equal(noOverdue.overduePenaltyPaise, 0);
  const overdue = calculateOverdueReturn(inHouse.id, "2026-12-05T00:00:00.000Z");
  assert.equal(overdue.overdueDays, 2);
  assert.equal(overdue.overduePenaltyPaise, 150000);
  assert.equal(overdue.newBalanceRupees, "2200.00");

  updateBookingStatus(inHouse.id, BookingStatus.COMPLETED);
  assert.equal(getBookingById(inHouse.id).status, BookingStatus.COMPLETED);
  assert.throws(() => updateBookingStatus("BK-MISSING", BookingStatus.COMPLETED), /not found/);

  const csv = exportBookingsToCSV([website, inHouse]);
  assert.ok(
    csv.startsWith(
      "Booking ID,Customer Name,Phone,Event,Start Date,End Date,Total (INR),Advance (INR),Balance (INR),Status"
    )
  );
  assert.ok(csv.includes("BK-WEB-1"));
  assert.ok(csv.includes("COMPLETED"));

  assert.equal(getBookingsList({ status: BookingStatus.COMPLETED }).length, 1);
  assert.throws(() => generateDeliveryChallan("BK-MISSING", {}), /not found/);
  assert.throws(() => calculateOverdueReturn("BK-MISSING", "2026-12-05"), /not found/);
});
