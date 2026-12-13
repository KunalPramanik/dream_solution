# 05 — Comprehensive Audit Report

## A. Code Quality
1. **Triple Disconnected Persistence Architecture:**
   - `prisma/schema.prisma` defines 24 PostgreSQL models + `lib/db/prisma.js` exposes `getPrisma()`, yet **zero repositories** in `lib/db/repositories/` call `getPrisma()`.
   - `lib/db/repositories/user.repository.js` and `invoice.repository.js` persist to separate `data/*-store.json` files; `lib/db/repositories/venue.repository.js:9-10` is **purely in-memory** (`venues = new Map()`, `checkIns = []`); `lib/server.js:8-9` reads/writes `data/db.json`.
2. **Oversized Client Components:** `app/portal/page.js` (932 lines), `components/portal/ExpenseManagementHub.js` (780 lines), `components/portal/FirstLoginGate.js` (671 lines), `components/SiteHeader.js` (621 lines), `components/portal/StaffRosterManager.js` (566 lines).
3. **React Rules of Hooks Violation (`components/SiteHeader.js:39-43`):** `if (pathname?.startsWith("/portal")) return null;` executes *before* three `useEffect` hooks (`lines 43, 62, 73`), risking hook-order crashes on client-side navigation between `/` and `/portal`.
4. **Next.js 16 Dynamic Params Bug (`app/verify/id/[empId]/page.js:16`):** Uses synchronous `const { empId } = params;` instead of `await params`.
5. **Silent Error Swallowing:** `lib/db/repositories/user.repository.js:41,57`, `lib/db/repositories/invoice.repository.js:49,60`, `lib/queue/notification-dlq.js:33,47` use empty `catch {}` blocks that hide disk/JSON corruption.
6. **Test Coverage:** `npm test` (`tests/run-all-tests.js`) executes 39 unit/integration tests across 5 suites (all passing), but tests largely run against in-memory/mocked repositories rather than live PostgreSQL/PostGIS or end-to-end browser flows (`playwright` / `test:visual` are separate scripts not in CI).

---

## B. Security
1. **[CRITICAL] Unauthenticated Sensitive GET Endpoints on `/api/v1/`:**
   - `app/api/v1/staff/roster/route.js:9-40` (`GET` & `?format=csv`): Zero auth check — exposes full staff roster (names, mobiles, roles, wages) publicly.
   - `app/api/v1/commercial/bookings/route.js:15-53` (`GET` & `?format=csv`): Zero auth check — exposes all client bookings, mobiles, emails, and amounts.
   - `app/api/v1/inventory/movement/route.js:13-27`, `app/api/v1/inventory/dashboard/route.js`, `app/api/v1/inventory/loss-report/route.js`, `app/api/v1/staff/kyc/route.js`, `app/api/v1/staff/ledger/route.js`, `app/api/v1/commercial/brands/route.js`, `app/api/v1/commercial/rates/route.js`: Zero auth on `GET`.
2. **[CRITICAL] Inconsistent Auth Guards Bypassing Revocation, Gate & RBAC:**
   - 14+ `/api/v1/` routes (including `staff/roster` POST, `inventory/movement` POST, `commercial/bookings` POST/PATCH, `auth/logout`, `auth/gate/*`) manually parse `Authorization: Bearer` + `verifyToken()` instead of calling `requireAuth()`.
   - Consequences: (a) Cookie-based portal sessions fail on Bearer-only routes, (b) revoked sessions (`isSessionRevokedAsync`) are **not** checked, (c) `GateState.ACTIVE` enforcement is bypassed, and (d) `inventory/movement` POST (`line 39`) and `commercial/bookings` POST/PATCH (`lines 65, 96`) never check `caller.role` (`STOCK_MANAGER`/`OWNER` etc.) — any authenticated `TECHNICIAN` can issue stock or create/modify bookings!
3. **[HIGH] Unauthenticated Payment Order & Verification Endpoints (`app/api/pay/route.js`, `app/api/pay/verify/route.js`):**
   - `POST /api/pay/verify` (`line 48`) trusts client-supplied `amount` / `amountPaise` after verifying Razorpay signature rather than fetching authoritative order/payment amount from Razorpay API or server-side invoice total.
4. **[HIGH] Legacy `session()` Split-Brain (`app/api/upload/route.js:9`, `app/api/cron/route.js:88`, `app/api/geocode/route.js`, `app/api/v1/auth/password/reset/route.js`):**
   - Uses legacy `lib/server.js` `session(req)` instead of `requireAuth()`, creating two incompatible session systems.
