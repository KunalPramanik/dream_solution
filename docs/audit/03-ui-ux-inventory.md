# 03 — UI/UX Inventory

## 1. Public & Portal Routes (`app/**/page.js`)

| Route | Component / Type | Purpose | Key Components Used | API Calls Made | State Management |
|---|---|---|---|---|---|
| `/` | `app/page.js` (SSR) | Public landing page, 3D hero, services, surveillance showcase | `HomeInteractiveSections`, `HeroCameraScene`, `Counter` | None directly | Client local state |
| `/about`, `/clients`, `/overview`, `/projects`, `/services`, `/why-us` | `app/*/page.js` (SSR) | Company profile, clients, project gallery, service catalog | `SiteHeader`, `SiteFooter`, `UI` primitives | None | Static/props |
| `/packages` | `app/packages/page.js` (SSR) | Interactive CCTV/IT package configurator & cost estimator | `PackageEstimatorSplitView`, `PackageEquipmentSelector`, `PackagePriceSummary`, `PopularPackagesShowcase` | None (uses `lib/packages/usePackageEstimate.js`) | React hooks |
| `/booking` | `app/booking/page.js` (SSR) | Public rental booking & Razorpay advance checkout | `BookingForm`, `CascadingGeoDropdown` | `POST /api/public`, `POST /api/pay` | React local state |
| `/contact` | `app/contact/page.js` (SSR) | Contact page & commercial inquiry submission | `ContactPageContent` | `POST /api/v1/commercial/inquiries` *(Note: `/inquiries` requires `requireAuth` — public contact form fails with 401!)* | React local state |
| `/requests` | `app/requests/page.js` (SSR) | Public repair/service request intake | `RequestForms` | `POST /api/public` | React local state |
| `/live-feeds` | `app/live-feeds/page.js` (SSR) | Public live surveillance demo matrix | `LiveSurveillanceMatrix` | None (static `/feeds/*.jpg` demo images) | Local state |
| `/privacy`, `/terms`, `/fire-safety-policy`, `/rental-policy`, `/service-policy` | `app/*/page.js` (SSR) | Legal & compliance policies | Standard layout | None | Static |
| `/verify/id`, `/verify/id/[empId]` | `app/verify/id/page.js` (Client), `[empId]/page.js` (SSR) | Public QR staff ID card verification | `lib/qrcode.js`, `lib/server.js` (`readDB`) | None (SSR reads `db.json`; Note: `params` not awaited in `[empId]/page.js:16`) | URL param / local |
| `/portal` (rewritten from `/p-8f3k2x9q`) | `app/portal/page.js` (Client) | Hidden Operations Portal SPA shell (16 modules + login + gate) | `PortalLayout`, `PortalSidebar`, `PortalTopBar`, `PortalNavRibbon`, `CommandPalette`, 16 portal modules | Auth (`/api/v1/auth/*`) + module fetches | `useState` + `sessionStorage("ds_portal_user")` |

---

## 2. Operations Portal Modules (`components/portal/*.js`)

| Module ID | Component | Data Source / API Wiring | Status |
|---|---|---|---|
| `hub` | `ExecutiveCommandHub.js` | `fetch(/api/v1/command/{kpis,telemetry,alerts,alerts/mark-seen})` + `ScannerSheet` | **API-wired** |
| `deployments` | `DeploymentsManager.js` | `fetch(/api/v1/deployments/{venues,manifest})` + `CascadingGeoDropdown` | **API-wired** |
| `stock` | `InventoryStockManager.js` | `fetch(/api/v1/inventory/{assets,movement})` | **API-wired** |
| `config` | `LaptopConfigSheet.js` | `fetch(/api/v1/inventory/config-eval)` | **API-wired** |
| `loss` | `LossFaultDashboard.js` | `fetch(/api/v1/inventory/loss-report)` | **API-wired** |
| `roster` | `StaffRosterManager.js` | `fetch(/api/v1/staff/{roster,kyc,extend})` | **API-wired** |
| `gate` | `FirstLoginGate.js` | Delegates/renders 6-step gate UI; `GateStepper.js` calls `/api/v1/auth/gate/*` | **Partial / Split** |
| `attendance` | `AttendanceShiftTracker.js` | **Direct `lib/` import, NO `fetch()`** | **Disconnected from Server API** |
| `expenses` | `ExpenseManagementHub.js` | **Direct `lib/` import (`lib/expenses/expense-service.js`), NO `fetch()`** | **Disconnected from Server API** |
| `inquiries` | `InquiryPipelineManager.js` | **Direct `lib/` import (`lib/commercial/inquiry-pipeline.js`), NO `fetch()`** | **Disconnected from Server API** |
| `bookings` | `CustomerBookingsManager.js` | **Direct `lib/` import (`lib/commercial/bookings-ledger.js`), NO `fetch()`** | **Disconnected from Server API** |
| `rates` | `RateMatrixManager.js` | **Direct `lib/` import, NO `fetch()`** | **Disconnected from Server API** |
| `billing` | `BillingGstManager.js` | **Direct `lib/` import (`lib/billing/invoice-service.js`), NO `fetch()`** | **Disconnected from Server API** |
| `audit` | `AuditAlertCenter.js` | **Direct `lib/` import, NO `fetch()`** | **Disconnected from Server API** |
| `authority` | `AuthorityDashboard.js` | **Direct `lib/` import (`lib/authority/authority-service.js`), NO `fetch()`** | **Disconnected from Server API** |
| `feeds` | `LiveStreamQuadViewer.js` | **Direct `lib/` import (`getScopedCCTVStreams`), NO `fetch()`** | **Simulated / Disconnected** |

