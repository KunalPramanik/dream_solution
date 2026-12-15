# Codebase Analysis (`docs/ANALYSIS.md`) — Sprint 0

**Project:** M/S Dream Solutions — CCTV Camera Booking, Rental & Operations Platform  
**Date:** 2026-12-14  
**Scope:** Full read-only codebase & runtime baseline analysis per `AGENTS.md`, `SPRINTS.md` (Sprint 0), and `INSTRUCTIONS.md` (§2). Zero code changes were made in Sprint 0.

---

## 0. Baseline Verification Results (Recorded Before Any Sprint 1 Changes)

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| **Type Check** | `npm run typecheck` (`tsc --noEmit`) | **FAIL** (exit `1`) | `.next/dev/types/...` contains corrupted/invalid TS1127 characters from an interrupted dev build cache. |
| **Unit / Integration Tests** | `npm test` (`node tests/run-all-tests.js`) | **PASS** (exit `0`) | **39/39** tests passed across 5 suites, 0 failed, 0 skipped. |
| **Production Build** | `npm run build` (`next build --webpack`) | **FAIL** (exit `1`) | `app/api/v1/staff/roster/route.js:1:1` has syntax corruption (null bytes from prior interrupted edit). |
| **Hygiene Check** | `npm run check:hygiene` | **PASS** (exit `0`) | 0 banned patterns, 0 secret leaks, 0 raw `console.log` in API routes. |
| **Public Cleanliness** | `npm run check:public-clean` | **PASS** (exit `0`) | 164 public files audited; 0 portal links, 0 install prompts, 0 store badges. |
| **Secrets Scan** | `npm run scan:secrets` | **PASS** (exit `0`) | 379 source files scanned; 0 committed secrets found. |
| **Contrast Audit** | `npm run test:contrast` | **PASS** (exit `0`) | 26/26 token pairs WCAG 2.1 AA compliant across Light and Dark themes. |
| **Screenshots (Phone & Desktop)** | `browser` subagent on `http://localhost:3005` | **BLOCKED** | `chrome_devtools` MCP browser tools are unavailable in this environment (`DevToolsActivePort` / remote debugging not attached). |

---

## 1. Stack, Folder Structure, and How to Run

### Tech Stack
- **Framework:** Next.js `16.4.6` (App Router, `output: "standalone"`, webpack flag in scripts), React `19.3.1`
- **3D / Graphics:** Three.js `0.160.0`
- **Validation & Documents:** Zod `4.6.7`, `jspdf` `4.2.1`, `qrcode` `1.5.4`, `jsqr` `1.4.0`
- **Database ORM:** Prisma `7.10.1` (`@prisma/client` + `prisma` CLI) targeting PostgreSQL 16 + PostGIS (`prisma/schema.prisma`), with JSON-file / in-memory repository fallbacks when `DATABASE_URL` is absent
- **Mobile App:** Flutter (`mobile/`) + Capacitor config (`capacitor.config.json`)
- **Language / Tooling:** JavaScript (ES Modules / JSX) + TypeScript `7.0.2` (`allowJs: true`, `strict: false`, `noEmit: true`)

### Folder Structure
- `app/` — Next.js App Router pages (public pages, `/portal`, `/demo/*`, `/verify/id/*`, `/go/whatsapp`, `sitemap.js`, `robots.js`) and `app/api/` (legacy + `/api/v1/*` route handlers)
- `components/` — Public UI, `components/ui/` design system primitives, `components/background/` & `components/3d/` Three.js scenes, `components/demo/` demo showcase, `components/packages/` estimator, `components/portal/` 22 portal modules, `components/vault-lens/` onboarding & geo controls, `components/scanner/` QR/barcode scanner
- `lib/` — Domain logic, auth/RBAC/gate state machine, billing/GST engine, commercial bookings/rates/inquiries, inventory stock ledger, staff roster/KYC, pan-India geo data, `lib/db/repositories/` (18 repositories), `lib/i18n/` (EN/HI/BN)
- `prisma/` — `schema.prisma` (24 models) and migrations
- `styles/tokens.css` & `app/globals.css` — Design tokens and global styles
- `tests/` — 39+ test files orchestrated by `tests/run-all-tests.js`
- `scripts/` — Hygiene, contrast, secret scan, ledger verification, DB bootstrap/migration scripts
- `docs/` — Prior audit reports (`docs/audit/`, `docs/analysis/`), sprint plans, design specs
- `mobile/` — Flutter mobile application (`mobile/lib/...`)

