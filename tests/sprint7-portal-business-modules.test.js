import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Commercial Inquiries & Bookings & Rates
import {
  createInquiry,
  checkDuplicateLead,
  updateInquiryStatus,
  generateWhatsAppReply,
  getInquiries,
  InquiryStatus,
  _resetInquiryStore,
} from "../lib/commercial/inquiry-pipeline.js";
import {
  createBooking,
  checkStockAvailability,
  getBookingsList,
  BookingStatus,
  _resetBookingsLedger,
} from "../lib/commercial/bookings-ledger.js";
import {
  getCurrentRates,
  getPublishedRates,
  updateRates,
  publishRatesToWebsite,
  createRateQuote,
} from "../lib/commercial/rate-matrix.js";

// Billing & GST
import {
  createManualInvoice,
  createInvoiceFromBooking,
  listInvoices,
  recordInvoicePayment,
  getReceivablesAgeingReport,
  _resetInvoiceService,
} from "../lib/billing/invoice-service.js";

// Audit & Alerts
import {
  appendAuditLog,
  verifyAuditChain,
  getAuditLogs,
  _resetAuditChain,
} from "../lib/audit/hash-chain.js";
import {
  createAlert,
  listAlerts,
  markAlertAsSeen,
  AlertSeverity,
  AlertType,
} from "../lib/alerts/alert-center.js";

// Authority & Streams & Inventory
import {
  getAuthorityDashboard,
  getScopedCCTVStreams,
} from "../lib/authority/authority-service.js";
import { generateComplianceCertificate } from "../lib/authority/compliance-certificate.js";
import { registerVenue, _resetVenueStore } from "../lib/deployments/venue-registry.js";
import { allocateManifestItem, verifyInstallScan, _resetManifestAllocator } from "../lib/deployments/manifest-allocator.js";
import { registerAsset } from "../lib/inventory/stock-ledger.js";