---

## 3. Navigation Structure & Role-Based Visibility
- **Public Navigation (`components/SiteHeader.js:10-27`):** Top bar with 6 primary links (`/`, `/services`, `/packages`, `/projects`, `/about`, `/contact`), "More" dropdown (`/live-feeds`, `/booking`, `/requests`, `/clients`, `/why-us`, `/overview`, `/verify/id`), language switcher (`EN`/`HI`/`BN`), theme toggle, and Callback modal trigger. Hidden when `pathname?.startsWith("/portal")`.
- **Portal Navigation (`components/portal/PortalSidebar.js`, `PortalNavRibbon.js`, `CommandPalette.js`):**
  - Persistent `#060F15` Midnight Glass collapsible sidebar (`248px` / `64px`) + `QUICK JUMP` ribbon + `Ctrl+K` Command Palette + `F2`–`F12` keyboard shortcuts.
  - **Gap:** `PORTAL_NAV_ITEMS` in `PortalSidebar.js` does not filter items by `user.role` — role-based visibility in the sidebar is not enforced on the client, and `config`/`loss`/`gate` are accessed from the Hub's 4×4 `Module directory` rather than the sidebar list.

---

## 4. Design System (`styles/tokens.css`, `components/ui/`)
- **Themes:** Dual theme via `data-theme="light"` (**Pearl Workspace**: `#EDF2F1` bg, `#FFFFFF` surface, `#162D32` text, `#137B70` primary) and `data-theme="dark"` (**Midnight Glass**: `#060F15` bg, `#10242E` surface, `#EEF8F9` text, `#64EAD3` Cyan Signal primary). Audited for WCAG 2.1 AA contrast (`scripts/test-contrast.mjs`).
- **Typography & Spacing:** `--font-sans` (Inter + Noto Sans Bengali/Devanagari), `--font-mono` (JetBrains Mono); spacing scale `--space-1` (`2px`) to `--space-11` (`64px`); radii `4px`–`9999px`; z-index layers `0`–`60`.
- **Reusable UI Primitives (`components/ui/`):** `Button`, `Card`, `Input`, `Select`, `Field`, `Modal`, `Table`, `Pagination`, `Badge`, `Toast`, `CommandPalette`, `AnalyticsCards` (`KpiCard`), `FeedbackStates` (`EmptyState`), `FileDrop`, `NavigationControls` (`Breadcrumb`), `SpecialInputs`.

---

## 5. Responsiveness, States, Accessibility & UX Gaps
1. **React Rules of Hooks Violation (`components/SiteHeader.js:39-43`):** Early `return null` on `/portal` runs *before* three `useEffect` hooks — navigating between `/` and `/portal` triggers a React hook-order error.
2. **Broken Public Contact Submission (`components/contact/ContactPageContent.js`):** Posts to `/api/v1/commercial/inquiries`, which requires `requireAuth` (`OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER`), causing unauthenticated public visitors to receive `401 AUTH_REQUIRED`.
3. **Client-Side Direct Server-Module Imports:** 9 portal modules (`AuthorityDashboard`, `BillingGstManager`, `CustomerBookingsManager`, `InquiryPipelineManager`, `ExpenseManagementHub`, `AttendanceShiftTracker`, `AuditAlertCenter`, `RateMatrixManager`, `LiveStreamQuadViewer`) import `lib/` services directly in `"use client"` components instead of calling `/api/v1/*` endpoints, so browser state never syncs with server persistence and hardcodes `actorId: "DS-OWNER-01"`.
4. **Non-Existent Redirect Targets (`app/api/v1/auth/login/route.js:95`):** Redirects to `/portal/dashboard` and `/portal/gate`, neither of which exists as Next.js App Router pages (only `app/portal/page.js` exists).
5. **Inconsistent Theme Adoption:** Newer portal modules (`ExecutiveCommandHub`, `DeploymentsManager`, `PortalSidebar`) use `styles/tokens.css` variables, while older modules (`BillingGstManager`, `AuthorityDashboard`, `ExpenseManagementHub`, `InquiryPipelineManager`, `LiveStreamQuadViewer`) still use hardcoded Tailwind `bg-slate-900` / `border-slate-800` classes.

---

## Phase 3 Coverage Log
Files read in Phase 3:
- `styles/tokens.css`, `app/layout.js`, `app/portal/page.js`, `app/verify/id/[empId]/page.js`, `components/SiteHeader.js`, `components/portal/PortalLayout.js`, `components/portal/AuthorityDashboard.js`, `components/portal/BillingGstManager.js`, `components/portal/LiveStreamQuadViewer.js`, `components/portal/ExpenseManagementHub.js`, `components/portal/InquiryPipelineManager.js`, `components/portal/CustomerBookingsManager.js`.
- Plus automated scan of all 20 `app/**/page.js` files and 21 `components/portal/*.js` files.