### How to Run
- **Dev server:** `npm run dev` (clears `.next`, starts `next dev --webpack -p 3005`)
- **Build & Start:** `npm run build` (`next build --webpack`), `npm run start` (`next start -p 3005`)
- **Tests & Checks:** `npm test`, `npm run typecheck`, `npm run test:contrast`, `npm run check:hygiene`, `npm run check:public-clean`, `npm run scan:secrets`

---

## 2. Pages and Routes

### Public Website Pages (Accessible to Everyone)
| Route | File | Purpose | Status |
| :--- | :--- | :--- | :--- |
| `/` | `app/page.js` | Home page with 3D hero, services, booking/estimate CTAs | Working (uses older `tokens.css` palette `#EDF2F1`/`#137B70`) |
| `/services` | `app/services/page.js` | CCTV & IT rental/installation services catalog | Working |
| `/packages` | `app/packages/page.js` | Interactive split-view package estimator + rental schedule + GST summary | Working |
| `/booking` | `app/booking/page.js` | Multi-step CCTV booking form (`BookingForm.js`) | Working |
| `/contact` | `app/contact/page.js` | Contact page & inquiry submission (`ContactPageContent.js`) | **Broken submit** (calls auth-protected `/api/v1/commercial/inquiries`) |
| `/about` | `app/about/page.js` | Company background & proprietor info | Working |
| `/projects` | `app/projects/page.js` | Completed / sector project showcase | Working |
| `/clients` | `app/clients/page.js` | Client sectors served | Working |
| `/why-us` | `app/why-us/page.js` | Value proposition & SLAs | Working |
| `/overview` | `app/overview/page.js` | Company overview | Working |
| `/requests` | `app/requests/page.js` | Custom requests & repairs (`RequestForms.js`) | Working |
| `/live-feeds` | `app/live-feeds/page.js` | Simulated live surveillance matrix (`[DEMO]` labeled) | Working |
| `/privacy`, `/terms`, `/rental-policy`, `/service-policy`, `/fire-safety-policy` | `app/*/page.js` | Legal & SLA policy pages | Working |
| `/go/whatsapp` | `app/go/whatsapp/route.js` | Server redirect to WhatsApp using configured number | Working |
| `/sitemap.xml`, `/robots.txt` | `app/sitemap.js`, `app/robots.js` | SEO sitemap & crawler rules (excludes `/api/*`, `/verify/*`) | Working |

### Demo & Verification Routes
| Route | File | Access | Purpose / Status |
| :--- | :--- | :--- | :--- |
| `/demo`, `/demo/booking`, `/demo/[slug]` | `app/demo/**` | Public | Duplicate/demo 3D glassmorphic CCTV booking & product showcase |
| `/verify/id`, `/verify/id/[empId]` | `app/verify/id/**` | Public (`noindex`) | Staff ID QR verification (`await params` fixed) |

### Private Portal Route
| Route | File | Access | Purpose / Status |
| :--- | :--- | :--- | :--- |
| `/p-8f3k2x9q` (rewritten to `/portal`) | `app/portal/page.js` + `middleware.js` | Authenticated Staff/Owner (`noindex`, `X-Frame-Options: DENY`) | Full private portal: login, onboarding gate (`GateStepper`), Command Hub, Stock, Deployments, Staff Roster, Attendance, Expenses, Inquiries, Bookings, Rate Matrix, Billing/GST, Audit/Alerts, Authority Dashboard, Profile. Guessable paths (`/portal`, `/admin`, `/login`, `/dashboard`, `/staff`, `/console`, `/internal`) return `404` via `middleware.js`. |

