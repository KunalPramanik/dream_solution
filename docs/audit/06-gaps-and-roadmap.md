# 06 — Gaps & Recommendations

## 1. Missing Features vs. Intended Scope
1. **Live PostgreSQL + PostGIS Persistence:** `prisma/schema.prisma` (24 models) and `docker-compose.yml` (`postgis/postgis:16-3.4-alpine`) are provisioned, but no repository executes Prisma queries; `venue.repository.js` is purely in-memory.
2. **Real-Time CCTV Streaming Gateway:** `LiveStreamQuadViewer.js` and `/live-feeds` are simulated `[DEMO]` placeholders without RTSP-to-HLS/WebRTC media transcoding.
3. **Persistent Offline SQLite Outbox in Flutter:** `mobile/pubspec.yaml` includes `drift`, but `mobile/lib/core/offline_outbox.dart` only stores events in an in-memory `List`.
4. **Role-Filtered Portal Navigation:** `PortalSidebar.js` does not filter modules by `user.role`, and `config`/`loss`/`gate` are missing from `PORTAL_NAV_ITEMS`.

---

## 2. Prioritized Fix List

| Priority | Issue | Affected Files | Effort |
|---|---|---|---|
| **CRITICAL** | Add `requireAuth()` + RBAC role checks to all unauthenticated/manual `/api/v1/*` routes (especially `GET /staff/roster`, `GET /commercial/bookings`, `GET/POST /inventory/movement`, `POST /commercial/bookings`) | `app/api/v1/staff/*.js`, `app/api/v1/commercial/{bookings,brands,rates}/route.js`, `app/api/v1/inventory/{dashboard,loss-report,movement}/route.js`, `app/api/v1/geo/custom/route.js` | **M** |
| **CRITICAL** | Wire the 9 disconnected `"use client"` portal modules to fetch/mutate via `/api/v1/*` APIs instead of importing server `lib/` modules directly | `components/portal/{AuthorityDashboard,BillingGstManager,CustomerBookingsManager,InquiryPipelineManager,RateMatrixManager,AttendanceShiftTracker,ExpenseManagementHub,AuditAlertCenter,LiveStreamQuadViewer}.js` | **L** |
| **CRITICAL** | Unify persistence: migrate repositories from `data/*.json` & in-memory Maps (`venue.repository.js`) to `getPrisma()` (PostgreSQL) and retire `lib/server.js` `db.json` | `lib/db/repositories/*.js`, `lib/server.js`, `app/api/cron/route.js`, `app/verify/id/[empId]/page.js` | **L** |
| **CRITICAL** | Fix public contact form 401: either allow unauthenticated `POST` on `/api/v1/commercial/inquiries` (with rate limit + Zod) or point `ContactPageContent.js` to `/api/public` | `components/contact/ContactPageContent.js`, `app/api/v1/commercial/inquiries/route.js` | **S** |
| **HIGH** | Fix `generateSignedDocUrl` URL mismatch (`/api/docs/view` -> `/api/v1/storage/file/${fileId}`) and migrate `/api/upload` from legacy `session()` to `requireAuth()` | `lib/storage.js:137`, `app/api/upload/route.js` | **S** |
| **HIGH** | Fix React Rules of Hooks violation in `SiteHeader.js` (move `if (pathname?.startsWith("/portal")) return null;` below all `useEffect` hooks) | `components/SiteHeader.js:39-82` | **S** |
| **HIGH** | Fix Next.js 16 `await params` in `app/verify/id/[empId]/page.js:16` | `app/verify/id/[empId]/page.js` | **S** |
| **HIGH** | Verify authoritative Razorpay payment amount server-side in `POST /api/pay/verify` instead of trusting client `amount`/`amountPaise` | `app/api/pay/verify/route.js` | **S** |
| **HIGH** | Fix Flutter refresh endpoint (`/api/v1/auth/refresh` -> `/api/v1/auth/token/refresh`) & wire Drift SQLite persistence for `OfflineOutboxManager` | `mobile/lib/core/api_client.dart:78`, `mobile/lib/core/offline_outbox.dart` | **M** |
| **MEDIUM** | Fix login/gate redirect targets (`/portal/dashboard`, `/portal/gate` -> `/p-8f3k2x9q` or section query params) and align `Role` enum casing between Prisma & `rbac-rls.js` | `app/api/v1/auth/login/route.js:95`, `lib/auth/require-auth.js:112`, `lib/auth/rbac-rls.js`, `prisma/schema.prisma` | **M** |
| **MEDIUM** | Replace hardcoded `District Deployment Fleet` in `ExecutiveCommandHub.js:272-275` with live API aggregation; convert `app/portal/page.js` module imports to `next/dynamic` | `components/portal/ExecutiveCommandHub.js`, `app/portal/page.js` | **M** |
| **LOW** | Update `README.md` to match Next.js 16, React 19, `/api/v1/*` routes, and `.env.example` variable names; add `scan:secrets` & `test:contrast` to `.github/workflows/ci.yml` | `README.md`, `.github/workflows/ci.yml` | **S** |

---

## 3. Suggested Remediation Roadmap

- **Sprint A (Security & Broken Flows — 1 week):**
  Lock down all unauthenticated/manual `/api/v1/*` routes with `requireAuth()` + RBAC; fix public contact form (`/contact`), `generateSignedDocUrl` (`/api/v1/storage/file/[fileId]`), `SiteHeader.js` hook order, `verify/id/[empId]` `await params`, and Razorpay server-side amount verification.
- **Sprint B (UI-to-API Wiring & Mobile Sync — 1–2 weeks):**
  Refactor the 9 `"use client"` portal modules to call `/api/v1/*` endpoints with proper loading/error states; remove hardcoded `DS-OWNER-01` actor IDs and hardcoded district fleet metrics; fix Flutter refresh URL and Drift SQLite outbox.
- **Sprint C (PostgreSQL Consolidation & DevOps — 2 weeks):**
  Implement `getPrisma()` inside `lib/db/repositories/*.js` (starting with `venue.repository.js`, `user.repository.js`, `invoice.repository.js`); migrate `cron` and `verify/id` off `db.json`; add `prisma migrate deploy` to Docker startup and `scan:secrets` / E2E tests to CI; update `README.md`.
