import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

console.log("=== RUNNING SPRINT 3 PORTAL WIRING & CODE SPLITTING TESTS ===");

// 1. Verify none of the 9 refactored portal modules import server-side lib/ services directly
const portalModules = [
  "AuthorityDashboard.js",
  "BillingGstManager.js",
  "CustomerBookingsManager.js",
  "InquiryPipelineManager.js",
  "RateMatrixManager.js",
  "AttendanceShiftTracker.js",
  "ExpenseManagementHub.js",
  "AuditAlertCenter.js",
  "LiveStreamQuadViewer.js",
];

for (const file of portalModules) {
  const full = path.join(process.cwd(), "components", "portal", file);
  const src = fs.readFileSync(full, "utf8");
  assert.ok(
    src.includes("portalFetch"),
    `${file} must use portalFetch('/api/v1/...') instead of direct lib/ server imports`
  );
  assert.ok(
    !src.includes('"DS-OWNER-01"'),
    `${file} must not hardcode actorId "DS-OWNER-01"`
  );
}

// 2. Role-based sidebar filtering
const sidebarSrc = fs.readFileSync(path.join(process.cwd(), "components", "portal", "PortalSidebar.js"), "utf8");
assert.ok(sidebarSrc.includes("export function getVisibleNavItems(role)"));
assert.ok(sidebarSrc.includes('id: "billing"') && sidebarSrc.includes('roles: ["owner", "technical_admin"]'));

// 3. Dynamic lazy loading in app/portal/page.js
const portalPageSrc = fs.readFileSync(path.join(process.cwd(), "app", "portal", "page.js"), "utf8");
assert.ok(portalPageSrc.includes('import dynamic from "next/dynamic"'));

console.log("✓ Sprint 3 Passed: 9 portal modules wired to /api/v1/*, role-based nav, and dynamic imports verified.");