---

## 3. API Endpoints Summary (69 Route Files)

- **Public & Payment APIs:**
  - `GET /api/health`, `GET /api/ready`, `GET /api/metrics`, `GET /api/public`, `GET /api/public/rates`, `GET /api/geocode`
  - `POST /api/callback` — Public callback / lead submission
  - `POST /api/pay`, `POST /api/pay/verify`, `POST /api/pay/webhook` — Razorpay order creation, HMAC `timingSafeEqual` verification + server-side Razorpay payment fetch, webhook verification
  - `POST /api/upload`, `GET /api/v1/storage/file/[fileId]` — Encrypted file upload & signed file retrieval
  - `GET/POST /api/cron` — Scheduled maintenance/audit tasks
- **Auth & Onboarding Gate (`/api/v1/auth/*`):**
  - `login`, `logout`, `token/refresh`, `otp/request`, `otp/verify`, `password/change`, `password/forgot`, `password/reset`, `reset-pin`, `sessions`, `permissions`, `backup-codes/regenerate`
  - `gate/status`, `gate/pin`, `gate/profile`, `gate/email-otp/send`, `gate/email-otp/verify`, `gate/device-bind`
- **Commercial (`/api/v1/commercial/*`):**
  - `bookings` (GET/POST/PATCH — public booking creation or portal management; needs audit of public vs authenticated split), `rates` (GET/POST — versioned rate matrix + `sync_stock`), `brands`, `inquiries` (currently requires `requireAuth`, breaking `/contact` public form)
- **Billing & GST (`/api/v1/billing/*`):**
  - `invoices` (GET/POST — sequential GST invoices, payments, credit notes, `convert_booking`), `ageing`, `documents`, `job-pl`, `payroll`, `purchase-orders`, `repairs`
- **Inventory & Deployments (`/api/v1/inventory/*`, `/api/v1/deployments/*`):**
  - `assets` (GET/POST — registers stock + auto-syncs rate matrix), `movement`, `dashboard`, `config-eval`, `loss-report`
  - `venues`, `manifest`, `check-in`, `shifts`, `faults`, `sync`
- **Staff, Expenses, Command, Authority, Geo, Admin, UI (`/api/v1/*`):**
  - `staff/roster` (**currently corrupted at line 1**, blocks `npm run build`), `staff/kyc`, `staff/equipment`, `staff/extend`, `staff/handover-otp`, `staff/ledger`
  - `expenses`, `authority/dashboard`, `authority/certificate`, `authority/streams`
  - `command/kpis`, `command/alerts`, `command/alerts/mark-seen`, `command/audit/verify`, `command/palette`, `command/quad`, `command/radar`, `command/search`, `command/telemetry`, `command/weekly-summary`, `command/ai-analysis`
  - `geo/hierarchy`, `geo/search`, `geo/custom`
  - `admin/dashboard`, `admin/backup`, `ui/i18n`, `ui/perf-profile`, `ui/tokens`

---

## 4. Database Tables, Relations & Business Rules

- **Prisma Schema (`prisma/schema.prisma`, 693 lines, 24 models):** PostgreSQL 16 + PostGIS (`User`, `DeviceSession`, `PinHistoryEntry`, `StaffMember`, `KycDocument`, `AdvanceLedger`, `AttendanceShift`, `ExpenseClaim`, `Asset`, `StockMovement`, `Venue`, `DeploymentManifest`, `FaultReport`, `LossIncident`, `Inquiry`, `Booking`, `RateVersion`, `Invoice`, `InvoicePayment`, `CreditNote`, `RepairTicket`, `PayrollRun`, `AuditLog`, `Alert`).
- **Runtime Persistence Reality:** `lib/db/prisma.js` returns `null` when `DATABASE_URL` is unset. Repositories in `lib/db/repositories/*.js` and stores in `lib/` mostly use JSON files (`data/*-store.json`, `data/db.json`) or in-memory `Map`s (e.g., `lib/deployments/venue-registry.js`, `lib/staff/staff-store.js`, `lib/commercial/rate-matrix.js`) rather than active Prisma queries.
- **Business Rules Location:**
  - GST & sequential invoice numbering: `lib/billing/gst-engine.js`, `lib/billing/invoice-service.js`
  - Rate matrix & versioning: `lib/commercial/rate-matrix.js`
  - Auth, password policy (12+ chars), PIN policy, 4-step GateState: `lib/auth/*`
  - Bookings & stock availability: `lib/commercial/bookings-ledger.js`, `lib/inventory/stock-ledger.js`

