# Sprint 5 Plan: Portal Core, Executive Command Hub & Scanner Module

**Sprint:** 5  
**Branch:** `sprint/5-portal-core-and-scanner`  
**Base Commit:** `ce5134a` (Sprint 4 release)  
**Status:** In Progress  
**Author:** Antigravity Agent  
**Date:** 2026-11-15  

---

## 1. Objectives & Scope

Sprint 5 delivers the production operational core of the M/S Dream Solutions Portal, providing real-time command, inventory tracking, camera/scanner workflows, and deployment manifests per `00_MASTER_PROMPT.md`, `01_SPRINT_PLAN.md`, `02_DESIGN_SYSTEM.md`, and the PRD.

### Key Deliverables & Target Modules:
1. **Portal Layout & Keyboard Navigation (`SPEC-02`):**
   - Collapsible sidebar with active section indicators.
   - Top bar with global `Ctrl+K` command palette, theme toggle, multi-language switcher (EN, BN, HI), and user profile.
   - Functional ribbon hotkeys (`Alt+1` through `Alt+0`, `F2` through `F11`) without hijacking browser essentials.
2. **Executive Command Hub (`SPEC-01`):**
   - Dynamic KPI summary cards (New Bookings, Stock In Fleet, Units Deployed, Revenue in paise, Balance Due, Unseen Alerts, Pending Repairs).
   - Real 24-hour telemetry chart fed from database health logs (zero synthetic formulas).
   - District distribution list aggregated from active deployments.
   - Live alert feed with acknowledge/dismiss actions.
   - Tested empty state when database collections are fresh.
3. **Scanner Module (`Master Prompt §7B`):**
   - `ScannerSheet` accessible modal/drawer.
   - Custom hooks: `useCamera` (stream management, camera flip, torch toggle) and `useBarcodeDetector` (native `BarcodeDetector` with fallbacks for QR, Code128, and EAN).
   - Continuous scanning mode with audible/visual confirmation without UI frame drop.
4. **Inventory & Stock Management (`Module 4`):**
   - Asset table with search, category filtering, and standardized pagination.
   - Stock IN/OUT adjustment ledger with Security Rate Isolation (`stock_manager` sees quantities, rates redacted).
   - Asset label sheet generator with Code128 barcode and verified QR code.
5. **Deployments & Venues (`Modules 3 & 4.x`):**
   - Venue geofence registry.
   - Deployment creation with continuous scan equipment checkout and return reconciliation.
   - CSV export for manifests and stock records.
6. **Laptop Configuration & Fault Tracking (`PRD §4.3 & §4.6`):**
   - Configuration evaluator with PASS/FAIL check.
   - Loss & fault reporting with repair routing.
7. **Automated Verification:**
   - Dedicated test suite `tests/sprint5-portal-core-and-scanner.test.js` validating scanner hooks, command hub aggregates, stock adjustments, and manifest lifecycle.

---

## 2. Target Files & Touch Points

| File Path | Nature | Purpose |
|---|---|---|
| `docs/sprints/SPRINT_5_PLAN.md` | New | Sprint 5 execution blueprint. |
| `components/scanner/ScannerSheet.js` | New | Full-screen and modal barcode/QR scanner sheet (`Master Prompt §7B`). |
| `components/scanner/useCamera.js` | New | Media stream hook with torch, facingMode, and fallback handling. |
| `components/scanner/useBarcodeDetector.js` | New | Dual native & fallback barcode detector for QR and Code128. |
| `components/portal/ExecutiveCommandHub.js` | New | Dynamic command dashboard with real KPIs, telemetry, and alerts (`SPEC-01`). |
| `components/portal/InventoryStockManager.js` | New | Inventory asset table, stock IN/OUT ledger, and label sheet generator. |
| `components/portal/DeploymentsManager.js` | New | Venue registry, geofence manager, and manifest scanning reconciliation. |
| `components/portal/LaptopConfigSheet.js` | New | Laptop/PC hardware configuration evaluator with PASS/FAIL rules. |
| `components/portal/LossFaultDashboard.js` | New | Owner loss & fault monitoring with repair and PO links. |
| `app/portal/page.js` | Modify | Wire modules dynamically to active navigation sections. |
| `tests/sprint5-portal-core-and-scanner.test.js` | New | Unit and integration test suite for Sprint 5. |
| `tests/run-all-tests.js` | Modify | Wire Sprint 5 test suite into master runner. |
| `docs/reports/SPRINT_5_REPORT.md` | New | Verification report with terminal gate logs. |

---

## 3. Risks & Quality Mitigations

1. **Hardware Camera Permissions in Browser/PWA:**
   - *Risk:* Camera access blocked or unavailable in headless test environments or restricted browsers.
   - *Mitigation:* `useCamera` gracefully detects `NotAllowedError` or lack of `navigator.mediaDevices`, surfacing a clean file upload or manual input fallback.
2. **Mock Data Contamination:**
   - *Risk:* Generating fake random charts or hardcoded telemetry formulas.
   - *Mitigation:* Telemetry and KPIs are fetched strictly from `/api/v1/command/*` endpoints backed by Prisma / DB records; clean zero-state displayed when empty.
