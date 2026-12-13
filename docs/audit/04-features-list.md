# 04 — Complete Feature List

Status definitions:
- **Implemented:** Works end-to-end (UI + API + domain logic + persistence).
- **Partial:** Exists in code but incomplete, disconnected from API/DB, or has broken paths.
- **Stub/Mock:** Uses simulated, static, or hardcoded data.
- **Missing:** Intended by PRD/README/config but absent from codebase.

---

| # | Module | Feature | Status | Files | Notes |
|---|---|---|---|---|---|
| **Public Website** |
| 1 | Public Web | Landing page, Services, Projects, About, Policies | **Implemented** | `app/page.js`, `app/{services,projects,about,clients,why-us,overview,privacy,terms,fire-safety-policy,rental-policy,service-policy}/page.js` | SSR pages with 3D hero (`HeroCameraScene.js`) & i18n |
| 2 | Public Web | Interactive Package Configurator & Price Estimator | **Implemented** | `app/packages/page.js`, `components/packages/*`, `lib/packages/usePackageEstimate.js` | Real-time equipment selection & rental/purchase estimate |
| 3 | Public Web | Public Booking & Razorpay Advance Checkout | **Implemented** | `app/booking/page.js`, `components/BookingForm.js`, `app/api/public/route.js`, `app/api/pay/route.js` | Falls back to demo mode if Razorpay keys unset |
| 4 | Public Web | Public Contact / Inquiry Form | **Partial** | `app/contact/page.js`, `components/contact/ContactPageContent.js`, `app/api/v1/commercial/inquiries/route.js` | Posts to `/api/v1/commercial/inquiries` which requires `requireAuth` (401 for public visitors) |
| 5 | Public Web | Public Callback & Service Request Intake | **Implemented** | `components/CallbackModal.js`, `components/RequestForms.js`, `app/api/callback/route.js`, `app/api/public/route.js` | Writes to `data/db.json` |
| 6 | Public Web | Public Live Surveillance Demo Matrix | **Stub/Mock** | `app/live-feeds/page.js`, `components/LiveSurveillanceMatrix.js`, `public/feeds/*.jpg` | Static JPG feed previews |
| 7 | Public Web | Staff QR ID Card Verification | **Partial** | `app/verify/id/page.js`, `app/verify/id/[empId]/page.js`, `lib/qrcode.js` | Reads `db.json` directly; `[empId]/page.js:16` does not `await params` |
| **Authentication, Gate & Security** |
| 8 | Auth & Gate | Hidden Portal Path Rewrite & Guessable Path Blocker | **Implemented** | `middleware.js` | Rewrites `PORTAL_BASE_PATH` (`/p-8f3k2x9q`) -> `/portal`; returns 404 for `/portal`, `/admin`, `/login`, `/dashboard` |
| 9 | Auth & Gate | Multi-Step Login (Identifier + PIN/Password + Owner 2-Step Email OTP) | **Implemented** | `app/portal/page.js`, `app/api/v1/auth/login/route.js`, `lib/auth/otp-service.js` | HMAC-SHA256 JWT + `HttpOnly` `ds_session` cookie; redirect targets `/portal/dashboard` & `/portal/gate` don't exist |
| 10 | Auth & Gate | 6-Step First-Login Security Gate | **Partial** | `components/vault-lens/GateStepper.js`, `components/portal/FirstLoginGate.js`, `app/api/v1/auth/gate/*/route.js` | Backend state machine & `GateStepper` API calls implemented; `FirstLoginGate.js` uses separate local state |
| 11 | Auth & Gate | Refresh Token Rotation & Replay Revocation | **Implemented** | `lib/auth/jwt-session.js`, `app/api/v1/auth/token/refresh/route.js`, `lib/cache/redis-store.js` | In-memory Map + Redis revocation keys |
| 12 | Auth & Gate | RBAC & Row-Level Security (Jurisdiction Isolation) | **Partial** | `lib/auth/rbac-rls.js`, `lib/auth/require-auth.js` | Enforced on `requireAuth` routes, but 11+ `/api/v1/*` routes bypass `requireAuth` and `PortalSidebar.js` does not filter nav by role |
| 13 | Auth & Gate | AES-256-GCM File Upload, EXIF Strip & Signed Serving | **Partial** | `app/api/upload/route.js`, `lib/storage.js`, `app/api/v1/storage/file/[fileId]/route.js` | Encryption & `/api/v1/storage/file/[fileId]` work, but `generateSignedDocUrl` returns non-existent `/api/docs/view?token=...` |
| **Portal Operations Modules** |
| 14 | Command Hub | Executive Command Hub (KPIs, Telemetry, Alerts, 4×4 Directory, Scanner) | **Implemented** | `components/portal/ExecutiveCommandHub.js`, `app/api/v1/command/*/route.js`, `components/scanner/ScannerSheet.js` | Telemetry uses stored/mocked pings; District Distribution widget (`lines 272-275`) is hardcoded |
| 15 | Deployments | Venue Registry, Geofence Lock & Hardware Manifest Allocation | **Partial** | `components/portal/DeploymentsManager.js`, `app/api/v1/deployments/{venues,manifest,check-in,faults,shifts,sync}/route.js` | API-wired, but `venue.repository.js` is purely in-memory (lost on restart) |
| 16 | Geo Hierarchy | Pan-India 36 States/UTs & WB 23-District Cascading Dropdown + PIN Search | **Implemented** | `components/vault-lens/CascadingGeoDropdown.js`, `lib/geo/*`, `app/api/v1/geo/{hierarchy,search,custom}/route.js` | Full hierarchy + custom venue persistence |
| 17 | Inventory | Asset Ledger, Barcode/QR Issue & Return, Laptop Config Eval, Loss/Faults | **Partial** | `components/portal/{InventoryStockManager,LaptopConfigSheet,LossFaultDashboard}.js`, `app/api/v1/inventory/*` | `dashboard`, `loss-report`, `movement` GET endpoints lack auth |
| 18 | Staff & HR | Staff Roster, KYC, Pass Validity Extension, CSV Export, Handover OTP | **Partial** | `components/portal/StaffRosterManager.js`, `app/api/v1/staff/*`, `lib/staff/*` | `roster`, `kyc`, `ledger` GET endpoints lack auth; POST uses manual `verifyToken` |
| 19 | Attendance | Field Technician Attendance & Shift Tracker | **Partial** | `components/portal/AttendanceShiftTracker.js`, `app/api/v1/deployments/{check-in,shifts,sync}/route.js` | Backend APIs exist, but UI component imports `lib/` directly without `fetch()` |
| 20 | Expenses | Field Expense Submission, Approvals, Petrol Odometer & Advances | **Partial** | `components/portal/ExpenseManagementHub.js`, `app/api/v1/expenses/route.js`, `lib/expenses/*` | Backend API exists, but UI component imports `lib/` directly without `fetch()` |
| 21 | Commercial | Inquiry Pipeline (Kanban), Bookings Ledger, Rate Matrix | **Partial** | `components/portal/{InquiryPipelineManager,CustomerBookingsManager,RateMatrixManager}.js`, `app/api/v1/commercial/*` | Backend APIs exist, but UI components import `lib/` directly without `fetch()`; `bookings`/`rates`/`brands` GET lack auth |
| 22 | Billing & GST | GST Engine (20 cases), Sequential Invoices, Ageing, Payroll, Repairs, POs | **Partial** | `components/portal/BillingGstManager.js`, `app/api/v1/billing/*`, `lib/billing/*` | Backend GST engine & APIs implemented (`invoices-store.json`), but UI imports `lib/` directly |
| 23 | Audit & Alerts | Hash-Chain Audit Trail, Tamper Check & Alert Center | **Partial** | `components/portal/AuditAlertCenter.js`, `lib/audit/*`, `app/api/v1/command/audit/verify/route.js` | Backend hash-chain & API implemented, but UI imports `lib/` directly |
| 24 | Authority | DEO/Authority Governance Dashboard & Compliance Certificates | **Partial** | `components/portal/AuthorityDashboard.js`, `app/api/v1/authority/*`, `lib/authority/*` | Backend APIs implemented, but UI imports `lib/` directly |
| 25 | Live Feeds | Portal Multi-Channel CCTV Quad Viewer (1×1, 2×2, 4×4) | **Stub/Mock** | `components/portal/LiveStreamQuadViewer.js`, `app/api/v1/authority/streams/route.js` | Simulated `[DEMO]` streams; no live RTSP/WebRTC/HLS transcoding server |
| **Background, DevOps & Mobile** |
| 26 | Background | Cron Jobs (Invoice Reminders, Silent Staff Alerts, Log Retention) | **Implemented** | `app/api/cron/route.js`, `lib/queue/notification-dlq.js` | Operates on `data/db.json` (not `invoices-store.json` or Prisma) |
| 27 | Background | Encrypted Full System Backup & Restore Drill | **Implemented** | `app/api/v1/admin/backup/route.js`, `lib/admin/backup-restore.js` | `OWNER` role via `requireAuth`, SHA-256 sealed |
| 28 | I18n & UI | Tri-lingual I18n (EN/HI/BN) & WCAG 2.1 AA Contrast Tokens | **Implemented** | `lib/i18n/*`, `styles/tokens.css`, `scripts/test-contrast.mjs` | 3 languages & light/dark tokens verified |
| 29 | Mobile | Flutter Field App (PIN Auth, Barcode Scanner, Expense Capture, Offline Outbox) | **Partial** | `mobile/lib/**/*.dart` | Refresh URL mismatch (`/auth/refresh` vs `/auth/token/refresh`); outbox is in-memory only (Drift DB not wired) |
| 30 | Database | PostgreSQL + PostGIS Prisma Persistence Layer | **Missing (Runtime)** | `prisma/schema.prisma`, `lib/db/prisma.js`, `lib/db/repositories/*.js` | Schema & SQL migration exist, but zero repositories execute Prisma queries |

---

## Phase 4 Coverage Log
Files verified for Phase 4:
- Cross-referenced all 20 `app/**/page.js` routes, all 68 `app/api/**/route.js` handlers, all 21 `components/portal/*.js` modules, `mobile/lib/core/api_client.dart`, `mobile/lib/core/offline_outbox.dart`, `prisma/schema.prisma`, and `lib/db/repositories/*.js`.