---

## 5. Booking Flow (Click -> Database -> Notification)

1. Customer opens `/packages` (estimator) or `/booking` (`BookingForm.js`) or `/demo/booking`.
2. Selects billing mode (`Rent` / `Buy`), camera count, recorder (`NVR`/`DVR`/`WiFi`), brand, resolution, dates & rental days, district & venue address, contact details.
3. `BookingForm.js` fetches live rates (`/api/public/rates`) and submits `POST /api/v1/commercial/bookings`.
4. Server validates input, generates `BK-XXXX` reference, records booking in ledger (`bookings-ledger.js` / `booking.repository.js`), and triggers owner notification (`lib/server.js` `notify` / `notification-dlq.js`).
5. Optional Razorpay advance payment calls `POST /api/pay` -> Razorpay checkout -> `POST /api/pay/verify` (HMAC-SHA256 + Razorpay API check).
6. Portal displays bookings in `CustomerBookingsManager.js` (with View modal & GST Invoice conversion via `POST /api/v1/billing/invoices`).

---

## 6. Login, OTP, Password & Session Flow

1. Owner/staff visits secret portal URL `/p-8f3k2x9q` (rewritten to `/portal` by `middleware.js`).
2. `POST /api/v1/auth/login` verifies email/mobile/ID + password (scrypt/Argon2 style salted hash in `password-policy.js`) with 5-attempt / 15-min lockout (`user-store.js`).
3. Owner role requires 2-step email OTP (`otp/request` -> `otp/verify`).
4. Issues JWT access + refresh tokens (`lib/auth/jwt-session.js`) with refresh rotation & replay revocation (`token/refresh`, `logout`, `sessions`).
5. If `accountState !== "ACTIVE"` (`TEMP_PIN` -> `PIN_CHANGED` -> `PROFILE_DRAFT` -> `EMAIL_VERIFIED` -> `ACTIVE`), `app/portal/page.js` renders `GateStepper` (forced PIN/password change, profile/KYC, email OTP, device bind) before unlocking the portal.

---

## 7. Bugs, Security Problems, Slow Parts & Mobile Layout Issues

1. **[CRITICAL - Build Blocker]** `app/api/v1/staff/roster/route.js` line 1 contains corrupted null bytes (`Syntax Error`), breaking `npm run build`.
2. **[HIGH - Typecheck Blocker]** `.next/dev/types/...` has corrupted TS files causing `tsc --noEmit` (`npm run typecheck`) to fail.
3. **[HIGH - Broken Public Feature]** `components/contact/ContactPageContent.js:99` posts to `/api/v1/commercial/inquiries`, which requires `requireAuth` (`401 AUTH_REQUIRED` for public visitors).
4. **[HIGH - Depreciation Warning]** `middleware.js` triggers Next.js 16 warning: `The "middleware" file convention is deprecated. Please use "proxy" instead.`
5. **[HIGH - Design System Drift vs `INSTRUCTIONS.md`]** Current `styles/tokens.css` uses `#EDF2F1` / `#137B70` (light) and `#060F15` / `#64EAD3` (dark), and `next.config.js` allows Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`), whereas `INSTRUCTIONS.md` §4 specifies the **"Viewfinder"** palette (`#EEF2F5` / `#101C2C`, `#1F5EFF` / `#7DA2FF`, `#FFB020`, `#C62F35` / `#FF8A8E`) and self-hosted `Archivo` + `Source Sans 3` fonts.
6. **[MEDIUM - Cold Compile Latency]** `next dev --webpack` took ~36.9s to boot and cold-compile routes under first request.
7. **[MEDIUM - Volatility]** Several `lib/` stores (e.g., `rate-matrix.js`, `staff-store.js`, `venue-registry.js`) keep state in process memory alongside partial JSON stores, risking data loss on restart when PostgreSQL is not connected.
8. **[BLOCKED - Visual/Mobile Screenshot Audit]** `chrome_devtools` MCP tools were unavailable in Sprint 0, so live phone (`390x844`) and desktop (`1280x800`) screenshots could not be captured yet.

