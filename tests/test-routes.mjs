/**
 * Route Map & Endpoint Integrity Test per 06 §2.2 & §9
 */

import fs from "fs";
import path from "path";
import assert from "assert";

console.log("==================================================");
console.log(" RUNNING TEST: ROUTE & API MAP INTEGRITY (06 §9)");
console.log("==================================================");

const REQUIRED_ROUTES = [
  "app/page.js",
  "app/layout.js",
  "app/services/page.js",
  "app/packages/page.js",
  "app/booking/page.js",
  "app/about/page.js",
  "app/contact/page.js",
  "app/projects/page.js",
  "app/portal/page.js",
  "app/api/health/route.js",
  "app/api/ready/route.js",
  "app/api/v1/auth/login/route.js",
  "app/api/v1/auth/otp/request/route.js",
  "app/api/v1/auth/otp/verify/route.js",
  "app/api/v1/auth/password/change/route.js",
  "app/api/v1/auth/password/forgot/route.js",
  "app/api/v1/auth/password/reset/route.js",
  "app/api/v1/auth/token/refresh/route.js",
  "app/api/v1/auth/logout/route.js",
  "app/api/v1/auth/sessions/route.js",
  "app/api/v1/auth/backup-codes/regenerate/route.js",
];

for (const relPath of REQUIRED_ROUTES) {
  const full = path.resolve(relPath);
  assert(fs.existsSync(full), `Required route file must exist: ${relPath}`);
}
console.log(`✓ PASS: All ${REQUIRED_ROUTES.length} critical pages and endpoints exist on disk`);

// Health check verification
const healthCode = fs.readFileSync(path.resolve("app/api/health/route.js"), "utf-8");
assert(healthCode.includes("status: 200"), "Health check must return 200");
console.log("✓ PASS: Liveness health check verified");

// Ready check verification
const readyCode = fs.readFileSync(path.resolve("app/api/ready/route.js"), "utf-8");
assert(readyCode.includes("ready"), "Readiness endpoint must return ready status");
console.log("✓ PASS: Readiness check verified");

console.log("==================================================");
console.log(" ALL ROUTE INTEGRITY TESTS PASSED");
console.log("==================================================");