5. **[MEDIUM] Permissive CSP (`next.config.js:56-57`):** Allows `'unsafe-inline'` in both `script-src` and `style-src` in production.
6. **[MEDIUM] Dev Fallback Secret in `lib/storage.js:133,148` & `lib/security/file-encryption.js:22`:** Falls back to `"dev-storage-secret"` / `"ds-dev-storage-encryption-key-32c-secret!"` if `process.env.AUTH_SECRET` or `env.STORAGE_ENCRYPTION_KEY` is missing at runtime.
7. **Positive Security Controls Verified:**
   - `middleware.js:3-26` blocks guessable `/portal`, `/admin`, `/login`, `/dashboard` with 404.
   - `app/api/pay/webhook/route.js:17-32` fails closed when `RAZORPAY_WEBHOOK_SECRET` is missing and uses `crypto.timingSafeEqual`.
   - `app/api/upload/route.js:32-49` enforces 5 MB limit, magic-byte validation, EXIF stripping, malware scan, and AES-256-GCM envelope encryption (`lib/security/file-encryption.js`).
   - `scripts/scan-secrets.mjs` & `scripts/check-hygiene.mjs` enforce zero committed secrets.

---

## C. Performance
1. **Full-Array Linear Scans & Sync Disk I/O:** `lib/db/repositories/user.repository.js:64,70` calls `loadUsersFromDisk()` (`fs.readFileSync` + `JSON.parse`) on **every** `findUserById` and `findUserByIdentifier` call! `lib/db/repositories/base.repository.js` loads entire collections into memory before filtering/paginating.
2. **Synchronous `fs.writeFileSync` on Hot Paths:** `saveUsersToDisk()`, `savePersistedState()` (`invoice.repository.js:58-59`), and `writeDB()` (`lib/server.js`) block the Node.js event loop on every write.
3. **Large Client Bundles:** `app/portal/page.js` statically imports all 16 portal modules (`lines 13-28`) instead of `next/dynamic` code splitting.

---

## D. Data Integrity
1. **In-Memory Venue & Check-In Volatility (`lib/db/repositories/venue.repository.js:9-10`):** Venues and geofence check-ins are stored in module-level `Map`/`Array` with zero disk or DB persistence — all deployments vanish on process restart.
2. **Role Case Mismatch (`prisma/schema.prisma:16-25` vs `lib/auth/rbac-rls.js:6-16`):** Prisma `Role` enum uses UPPERCASE (`OWNER`, `DEO`, `TECHNICIAN`, and omits `AUTHORITY`), whereas `lib/auth/rbac-rls.js` uses lowercase (`"owner"`, `"deo"`, `"authority"`, `"technician"`).
3. **Duplicate State Stores for Same Entities:** Bookings, invoices, staff, and alerts exist in *both* `data/db.json` (`lib/server.js`) and `lib/db/repositories/*` (`invoices-store.json`, `users-store.json`), causing split-brain state (e.g., `/api/cron` reads `db.json` invoices while `BillingGstManager` uses `invoice.repository`).

---

## E. Hardcoded / Mock / Fake Data
| File | Line(s) | What Is Hardcoded / Mocked | Replacement Needed |
|---|---|---|---|
| `components/portal/ExecutiveCommandHub.js` | `272-275` | Hardcoded `District Deployment Fleet` array (`Purba Bardhaman: 45`, `Kolkata: 38`, `Nadia: 24`, `Hooghly: 18`) | Aggregate from live `/api/v1/deployments/venues` & `/api/v1/inventory/assets` |
| `components/portal/BillingGstManager.js` | `48` | Hardcoded `actorId: "DS-OWNER-01"` | Derive from authenticated `session.user.id` via API |
| `components/portal/InquiryPipelineManager.js` | `40` | Hardcoded `DS-OWNER-01` actor ID | Derive from authenticated session via API |
| `components/portal/CustomerBookingsManager.js` | `31, 44` | Hardcoded `DS-OWNER-01` actor ID | Derive from authenticated session via API |
| `components/portal/AuthorityDashboard.js` | `8, 13-14, 46` | Default `user` prop (`Hooghly`), `authorityName`, `authRef`, `issuedBy: "DS-OWNER-01"` | Use authenticated session user & `/api/v1/authority/*` |
| `components/portal/LiveStreamQuadViewer.js` | `6, 49-50` | Simulated `[DEMO]` CCTV streams, default `user` prop | Connect to real RTSP/HLS/WebRTC media gateway |
| `lib/server.js` | `51-200+` | Seeded `items`, `locs`, `deployments`, `customRates`, `activeBrands` in `db.json` | Migrate to PostgreSQL seed script (`prisma/seed.js`) |
| `lib/auth/user-store.js` | `48-83` | Sample DEO & Technician accounts seeded on init | Seed only via CLI/migration outside production runtime |
| `app/live-feeds/page.js` / `public/feeds/*.jpg` | — | Static JPG images simulating live surveillance | Live stream proxy or explicit demo banner |