---

## 8. Duplicates Found

| Category | Duplicate Files | Keep | Proof / Notes |
| :--- | :--- | :--- | :--- |
| **Booking / Showcase Flows** | `app/demo/*` & `components/demo/*` (`DemoBookingWizard.js`, `DemoContactForm.js`, `DemoProductsBrowser.js`, `DemoWelcomeIntro.js`, `ThreeCameraShowcase.js`) vs `app/booking/page.js`, `components/BookingForm.js`, `components/WelcomeIntro3D.js` | Main public routes (`/booking`, `/packages`, `WelcomeIntro3D.js`) | `/demo/*` duplicates booking, contact, intro, and 3D camera showcase separately from the main site. |
| **3D Scenes** | `components/background/SceneBackground.js`, `components/Scene.js`, `components/3d/HeroCameraScene.js`, `components/3d/SurveillanceHub3D.js`, `components/demo/ThreeCameraShowcase.js` | Consolidate into one shared 3D scene system (`INSTRUCTIONS.md` §5) | Multiple separate Three.js canvases/scenes exist across public & demo pages. |
| **Onboarding Gate UI** | `components/vault-lens/GateStepper.js` vs `components/portal/FirstLoginGate.js` | `GateStepper.js` (used by `app/portal/page.js` VIEW 2) | `FirstLoginGate.js` is also mounted at `activeSection === "gate"`, duplicating onboarding steps. |
| **i18n Files** | `lib/i18n/locales/{en,hi,bn}.js` AND `lib/i18n/locales/{en,hi,bn}.json` + `lib/ui/i18n.js` | `lib/i18n/index.js` + single locale format | Duplicate JS and JSON locale files plus `lib/ui/i18n.js`. |
| **Design Tokens** | `styles/tokens.css` vs `lib/ui/tokens.js` | `styles/tokens.css` (updated to Viewfinder tokens in Sprint 2) | Two places defining design tokens. |
| **Geo Data** | `lib/wbLocations.js` vs `lib/geo/west-bengal-hierarchy.js` & `lib/geo/pan-india-master.js` | `lib/geo/*` | Legacy `wbLocations.js` overlaps with structured `lib/geo/` hierarchy. |

---

## 9. Hardcoded Values and Mock Data (Selected Locations)

| Item | File & Line | Value / Issue |
| :--- | :--- | :--- |
| Business email / altEmail | `lib/data.js:7-8` | `"dreamsolution97@gmail.com"`, `"contact@dreamsolutions.in"` |
| Technician fee & Advance % | `lib/data.js:545, 547` | `ELEC_PER_CAM = 300`, `ADVANCE_PCT = 30` |
| Camera buy rate | `components/BookingForm.js:154` | `const baseRatePerCameraBuy = 2800;` |
| Company profile fallbacks | `lib/config/company-profile.js:10-21` | Fallback GSTIN `"19ABCDE1234F1Z5"`, PAN `"ABCDE1234F"`, phone `"9832000000"`, UPI `"dreamsolutions@upi"` |
| Initial Rate Matrix v1 | `lib/commercial/rate-matrix.js:15-36` | Hardcoded initial equipment & aux fees in memory |
| Simulated Live Feeds | `app/live-feeds/page.js`, `components/LiveSurveillanceMatrix.js`, `components/portal/LiveStreamQuadViewer.js` | Marked `[DEMO]` simulated camera streams |

---

## 10. Existing Features That Must Keep Working

