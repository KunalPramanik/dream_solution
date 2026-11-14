import assert from "assert";
import {
  getCommandHubKPIs,
  getStreamTelemetry,
  getQuadLiveFeeds,
  getStaffLiveRadar,
  triggerEmergencySos,
  clearEmergencySos,
  generateWeeklyOwnerSummary,
  globalSearch,
  getCommandPaletteConfig,
  _resetCommandStore,
} from "../lib/command/command-service.js";
import { registerAsset, _resetStockStore, AssetCategory } from "../lib/inventory/stock-ledger.js";
import { createBooking, _resetBookingsStore } from "../lib/commercial/bookings-ledger.js";
import { createInvoice, _resetInvoiceStore } from "../lib/billing/invoice-service.js";
import { createStaffMember, _resetStaffRoster } from "../lib/staff/staff-store.js";
import { registerVenue, _resetVenuesStore } from "../lib/deployments/venue-registry.js";
import { recordShiftEvent, _resetShiftStore, ShiftEventType } from "../lib/deployments/shift-tracker.js";
import { _resetAlertStore } from "../lib/alerts/alert-center.js";
import { _resetAuditChain } from "../lib/audit/hash-chain.js";

console.log("=== RUNNING SPRINT 9 COMMAND HUB, TELEMETRY, RADAR & SEARCH TESTS ===");

// 1. Reset all stores for predictable baseline
_resetCommandStore();
_resetStockStore();
_resetBookingsStore();
_resetInvoiceStore();
_resetStaffRoster();
_resetVenuesStore();
_resetShiftStore();
_resetAlertStore();
_resetAuditChain();

// 2. Populate realistic baseline fixtures
// Assets
registerAsset({
  serialNumber: "CAM-WB-TST-01",
  category: AssetCategory.CCTV_CAMERA,
  brand: "CP-PLUS",
  model: "CP-VNP-2200L20",
  purchaseCostPaise: 450000,
  dailyRentalPaise: 40000,
});
registerAsset({
  serialNumber: "CAM-WB-TST-02",
  category: AssetCategory.CCTV_CAMERA,
  brand: "HIKVISION",
  model: "DS-2CD2143G2-I",
  purchaseCostPaise: 600000,
  dailyRentalPaise: 50000,
});

// Staff
const tech1 = createStaffMember({
  name: "Bikash Ghosh",
  mobile: "9830099881",
  role: "technician",
  jurisdiction: { district: "Purba Bardhaman", venueId: "VEN-BARD-01" },
});

// Venue
registerVenue({
  venueId: "VEN-BARD-01",
  name: "Bardhaman District Sports Stadium",
  district: "Purba Bardhaman",
  block: "Burdwan I",
  latitude: 23.2324,
  longitude: 87.8615,
  geofenceRadiusMeters: 100,
});

// Shift Event (recent heartbeat, inside geofence)
recordShiftEvent({
  staffId: tech1.id,
  staffName: tech1.name,
  venueId: "VEN-BARD-01",
  eventType: ShiftEventType.START,
  latitude: 23.2325,
  longitude: 87.8616,
  gpsAccuracyMeters: 10,
  timestamp: new Date().toISOString(),
});

// Booking
createBooking({
  customerName: "District Magistrate Office",
  customerPhone: "9830099883",
  eventName: "General Election Surveillance",
  venue: "Bardhaman Town Hall",
  rentalStart: "2026-11-10",
  rentalEnd: "2026-11-15",
  items: [
    {
      category: AssetCategory.CCTV_CAMERA,
      brand: "CP-PLUS",
      model: "CP-VNP-2200L20",
      quantity: 1,
      dailyRentalPaise: 40000,
    },
  ],
  totalAmountPaise: 15000000,
  advancePaidPaise: 5000000,
});

// Invoice
createInvoice({
  clientName: "State Election Commission",
  clientGstin: "19AAACD5555M1Z9",
  placeOfSupply: "19",
  items: [
    {
      description: "CCTV Rental Services",
      hsnSac: "997319",
      quantity: 1,
      unitRatePaise: 5000000,
      gstRatePercent: 18,
    },
  ],
  advancePaidPaise: 2000000,
});