describe("Sprint 7: Portal Business Modules & Authority Governance", () => {
  it("7.1 Inquiry Pipeline: Lead deduplication, status transition, and WhatsApp generation", () => {
    _resetInquiryStore();

    // 1. Create initial inquiry
    const inq1 = createInquiry({
      name: "Debabrata Sen",
      phone: "9830012345",
      email: "debabrata@example.com",
      service: "CCTV Surveillance",
      scale: "12 Cameras",
      dates: "2026-11-20 to 2026-11-25",
      address: "Burdwan University Campus",
      clientIp: "127.0.0.1",
      captchaAnswer: 7,
      expectedCaptcha: 7,
    });

    assert.ok(inq1.id.startsWith("INQ-"));
    assert.equal(inq1.isDuplicate, false);
    assert.equal(inq1.status, InquiryStatus.NEW);

    // 2. Duplicate detection within 24h
    const dupCheck = checkDuplicateLead("9830012345", "CCTV Surveillance");
    assert.equal(dupCheck.isDuplicate, true);
    assert.equal(dupCheck.existingInquiryId, inq1.id);

    // 3. Status transition
    const updated = updateInquiryStatus(inq1.id, InquiryStatus.CONTACTED, "DS-OWNER-01");
    assert.equal(updated.status, InquiryStatus.CONTACTED);

    // 4. WhatsApp quick-reply generation
    const wa = generateWhatsAppReply(inq1.id);
    assert.ok(wa.encodedUrl.includes("wa.me"));
    assert.ok(wa.messageText.includes("Dream Solutions"));
    assert.ok(wa.messageText.includes(inq1.id));
  });

  it("7.2 Customer Bookings: Hardware availability check and booking ledger lifecycle", () => {
    _resetBookingsLedger();

    // Register inventory units so stock check succeeds
    for (let i = 1; i <= 15; i++) {
      try {
        registerAsset({
          serialNumber: `CAM-STOCK-TEST-${String(i).padStart(3, "0")}`,
          category: "CCTV_CAMERA",
          brand: "CP Plus",
          model: "CP Plus Dome 4MP",
          dailyRentalPaise: 25000,
        });
      } catch {}
    }

    // Hardware stock availability check
    const avail = checkStockAvailability(
      [{ category: "CCTV_CAMERA", quantity: 4 }],
      "2026-12-01",
      "2026-12-05"
    );
    assert.equal(avail.isAvailable, true);

    // Create booking
    const booking = createBooking({
      customerName: "District Administration Hooghly",
      customerPhone: "9831122334",
      customerEmail: "dm-hooghly@nic.in",
      venueName: "Hooghly Mohsin College",
      district: "Hooghly",
      rentalStart: "2026-12-01",
      rentalEnd: "2026-12-05",
      items: [{ category: "CCTV_CAMERA", quantity: 10, dailyRentalPaise: 125000 }],
      totalAmountPaise: 5000000, // ₹50,000.00
      advancePaidPaise: 2000000,  // ₹20,000.00 advance
    });

    assert.ok(booking.id.startsWith("BK-"));
    assert.equal(booking.status, BookingStatus.CONFIRMED);
    assert.equal(booking.balanceDuePaise, 3000000); // ₹30,000.00 balance
  });

  it("7.3 Rate Matrix: Versioning, quote freeze, and instant website sync (<60s)", () => {
    const current = getCurrentRates();
    assert.ok(current.version >= 1);
    assert.ok(current.rates["CP Plus Dome 4MP"]);

    // Update rates creating new version
    const newVersion = updateRates({
      newRates: {
        "CP Plus Dome 4MP": { dailyRentalPaise: 26000, purchasePaise: 390000, category: "CCTV_CAMERA" },
      },
      reason: "Quarterly tariff adjustment",
    });
    assert.ok(newVersion.version > current.version);

    // Publish to website (<60s sync)
    const pub = publishRatesToWebsite("DS-OWNER-01");
    assert.equal(pub.success, true);
    assert.equal(pub.syncLatencySec, 0);

    // Old quote freezing verification
    const frozenQuote = createRateQuote([{ name: "CP Plus Dome 4MP", quantity: 2 }], 1);
    assert.equal(frozenQuote.rateVersionApplied, 1);
  });

  it("7.4 Billing & GST: Non-gapped sequential invoicing, payments, and receivables ageing", () => {
    _resetInvoiceService();

    const inv = createManualInvoice({
      customerName: "Bengal Engineering College",
      customerGstin: "19AAACB1234F1Z1",
      customerState: "West Bengal",
      items: [
        {
          description: "CCTV Surveillance Webcasting Services",
          hsnSac: "998525",
          quantity: 1,
          ratePaise: 1000000, // ₹10,000.00
          amountPaise: 1000000,
        },
      ],
      actorId: "DS-OWNER-01",
    });

    assert.ok(inv.invoiceNumber.startsWith("DS/") || inv.invoiceNumber.startsWith("INV-"));
    assert.equal(inv.balanceAmountPaise, inv.grandTotalPaise);

    // Record partial payment
    const payment = recordInvoicePayment({
      invoiceId: inv.id,
      amountPaise: 500000, // ₹5,000.00
      paymentMethod: "UPI",
      transactionRef: "UPI-TXN-001928",
      actorId: "DS-OWNER-01",
    });
    assert.equal(payment.amountPaise, 500000);

    // Receivables Ageing Report
    const ageing = getReceivablesAgeingReport();
    assert.ok(ageing.totalOutstandingPaise > 0);
    assert.ok(ageing.buckets);
  });

  it("7.5 Cryptographic Audit Chain & Tamper Verification", () => {
    _resetAuditChain();
    // Append audit log
    const entry = appendAuditLog({
      actorId: "DS-OWNER-01",
      actorRole: "owner",
      action: "SURVEILLANCE_SYSTEM_AUDIT_CHECK",
      entityType: "system",
      entityId: "SYS-001",
      payload: { status: "OPTIMAL" },
    });

    assert.ok(entry);

    // Verify SHA-256 chain integrity
    const chainVerification = verifyAuditChain();
    assert.equal(chainVerification.valid, true);
    assert.equal(chainVerification.brokenIndex, null);
  });

  it("7.6 Authority Governance: Scoped roll-up & compliance certificate generation", () => {
    _resetVenueStore();
    _resetManifestAllocator();

    // Register asset in stock first
    try {
      registerAsset({
        serialNumber: "CP-CAM-9901",
        category: "CCTV_CAMERA",
        brand: "CP Plus",
        model: "CP Plus Dome 4MP",
      });
    } catch {}

    const venue = registerVenue({
      name: "Chinsurah Court Surveillance Hub",
      district: "Hooghly",
      latitude: 22.9031,
      longitude: 88.3967,
      geofenceRadiusMeters: 100,
    });

    // Allocate and verify install
    allocateManifestItem({
      venueId: venue.id,
      category: "CCTV_CAMERA",
      model: "CP Plus Dome 4MP",
      assetSerial: "CP-CAM-9901",
      allocatedBy: "DS-OWNER-01",
    });
    verifyInstallScan({
      venueId: venue.id,
      assetSerial: "CP-CAM-9901",
      staffId: "EMP-2611-001",
    });

    // Authority Scoped Dashboard
    const authorityUser = {
      id: "AUTH-DEO-HOOGHLY",
      role: "authority",
      jurisdiction: { district: "Hooghly" },
    };

    const dashboard = getAuthorityDashboard(authorityUser);
    assert.ok(dashboard.venues.length > 0);
    assert.equal(dashboard.totalVenues, 1);
    assert.equal(dashboard.totalCamerasDeployed, 1);

    // Generate Compliance Certificate
    const cert = generateComplianceCertificate({
      authorityName: "District Election Officer",
      authorityRole: "District Election Officer",
      department: "Office of DM Hooghly",
      scenario: "ELECTIONS",
      venueIds: [venue.id],
      officialAuthRef: "ECI/WB/2026/01",
      issuedBy: "DS-OWNER-01",
    });

    assert.ok(cert.certificateId.startsWith("CERT-"));
    assert.ok(cert.signatureHash);
    assert.equal(cert.venueCount, 1);
  });

  it("7.7 Live CCTV Feeds: Scoped RTSP streams with mandatory [DEMO] tag on simulated feeds", () => {
    const authorityUser = {
      id: "AUTH-DEO-HOOGHLY",
      role: "authority",
      jurisdiction: { district: "Hooghly" },
    };

    const streamsResult = getScopedCCTVStreams(authorityUser);
    assert.ok(streamsResult.streams.length > 0);
    const s = streamsResult.streams[0];
    assert.ok(s.streamUrl.startsWith("rtsp://"));
    assert.equal(s.tag, "[DEMO]");
    assert.equal(s.isDemo, true);
    assert.equal(s.connectionStatus, "LIVE");
  });
});