---

## F. Frontend-Backend Mismatches
1. **Direct Server-Module Imports in 9 `"use client"` Portal Components:** `AuthorityDashboard.js`, `BillingGstManager.js`, `CustomerBookingsManager.js`, `InquiryPipelineManager.js`, `RateMatrixManager.js`, `AttendanceShiftTracker.js`, `ExpenseManagementHub.js`, `AuditAlertCenter.js`, and `LiveStreamQuadViewer.js` import `lib/*` directly in the browser instead of calling their existing `/api/v1/*` endpoints.
2. **Broken Public Contact Form (`components/contact/ContactPageContent.js` -> `POST /api/v1/commercial/inquiries`):** Backend requires `requireAuth` (`OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER`), so public visitors get `401`.
3. **Broken Signed File URL (`lib/storage.js:137`):** `generateSignedDocUrl` returns `/api/docs/view?token=...`, which does **not** exist (actual route is `/api/v1/storage/file/[fileId]?token=...`).
4. **Non-Existent Login Redirects (`app/api/v1/auth/login/route.js:95`, `lib/auth/require-auth.js:112`, `lib/auth/gate-state-machine.js:92`):** Redirects to `/portal/dashboard` and `/portal/gate`, which have no `page.js` routes (only `app/portal/page.js` exists).
5. **Flutter Mobile Refresh URL Mismatch (`mobile/lib/core/api_client.dart:78`):** Calls `/api/v1/auth/refresh` instead of `/api/v1/auth/token/refresh`.

---

## G. DevOps
- **Docker (`Dockerfile`, `docker-compose.yml`):** Multi-stage `node:20-alpine` build + PostGIS 16 + Redis 7. However, `Dockerfile` sets `ENV AUTH_SECRET=docker-build-auth-secret-key-32-chars-minimum!` during build, and `docker-compose.yml` does **not** run `prisma migrate deploy` on container startup.
- **CI (`.github/workflows/ci.yml`):** Runs `check:hygiene`, `typecheck`, `npm test`, and `npm run build` cleanly, but does **not** run `scan:secrets`, `test:contrast`, `verify:ledger`, Playwright E2E, or Flutter `flutter test`/`flutter analyze`.
- **Monitoring:** `/api/health`, `/api/ready`, `/api/metrics` exist; `lib/logging/logger.js` & `metrics.js` present.
- **Backups:** `app/api/v1/admin/backup/route.js` & `lib/admin/backup-restore.js` implement SHA-256 sealed backups.

---

## H. Documentation vs Reality
| Document Claim | Actual Code Reality |
|---|---|
| `README.md:3`: "Next.js 14 (App Router), React 18" | `package.json:29,31`: Next.js `^16.4.6`, React `^19.3.1` |
| `README.md:29`: "`lib/wbLocations.js`" | Actual pan-India & WB geo modules are in `lib/geo/*` (`lib/wbLocations.js` is legacy/wrapper) |
| `README.md:49-50`: "`/api/auth/otp/send`", "`/api/auth/otp/verify`" | Actual routes are `/api/v1/auth/otp/request` and `/api/v1/auth/otp/verify` |
| `README.md:73`: "`/portal/gate`" | No `/portal/gate` route exists; gate renders inside `app/portal/page.js` |
| `README.md:130-134`: `WHATSAPP_API_KEY`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | `.env.example:52-58` and `lib/auth/otp-service.js:104-127` use `WA_TOKEN`, `WA_PHONE_ID`, `FAST2SMS_API_KEY`, `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM` |
| `prisma/schema.prisma:1-2`: "PostgreSQL 16 with PostGIS extension" | Runtime repositories use JSON files (`data/*.json`) and in-memory Maps; Prisma client is never invoked by repositories |
| `mobile/lib/core/offline_outbox.dart:38`: Drift offline sync | `_queue` is an in-memory `List<OutboxEvent>` (not persisted to Drift/SQLite) |