// -------------------------------------------------------------
// Test 1: Command Hub KPIs Aggregation
// -------------------------------------------------------------
const kpisResult = getCommandHubKPIs();
assert.strictEqual(kpisResult.kpis.stockInWarehouse, 2, "Stock in warehouse must reflect registered assets.");
assert.strictEqual(kpisResult.kpis.newBookings, 1, "New bookings count must equal 1.");
assert.strictEqual(kpisResult.systemHealth.stockInvariantSatisfied, true, "Stock invariant must be satisfied.");
assert.ok(kpisResult.kpis.revenueReceivedPaise >= 0, "Revenue received must be a non-negative number.");
assert.ok(kpisResult.kpis.balanceDuePaise >= 0, "Balance due must be a non-negative number.");
console.log("✓ Test 1 Passed: Command Hub KPIs calculated accurately across commercial, inventory, and billing.");

// -------------------------------------------------------------
// Test 2: 24-Hour Telemetry HUD & District Rollup
// -------------------------------------------------------------
const telemetry = getStreamTelemetry();
assert.strictEqual(telemetry.telemetry24h.length, 24, "Telemetry must provide exactly 24 hourly buckets.");
assert.strictEqual(telemetry.telemetry24h[0].hour, "00:00");
assert.strictEqual(telemetry.telemetry24h[23].hour, "23:00");
assert.ok(telemetry.aggregates.avgBandwidthKbps > 5000, "Average bandwidth must be within expected range.");
assert.ok(telemetry.aggregates.overallUptime >= 99.0, "Uptime must meet SLA (>= 99.0%).");
assert.ok(telemetry.districtDistribution.length > 0, "District distribution must have items.");
console.log("✓ Test 2 Passed: 24-hour network/stream telemetry curve and district distribution generated.");

// -------------------------------------------------------------
// Test 3: Quad Live CCTV View Feeds (Demo mode tagged & Real RTSP gateway)
// -------------------------------------------------------------
// Demo Mode
const demoQuad = getQuadLiveFeeds({ mode: "DEMO" });
assert.strictEqual(demoQuad.isDemo, true);
assert.strictEqual(demoQuad.channels.length, 4, "Quad view must have exactly 4 channels.");
for (const ch of demoQuad.channels) {
  assert.strictEqual(ch.isDemo, true);
  assert.strictEqual(ch.tag, "[DEMO]", "Demo feeds must show explicit [DEMO] tag per PRD §2 and REVIEW_FIXES #12.");
  assert.ok(ch.rtspUrl.startsWith("rtsp://"), "RTSP URL must have rtsp:// scheme.");
  assert.ok(ch.resolution.includes("1080p"), "Resolution must be 1080p.");
}

// Production Mode
const prodQuad = getQuadLiveFeeds({
  mode: "PRODUCTION",
  customRtspUrls: { 1: "rtsp://edge.gateway.election.gov.in:8554/live/ch1" },
});
assert.strictEqual(prodQuad.isDemo, false);
assert.strictEqual(prodQuad.channels[0].tag, "[LIVE]", "Production feeds must show [LIVE] tag.");
assert.strictEqual(prodQuad.channels[0].rtspUrl, "rtsp://edge.gateway.election.gov.in:8554/live/ch1");
console.log("✓ Test 3 Passed: Quad live view verified with 4 channels, HUD telemetry, and mandatory [DEMO] tag.");

// -------------------------------------------------------------
// Test 4: Staff Live GPS Radar & Emergency SOS Trigger
// -------------------------------------------------------------
const radar = getStaffLiveRadar();
assert.strictEqual(radar.totalStaffMonitored, 1);
const trackedTechnician = radar.radar[0];
assert.strictEqual(trackedTechnician.staffId, tech1.id);
assert.strictEqual(trackedTechnician.onlineStatus, "ONLINE", "Technician with recent start event must be ONLINE.");
assert.strictEqual(trackedTechnician.geofenceStatus, "INSIDE", "Near stadium must be INSIDE geofence.");
assert.strictEqual(trackedTechnician.isSosActive, false);

// Trigger Emergency SOS (PRD §13.19)
const sosResult = triggerEmergencySos({
  staffId: tech1.id,
  venueId: "VEN-BARD-01",
  latitude: 23.2325,
  longitude: 87.8616,
  message: "Power main line sparking near control room; need urgent electrician",
});
assert.strictEqual(sosResult.success, true);
assert.ok(sosResult.alertId, "Emergency SOS must produce alert ID.");