1. Public website: Home, Services, Packages estimator (live stock/rates, rental days, GST), Online Booking (`/booking` with Razorpay advance option), Projects, Clients, Why Us, Overview, Requests, Live Feeds (`[DEMO]`), Policy pages, WhatsApp redirect, Staff ID QR verification (`/verify/id/[empId]`).
2. Multi-language (EN / HI / BN) and Light / Dark theme toggle.
3. Secret Owner/Staff Portal (`/p-8f3k2x9q`, 404 on guessable paths, `noindex`).
4. Auth, 2-step Owner Email OTP, 4-step Onboarding Gate, RBAC/RLS, session revocation.
5. All Portal modules: Executive Command Hub, Inventory Stock Ledger & QR Scanner, Deployments/Manifests/Venues, Laptop Config Evaluator, Loss/Fault Dashboard, Staff Roster & KYC, Attendance/Geofenced Shifts, Expense Management, Inquiry Pipeline, Customer Bookings (View + GST Invoice creation), Rate Matrix & Tariff Versioning, Billing & GST (sequential invoices, ageing, payroll, repairs, P&L), Audit Hash Chain & Alerts, Authority Dashboard, Encrypted Backup.
6. Flutter Mobile App (`mobile/`) API compatibility.

---

## Questions for the Owner (Required Before Sprint 1)

1. **`docs/ASSETS.md` & Real Camera Photos:** `docs/ASSETS.md` is not present in the repository yet, and `public/assets/cameras/` does not exist. Please provide `docs/ASSETS.md` (or list your real camera models + supply photos in `public/assets/cameras/`). Until real photos are supplied, should Sprint 1 remove all drawn SVG/3D camera shapes and hide camera photo blocks cleanly?
2. **Database (`DATABASE_URL`):** Are we continuing with JSON/file persistence for local dev, or do you want a live PostgreSQL 16 + PostGIS `DATABASE_URL` connected?
3. **Clear Glass & Motion Approval:** Confirm you approve starting **Sprint 1: Cleanup and fixes** (removing drawn/non-real camera pictures and procedural 3D camera shapes while keeping all working booking/portal features intact).

---

## 11. Existing Camera Pictures & 3D Models Audit (Real Product Check)

| Asset / Component | Location | Type | Real Product? | Action Required (Sprint 1 / Sprint 3–5) |
| :--- | :--- | :--- | :--- | :--- |
| `public/figma/camera-body.svg`, `mounting-bracket.svg`, `hero-frame.svg`, `lower-glass-plane.svg`, `upper-glass-plane.svg`, `radar-details.svg` | `public/figma/` & `components/3d/HeroCameraScene.js` | Drawn SVG camera parts | **No** (drawn illustration) | Replace hero camera layers with real camera photos from `public/assets/cameras/` (hide block if missing). Remove drawn camera SVGs. |
| `SceneBackground.js` Dome/Bullet/PTZ meshes | `components/background/SceneBackground.js` | Procedural Three.js (`CylinderGeometry`, `SphereGeometry`) | **No** (code-shaped 3D cameras) | Remove procedural camera geometry; keep abstract background (blurred colour shapes, radar/grid/view-cone graphics). |
| `ViewfinderShowcase.js` (`CameraExplodedStory`, `CameraTypeViewer`) | `components/3d/ViewfinderShowcase.js` | CSS/HTML drawn camera shapes | **No** (drawn CSS shapes) | Replace with real camera photo callouts & optional `.glb` viewer (only when `.glb` exists). |
| `public/feeds/feed_*.jpg` (5 files) | `public/feeds/` | Simulated feed backdrop photos | **Simulated `[DEMO]`** (not camera product photos) | Keep `[DEMO]` labeled only on `/live-feeds`; do not present as real camera product photos. |
| `public/assets/cameras/` | **Does not exist** | Real product photos / `.glb` | **Missing** | Create directory & `Camera` DB/catalogue table in Sprint 3; owner to supply real product photos (see `docs/MISSING_ASSETS.md`). |
