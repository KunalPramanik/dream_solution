/**
 * Legacy Database Migration Script (BE-01, BE-02)
 * Idempotently migrates data/db.json records into the repository layer.
 * Usage:
 *   node scripts/migrate-legacy-db.js [--dry-run]
 */

import fs from "fs";
import path from "path";
import { registerAsset, getAssetBySerial } from "../lib/db/repositories/stock.repository.js";
import { registerVenue, getVenueById } from "../lib/db/repositories/venue.repository.js";
import { createStaffMember, getStaffMemberById } from "../lib/db/repositories/staff.repository.js";
import { createBooking, getBookingById } from "../lib/db/repositories/booking.repository.js";
import { submitInquiry, getInquiryById } from "../lib/db/repositories/inquiry.repository.js";
import { appendAuditLog } from "../lib/db/repositories/audit.repository.js";

const isDryRun = process.argv.includes("--dry-run") || process.argv.includes("-d");
const DB_FILE = path.resolve(process.env.DATA_DIR || "./data", "db.json");

console.log("=================================================");
console.log(`🚀 M/S DREAM SOLUTIONS: LEGACY DATABASE MIGRATION`);
console.log(`Mode: ${isDryRun ? "DRY-RUN (Simulated)" : "LIVE EXECUTION"}`);
console.log(`Source File: ${DB_FILE}`);
console.log("=================================================\n");

if (!fs.existsSync(DB_FILE)) {
  console.log(`[INFO] No legacy db.json found at ${DB_FILE}. Migration not required.`);
  process.exit(0);
}

const rawData = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
const stats = {
  items: { found: 0, migrated: 0, skipped: 0 },
  emp: { found: 0, migrated: 0, skipped: 0 },
  locs: { found: 0, migrated: 0, skipped: 0 },
  book: { found: 0, migrated: 0, skipped: 0 },
  req: { found: 0, migrated: 0, skipped: 0 },
  audit: { found: 0, migrated: 0, skipped: 0 },
};

// 1. Migrate Items (Assets)
if (Array.isArray(rawData.items)) {
  stats.items.found = rawData.items.length;
  for (const item of rawData.items) {
    const serial = item.id || item.barcode || `ASSET-${Math.random()}`;
    const existing = getAssetBySerial(serial);
    if (existing) {
      stats.items.skipped++;
      continue;
    }

    if (!isDryRun) {
      registerAsset({
        serialNumber: serial,
        barcode: item.barcode || `BC-${serial}`,
        category: item.cat === "Camera" ? "CCTV_CAMERA" : item.cat === "Recorder" ? "RECORDING_STORAGE" : "ACCESSORY",
        brand: item.name.split(" ")[0] || "Generic",
        model: item.name,
        purchaseCostPaise: (item.cost || 2500) * 100,
        dailyRentalPaise: (item.rent || 150) * 100,
        condition: "GOOD",
        deploymentStatus: "IN_DEPOT",
      });
    }
    stats.items.migrated++;
  }
}

// 2. Migrate Staff (Employees)
if (Array.isArray(rawData.emp)) {
  stats.emp.found = rawData.emp.length;
  for (const e of rawData.emp) {
    const staffId = e.id || `DS-T-2611-${Math.floor(1000 + Math.random() * 9000)}`;
    const existing = getStaffMemberById(staffId);
    if (existing) {
      stats.emp.skipped++;
      continue;
    }

    if (!isDryRun) {
      createStaffMember({
        id: staffId,
        name: e.name || "Legacy Staff",
        mobile: e.mobile || `983200${Math.floor(1000 + Math.random() * 9000)}`,
        role: e.role || "technician",
        passType: "PERMANENT",
        activeDays: 365,
        dailyWagePaise: 80000,
      });
    }
    stats.emp.migrated++;
  }
}

// 3. Migrate Locations (Venues)
if (Array.isArray(rawData.locs)) {
  stats.locs.found = rawData.locs.length;
  for (const loc of rawData.locs) {
    const venueId = loc.id || `VN-${Math.random()}`;
    const existing = getVenueById(venueId);
    if (existing) {
      stats.locs.skipped++;
      continue;
    }

    if (!isDryRun) {
      registerVenue({
        venueId,
        name: loc.name,
        district: "Purba Bardhaman",
        latitude: loc.lat || 23.2324,
        longitude: loc.lng || 87.8615,
        geofenceRadiusMeters: loc.r || 50,
      });
    }
    stats.locs.migrated++;
  }
}

// 4. Migrate Bookings
if (Array.isArray(rawData.book)) {
  stats.book.found = rawData.book.length;
  for (const b of rawData.book) {
    const bookingId = b.id || `BK-2611-${Math.floor(1000 + Math.random() * 9000)}`;
    const existing = getBookingById(bookingId);
    if (existing) {
      stats.book.skipped++;
      continue;
    }

    if (!isDryRun) {
      createBooking({
        bookingId,
        clientName: b.name || "Legacy Client",
        clientMobile: b.mobile || "9832000000",
        startDate: b.from || new Date().toISOString(),
        endDate: b.to || new Date().toISOString(),
        totalAmountPaise: (b.cost || 5000) * 100,
        advancePaidPaise: (b.adv || 0) * 100,
        balanceAmountPaise: ((b.cost || 5000) - (b.adv || 0)) * 100,
      });
    }
    stats.book.migrated++;
  }
}

// 5. Migrate Requests (Inquiries)
if (Array.isArray(rawData.req)) {
  stats.req.found = rawData.req.length;
  for (const r of rawData.req) {
    const inquiryId = r.id || `INQ-${Math.random()}`;
    const existing = getInquiryById(inquiryId);
    if (existing) {
      stats.req.skipped++;
      continue;
    }

    if (!isDryRun) {
      submitInquiry({
        inquiryId,
        clientName: r.name || "Legacy Inquiry",
        mobile: r.mobile || "9832000000",
        category: r.cat || "GENERAL",
        details: r.details || "",
      });
    }
    stats.req.migrated++;
  }
}

// 6. Migrate Audit Logs
if (Array.isArray(rawData.audit)) {
  stats.audit.found = rawData.audit.length;
  for (const a of rawData.audit) {
    if (!isDryRun) {
      appendAuditLog({
        actorId: a.actor || "DS-OWNER-01",
        actorRole: "owner",
        action: a.action || "LEGACY_EVENT",
        entityType: "legacy",
        entityId: a.id || null,
        payload: a.payload || {},
      });
    }
    stats.audit.migrated++;
  }
}

console.log("Migration Summary Table:");
console.table(stats);
console.log(`\n✅ Migration ${isDryRun ? "simulation" : "execution"} completed successfully.`);
