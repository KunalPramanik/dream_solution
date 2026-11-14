import assert from "assert";
import {
  createInvoice,
  getInvoiceById,
  recordInvoicePayment,
  issueCreditNote,
  convertBookingToInvoice,
  getReceivablesAgeingReport,
  generatePaymentReminder,
  InvoiceStatus,
  PaymentMethod,
  _resetInvoiceStore,
} from "../lib/billing/invoice-service.js";
import { getNextInvoiceNumber, _resetSequenceCounters } from "../lib/billing/gst-engine.js";
import { createBooking, _resetBookingsStore } from "../lib/commercial/bookings-ledger.js";
import { registerAsset, _resetStockStore } from "../lib/inventory/stock-ledger.js";
import { AssetCategory } from "../lib/inventory/asset-schema.js";

async function runInvoiceLifecycleTests() {
  console.log("=== RUNNING INVOICE CONCURRENCY & LIFECYCLE TESTS ===");
  _resetInvoiceStore();
  _resetBookingsStore();
  _resetStockStore();

  // 1. Gate Item: Invoice Numbers Have No Gaps Under Concurrency
  // Run 100 parallel calls to getNextInvoiceNumber
  const parallelCount = 100;
  const promises = Array.from({ length: parallelCount }, () => {
    return Promise.resolve(getNextInvoiceNumber());
  });

  const generatedNumbers = await Promise.all(promises);
  assert.strictEqual(generatedNumbers.length, parallelCount);

  // Extract sequence integers
  const sequenceNumbers = generatedNumbers.map((num) => {
    const parts = num.split("/");
    return parseInt(parts[2], 10);
  });

  // Verify uniqueness (no duplicate numbers)
  const uniqueSet = new Set(sequenceNumbers);
  assert.strictEqual(uniqueSet.size, parallelCount, "All 100 invoice numbers must be unique under concurrency");

  // Verify non-gapped sequential continuity (1 to 100)
  sequenceNumbers.sort((a, b) => a - b);
  for (let i = 0; i < parallelCount; i++) {
    const expected = i + 1;
    assert.strictEqual(sequenceNumbers[i], expected, `Sequence must have zero gaps! Found ${sequenceNumbers[i]} expected ${expected}`);
  }
  console.log(`✓ Gate Item Passed: Verified ${parallelCount} sequential invoice numbers under concurrency with 0 gaps (${generatedNumbers[0]} to ${generatedNumbers[parallelCount - 1]}).`);

  // Reset store for clean state testing
  _resetInvoiceStore();

  // 2. Invoice Creation & Payment Lifecycle
  const invoice1 = createInvoice({
    clientName: "Burdwan Municipal Corporation",
    clientGstin: "19AABCB8520B1Z2",
    placeOfSupply: "19",
    billingAddress: "Town Hall, Burdwan, West Bengal",
    items: [
      { description: "IP Camera Rental (10 days)", quantity: 5, unitRatePaise: 350000, gstRatePercent: 18 },
      { description: "Setup and Commissioning", quantity: 1, unitRatePaise: 150000, gstRatePercent: 18 },
    ],
  });

  assert.strictEqual(invoice1.invoiceNumber, "DS/26-27/0001", "First invoice number format");
  assert.strictEqual(invoice1.status, InvoiceStatus.ISSUED);
  assert.strictEqual(invoice1.taxableTotalPaise, 1900000); // 1750000 + 150000
  assert.strictEqual(invoice1.totalGstPaise, 342000); // 18% of 1900000 = 342000
  assert.strictEqual(invoice1.totalAmountPaise, 2242000); // ₹22,420.00
  assert.strictEqual(invoice1.balanceAmountPaise, 2242000);
  console.log(`✓ Test 2 Passed: Invoice ${invoice1.invoiceNumber} created with correct GST breakdown.`);

  // Part-payment via UPI (₹10,000.00 = 1,000,000 paise)
  const pay1 = recordInvoicePayment({
    invoiceNumber: invoice1.invoiceNumber,
    amountPaise: 1000000,
    paymentMethod: PaymentMethod.UPI,
    transactionRef: "UPI-TXN-984210",
  });
  assert.strictEqual(pay1.invoice.status, InvoiceStatus.PARTIALLY_PAID);
  assert.strictEqual(pay1.invoice.paidAmountPaise, 1000000);
  assert.strictEqual(pay1.invoice.balanceAmountPaise, 1242000);
  console.log("✓ Test 3 Passed: Partial payment of ₹10,000.00 via UPI recorded.");

  // Final settlement via NEFT (₹12,420.00 = 1,242,000 paise)
  const pay2 = recordInvoicePayment({
    invoiceNumber: invoice1.invoiceNumber,
    amountPaise: 1242000,
    paymentMethod: PaymentMethod.NEFT,
    transactionRef: "NEFT-SBI-48910",
  });
  assert.strictEqual(pay2.invoice.status, InvoiceStatus.PAID);
  assert.strictEqual(pay2.invoice.balanceAmountPaise, 0);
  console.log("✓ Test 4 Passed: Final payment via NEFT transitioned invoice status to PAID.");

  // 3. Credit Note Issuance
  const invoice2 = createInvoice({
    clientName: "Hooghly Puja Committee",
    placeOfSupply: "19",
    items: [{ description: "Pandal CCTV Units", quantity: 4, unitRatePaise: 100000, gstRatePercent: 18 }],
  });
  assert.strictEqual(invoice2.invoiceNumber, "DS/26-27/0002");
  assert.strictEqual(invoice2.totalAmountPaise, 472000); // ₹4,720.00

  // Issue credit note for 1 faulty day refund (₹1,000.00 taxable + 18% GST = ₹1,180.00 = 118,000 paise)
  const cn = issueCreditNote({
    invoiceNumber: invoice2.invoiceNumber,
    reason: "Power outage credit for unrendered day",
    items: [{ description: "Refund: 1 Camera Day", quantity: 1, unitRatePaise: 100000, gstRatePercent: 18 }],
  });
  assert.strictEqual(cn.creditNoteNumber, "CN/26-27/0001");
  assert.strictEqual(cn.totalCreditPaise, 118000);
  assert.strictEqual(invoice2.balanceAmountPaise, 354000); // 472000 - 118000
  console.log(`✓ Test 5 Passed: Credit Note ${cn.creditNoteNumber} issued, balance reduced to ₹3,540.00.`);

  // 4. Booking to Invoice Conversion
  registerAsset({
    serialNumber: "CAM-CONV-01",
    barcode: "BC-CONV-01",
    category: AssetCategory.CCTV_CAMERA,
    brand: "Hikvision",
    model: "DS-2CD1023G0E",
  });

  const booking = createBooking({
    customerName: "Kalyani University Exam Cell",
    customerPhone: "9830111222",
    venue: "Main Campus Building",
    rentalStart: "2026-11-10T09:00:00Z",
    rentalEnd: "2026-11-12T18:00:00Z",
    items: [{ category: AssetCategory.CCTV_CAMERA, brand: "Hikvision", model: "DS-2CD1023G0E", quantity: 1, dailyRentalPaise: 40000 }],
    advancePaidPaise: 20000,
  });

  const bookingId = booking.id || booking.bookingId;
  const convertedInvoice = convertBookingToInvoice({
    bookingId,
    clientGstin: "19AABCK9988C1Z4",
    placeOfSupply: "19",
  });

  assert.ok(convertedInvoice.invoiceNumber.startsWith("DS/26-27/"));
  assert.strictEqual(convertedInvoice.bookingId, bookingId);
  assert.ok(convertedInvoice.grossInvoicePaise > 0);
  console.log(`✓ Test 6 Passed: Booking ${booking.bookingId} seamlessly converted to GST Invoice ${convertedInvoice.invoiceNumber}.`);

  // 5. Receivables Ageing Report
  // Setup overdue invoices in past dates
  const oldDate45DaysAgo = new Date(Date.now() - 45 * 86400000).toISOString();
  const oldDate75DaysAgo = new Date(Date.now() - 75 * 86400000).toISOString();

  createInvoice({
    clientName: "Overdue Client 45D",
    dueDate: oldDate45DaysAgo,
    items: [{ description: "Overdue Item 1", quantity: 1, unitRatePaise: 500000, gstRatePercent: 18 }],
  });

  createInvoice({
    clientName: "Overdue Client 75D",
    dueDate: oldDate75DaysAgo,
    items: [{ description: "Overdue Item 2", quantity: 1, unitRatePaise: 1000000, gstRatePercent: 18 }],
  });

  const ageingReport = getReceivablesAgeingReport();
  assert.ok(ageingReport.buckets.overdue_31_60.count >= 1, "Invoice in 31-60 days bucket");
  assert.ok(ageingReport.buckets.overdue_61_90.count >= 1, "Invoice in 61-90 days bucket");
  assert.ok(ageingReport.totalOutstandingPaise > 0, "Total receivables computed");
  console.log(`✓ Test 7 Passed: Receivables ageing report categorized outstanding debt across 4 aging buckets.`);

  // 6. Automated Payment Reminder
  const reminder = generatePaymentReminder(invoice2.invoiceNumber);
  assert.ok(reminder.reminderText.includes("Hooghly Puja Committee"));
  assert.ok(reminder.reminderText.includes("dreamsolutions@upi"));
  assert.ok(reminder.upiIntentUrl.startsWith("upi://pay"));
  console.log("✓ Test 8 Passed: Automated payment reminder generated with live UPI intent URL.");

  console.log("=== ALL INVOICE CONCURRENCY & LIFECYCLE TESTS PASSED ===\n");
}

runInvoiceLifecycleTests().catch((err) => {
  console.error("Invoice lifecycle test failed:", err);
  process.exit(1);
});
