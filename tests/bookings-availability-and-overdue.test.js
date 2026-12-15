import assert from "assert";
import { registerAsset, AssetCategory, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import {
  createBooking,
  checkStockAvailability,
  generateDeliveryChallan,
  calculateOverdueReturn,
  _resetBookingsStore,
} from "../lib/commercial/bookings-ledger.js";

console.log("=== RUNNING BOOKINGS AVAILABILITY & OVERDUE PENALTY TESTS ===");

_resetStockStore();
_resetBookingsStore();

// 1. Stock Inventory: 10 Cameras available in depot
for (let i = 1; i <= 10; i++) {
  registerAsset({
    serialNumber: `CAM-ELEC-${String(i).padStart(3, "0")}`,
    category: AssetCategory.CCTV_CAMERA,
    brand: "CP Plus",
    model: "4MP Bullet",
    purchaseCostPaise: 350000,
    dailyRentalPaise: 25000, // ₹250.00
  });
}

// 2. Booking 1: Customer A reserves 8 cameras for Nov 10 to Nov 15
const booking1 = createBooking({
  customerName: "Burdwan Durgotsav Committee",
  customerPhone: "9832111333",
  eventName: "Curzon Gate Puja",
  venue: "Curzon Gate Ground",
  rentalStart: "2026-11-10",
  rentalEnd: "2026-11-15", // 5 days
  items: [{ category: AssetCategory.CCTV_CAMERA, quantity: 8, dailyRentalPaise: 25000 }],
  advancePaidPaise: 500000, // ₹5,000.00
});

assert.ok(booking1.id.startsWith("BK-"));
assert.strictEqual(booking1.durationDays, 5);
// 8 cams * ₹250 * 5 days = ₹10,000.00 (1000000 paise). Advance: ₹5,000.00. Balance: ₹5,000.00.
assert.strictEqual(booking1.totalAmountPaise, 1000000);
assert.strictEqual(booking1.balancePaise, 500000);
console.log(`✓ Booking 1 Confirmed for 8 cameras (Balance: ₹${booking1.balanceRupees}).`);

// 3. Booking 2 (Overlapping window): Customer B requests 5 cameras for Nov 12 to Nov 14
// Total in stock = 10; already committed to Booking 1 = 8; available uncommitted = 2.
// Requesting 5 must FAIL due to shortage of 3!
const availabilityCheck = checkStockAvailability(
  [{ category: AssetCategory.CCTV_CAMERA, quantity: 5 }],
  "2026-11-12",
  "2026-11-14"
);

assert.strictEqual(availabilityCheck.isAvailable, false);
assert.strictEqual(availabilityCheck.details[0].availableForDates, 2);
assert.strictEqual(availabilityCheck.details[0].shortfall, 3);

let bookingConflictBlocked = false;
try {
  createBooking({
    customerName: "School Exam Committee",
    customerPhone: "9832222444",
    eventName: "Mid-Term Exam",
    venue: "Burdwan School",
    rentalStart: "2026-11-12",
    rentalEnd: "2026-11-14",
    items: [{ category: AssetCategory.CCTV_CAMERA, quantity: 5, dailyRentalPaise: 25000 }],
  });
} catch (err) {
  if (err.status === 409) {
    bookingConflictBlocked = true;
  }
}
assert.strictEqual(bookingConflictBlocked, true, "Conflicting booking exceeding uncommitted stock must be blocked with 409");
console.log("✓ Stock Availability Engine: Successfully blocked overlapping booking with insufficient inventory.");

// 4. Delivery Challan with Digital E-Signature
const challan = generateDeliveryChallan(booking1.id, {
  receiverName: "Prabir Sen (Puja Secretary)",
  receiverSignature: "DIGITAL_SIG_HASH_99182",
  serialNumbersIssued: ["CAM-ELEC-001", "CAM-ELEC-002"],
});
assert.ok(challan.challanId.startsWith("CHAL-"));
assert.ok(challan.signatureHash.length === 64);
assert.strictEqual(challan.status, "DELIVERED_AND_ACKNOWLEDGED");
console.log(`✓ Delivery challan issued with tamper-evident e-signature (${challan.challanId}).`);

// 5. Overdue Return Penalty Calculator: Returned on Nov 17 (2 days late past Nov 15)
// 8 cameras * ₹250 daily rate * 1.5 penalty multiplier * 2 overdue days = ₹6,000.00 (600000 paise)
const overdue = calculateOverdueReturn(booking1.id, "2026-11-17");
assert.strictEqual(overdue.overdueDays, 2);
assert.strictEqual(overdue.overduePenaltyPaise, 600000);
assert.strictEqual(overdue.overduePenaltyRupees, "6000.00");
// New balance: original balance ₹5,000 + penalty ₹6,000 = ₹11,000.00
assert.strictEqual(overdue.newBalanceRupees, "11000.00");
console.log(`✓ Overdue return calculated automatically: 2 days late -> ₹${overdue.overduePenaltyRupees} penalty added to balance.`);

console.log("=== ALL BOOKINGS AVAILABILITY & OVERDUE TESTS PASSED ===\n");
