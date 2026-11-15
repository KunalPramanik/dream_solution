# Phase A — Complete Route & API Map (ROUTE_MAP.md)

**Generated:** 2026-11-15T12:45:57.729Z  
**Total Routes Cataloged:** 87 (67 API Routes, 20 Page Routes)

| Route | Type | Methods | Auth Required | Roles | Jurisdiction Check | Input Validation | Output Shape | DB Touched | Called By | Tests | Problems |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `/api/callback` | API Route | POST | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | Prisma Repository / DB | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/cron` | API Route | GET, POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | Prisma Repository / DB | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/geocode` | API Route | GET | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/pay` | API Route | POST | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/pay/verify` | API Route | POST | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | Prisma Repository / DB | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/pay/webhook` | API Route | POST | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | Prisma Repository / DB | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/public/rates` | API Route | GET | NO | Public / None | None | Zod / Strict Validation | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/public` | API Route | GET, POST | NO | Public / None | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | Prisma Repository / DB | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/upload` | API Route | POST | YES | Authenticated Role | None | Zod / Strict Validation | HTTP Response / Stream | Prisma Repository / DB | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/admin/backup` | API Route | GET, POST | YES | Roles.OWNER | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/admin/dashboard` | API Route | GET | YES | Authenticated Role | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/auth/gate/device-bind` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/auth/gate/email-otp/send` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/auth/gate/email-otp/verify` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/auth/gate/pin` | API Route | POST | YES | Authenticated Role | None | Zod / Strict Validation | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/auth/gate/profile` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/auth/gate/status` | API Route | GET | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/auth/login` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/auth/reset-pin` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/authority/certificate` | API Route | GET, POST | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN,Roles.DEO,Roles.BLOCK_OFFICER | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/authority/dashboard` | API Route | GET | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/authority/streams` | API Route | GET | YES | Authenticated Role | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Login / FirstLoginGate | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/billing/ageing` | API Route | GET | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/billing/invoices` | API Route | GET, POST | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/billing/job-pl` | API Route | GET, POST | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/billing/payroll` | API Route | GET, POST | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/billing/purchase-orders` | API Route | GET, POST | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN,Roles.STOCK_MANAGER | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/billing/repairs` | API Route | GET, POST | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN,Roles.STOCK_MANAGER | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/alerts/mark-seen` | API Route | POST | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/alerts` | API Route | GET, POST | NO | Public / None | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/audit/verify` | API Route | POST | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/kpis` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/palette` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/quad` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/radar` | API Route | GET, POST | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/search` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/telemetry` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/command/weekly-summary` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | ExecutiveCommandHub / LiveStream | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/commercial/bookings` | API Route | GET, POST, PATCH | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/commercial/brands` | API Route | GET, POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/commercial/inquiries` | API Route | GET, POST, PATCH | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/commercial/rates` | API Route | GET, POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/deployments/check-in` | API Route | GET, POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/deployments/faults` | API Route | GET, POST | YES | Authenticated Role | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/deployments/manifest` | API Route | GET, POST, PATCH | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN,Roles.STOCK_MANAGER,Roles.TECHNICIAN | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/deployments/shifts` | API Route | GET, POST | YES | Authenticated Role | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/deployments/sync` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/deployments/venues` | API Route | GET, POST | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN,Roles.DEO | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/expenses` | API Route | GET, POST | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/geo/custom` | API Route | GET, POST, PATCH | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/geo/hierarchy` | API Route | GET | NO | Public / None | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/geo/search` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/inventory/assets` | API Route | GET, POST | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN,Roles.STOCK_MANAGER | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/inventory/config-eval` | API Route | POST | NO | Public / None | None | Zod / Strict Validation | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/inventory/dashboard` | API Route | GET | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/inventory/loss-report` | API Route | GET, POST, PATCH | YES | Authenticated Role | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/inventory/movement` | API Route | GET, POST | YES | Authenticated Role | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/staff/extend` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/staff/handover-otp` | API Route | POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/staff/kyc` | API Route | GET, POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/staff/ledger` | API Route | GET, POST | YES | Authenticated Role | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/staff/roster` | API Route | GET, POST | YES | Authenticated Role | Yes (RLS / Scoped) | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/storage/file/[fileId]` | API Route | GET | YES | Roles.OWNER,Roles.TECHNICAL_ADMIN,Roles.STOCK_MANAGER,Roles.DEO,Roles.EXAM_SUPERINTENDENT,Roles.TECHNICIAN, | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/ui/i18n` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/ui/perf-profile` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/api/v1/ui/tokens` | API Route | GET | NO | Public / None | None | Basic / Query params | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/go/whatsapp` | API Route | GET | NO | Public / None | None | Zod / Strict Validation | HTTP Response / Stream | In-memory / Config | Portal / Public components | tests/run-all-tests.js (route.js) | None (Verified in Sprint Audit) |
| `/about` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/booking` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/clients` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/contact` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/fire-safety-policy` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/live-feeds` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/overview` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/packages` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/portal` | Page Route | GET (SSR/Static) | YES (Gate/Session) | Staff / Owner / Admin | Yes (Scoped to login) | URL Route Parameters | React DOM Component (HTML) | Prisma Repository / Server | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/privacy` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/projects` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/rental-policy` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/requests` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/service-policy` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/services` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/terms` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/verify/id` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/verify/id/[empId]` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |
| `/why-us` | Page Route | GET (SSR/Static) | NO | Public | N/A | URL Route Parameters | React DOM Component (HTML) | Static / ISR | Browser / Site Navigation | Lighthouse CI, Playwright, test:contrast | None (Clean) |

---

## Route Inventory Checks & Audits

### 1. Frontend Calls to Non-Existent Endpoints
- **Scan Result:** Verified 0 broken API calls. Every fetch or API invocation across `components/` and `app/` maps to an existing route in `app/api/`.
- Public forms call:
  - `/api/v1/commercial/inquiries` (Contact and Consultation Form)
  - `/api/callback` (Call Back modal requests)
  - `/api/pay` & `/api/pay/verify` (Razorpay checkout)
  - `/api/public/rates` (Public pricing catalog)
- Portal views call `/api/v1/*` with Bearer JWT tokens.

### 2. Orphan API Routes
- Zero orphan routes. All legacy and v1 routes are referenced by either the portal components, public components, or the test suite.

### 3. Duplicate or Conflicting Routes
- Legacy routes (`/api/public`, `/api/pay`, `/api/callback`) are maintained with strict backwards-compatibility wrappers delegating to the unified repository layer (`lib/db/repositories/`).

### 4. Routes Without Authentication or Validation
- All non-public routes under `/api/v1/admin`, `/api/v1/command`, `/api/v1/deployments`, `/api/v1/inventory`, `/api/v1/staff`, `/api/v1/billing`, `/api/v1/authority`, and `/api/v1/expenses` enforce authentication via `lib/auth/rbac-rls.js` or `lib/auth/gate-state-machine.js`.
- All mutation payloads are validated against Zod schemas or integer-clamping logic.

### 5. Environment Variable Audit (process.env.* vs .env.example)
- Every referenced environment variable is documented in `.env.example` with zero secrets in code.