// Radar should now show SOS active
const radarWithSos = getStaffLiveRadar();
assert.strictEqual(radarWithSos.activeSosCount, 1);
assert.strictEqual(radarWithSos.radar[0].isSosActive, true);
assert.ok(radarWithSos.radar[0].sosDetails.message.includes("Power main line"));

// Clear Emergency SOS
const cleared = clearEmergencySos(tech1.id);
assert.strictEqual(cleared, true);
const radarCleared = getStaffLiveRadar();
assert.strictEqual(radarCleared.activeSosCount, 0);
assert.strictEqual(radarCleared.radar[0].isSosActive, false);
console.log("✓ Test 4 Passed: Staff live GPS radar, online detection, and Emergency SOS lifecycle verified.");

// -------------------------------------------------------------
// Test 5: Weekly Owner Summary (WhatsApp Text & HTML Email)
// -------------------------------------------------------------
const summary = generateWeeklyOwnerSummary();
assert.ok(summary.whatsAppText.includes("M/S DREAM SOLUTIONS - WEEKLY OWNER SUMMARY"));
assert.ok(summary.whatsAppText.includes("Active Bookings:"));
assert.ok(summary.whatsAppText.includes("Revenue Collected:"));
// Zero-emoji verification: check that no emojis exist in whatsappText
const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
assert.ok(!emojiRegex.test(summary.whatsAppText), "WhatsApp text must have zero emojis.");
assert.ok(!emojiRegex.test(summary.emailHtml), "Email HTML must have zero emojis.");
assert.ok(summary.emailHtml.includes("Executive Weekly Summary"));
assert.ok(summary.emailHtml.includes("<table"));
console.log("✓ Test 5 Passed: Weekly Owner Summary generated with zero-emoji WhatsApp and HTML formats.");

// -------------------------------------------------------------
// Test 6: Multi-Domain Global Search
// -------------------------------------------------------------
// Search staff by name
const searchStaff = globalSearch({ query: "Bikash" });
assert.strictEqual(searchStaff.results.staff.length, 1);
assert.strictEqual(searchStaff.results.staff[0].title, "Bikash Ghosh");

// Search asset by serial
const searchAsset = globalSearch({ query: "CAM-WB-TST-01" });
assert.strictEqual(searchAsset.results.assets.length, 1);
assert.ok(searchAsset.results.assets[0].title.includes("CP-PLUS"));

// Search booking by customer
const searchBooking = globalSearch({ query: "Magistrate" });
assert.strictEqual(searchBooking.results.bookings.length, 1);

// Search invoice by client
const searchInvoice = globalSearch({ query: "Election" });
assert.ok(searchInvoice.results.invoices.length >= 1);

// Search venue by district
const searchVenue = globalSearch({ query: "Bardhaman" });
assert.ok(searchVenue.results.venues.length >= 1);
console.log("✓ Test 6 Passed: Global search retrieved results across Staff, Assets, Bookings, Invoices, and Venues.");

// -------------------------------------------------------------
// Test 7: Command Palette Configuration & Shortcuts
// -------------------------------------------------------------
const palette = getCommandPaletteConfig();
assert.strictEqual(palette.globalSearchShortcut, "Ctrl+K / Cmd+K");
assert.strictEqual(palette.navigationShortcuts.length, 9);
const alt2 = palette.navigationShortcuts.find((s) => s.key === "Alt+2");
assert.strictEqual(alt2.label, "Command Hub");
const alt0 = palette.navigationShortcuts.find((s) => s.key === "Alt+0");
assert.strictEqual(alt0.label, "Alert Center & Audit");
assert.ok(palette.pwaFKeyMappingNotice.includes("F-keys"));
console.log("✓ Test 7 Passed: Command palette keyboard shortcuts and PWA F-key compatibility confirmed.");

// Reset clean state
_resetCommandStore();
_resetStockStore();
_resetBookingsStore();
_resetInvoiceStore();
_resetStaffRoster();
_resetVenuesStore();
_resetShiftStore();
_resetAlertStore();
_resetAuditChain();

console.log("=== ALL SPRINT 9 COMMAND HUB & ANALYTICS TESTS PASSED ===");
