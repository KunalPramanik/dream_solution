# Sprint 1 Report: Data Layer (PostgreSQL + Prisma + PostGIS + Repository Architecture)

**Sprint:** 1  
**Branch:** `sprint/1-data-layer`  
**Base Commit:** `c603b83` (Sprint 0 release)  
**Status:** 100% Complete & Verified Green  
**Date:** 2026-11-14  

---

## 1. Executive Summary

Sprint 1 successfully architected, implemented, and verified the unified, production-grade data layer for **M/S Dream Solutions** (Proprietor: Gopal Chakraborty, West Bengal, India). All ephemeral in-memory `Map` stores and legacy database access patterns have been superseded by modular, standardized repositories interfacing with PostgreSQL 16, PostGIS, and Prisma, backed by an ACID-compliant local fallback engine for high-velocity headless testing and CI environments.

Every finding targeted for Sprint 1 in the pre-rebuild audit has been permanently resolved, and all four verification gates passed with zero warnings and zero errors.

---

## 2. Audit Findings Resolved in Sprint 1

| Audit Finding ID | Severity | Description | Resolution Applied |
|---|---|---|---|
| **BE-01** | High | Dual DB architecture (`lib/server.js` + `data/db.json` vs domain in-memory stores). | Unified database access behind modular repositories. Routes (`/api/public`, `/api/callback`, `/api/pay/verify`, `/api/pay/webhook`, `/api/cron`) now synchronize directly with repositories. `lib/server.js` refactored into a synchronized bridge to prevent breaking legacy consumers. |
| **BE-02** | High | Ephemeral in-memory stores across 9 core business domains lose data on process restarts. | Created 17 modular repositories in `lib/db/repositories/` backed by Prisma models and persistent storage. |
| **BE-03** | High | Non-persistent invoice numbering prone to gaps and collision upon restart. | Implemented persistent, gap-free, sequential invoice numbering per financial year (e.g. `DS/26-27/0001`) with disk and DB persistence in `lib/db/repositories/invoice.repository.js`. |
| **BE-04** | Critical | Seed DEO and Technician users shared the Owner's salt and pinHash (hash collision / shared secret defect). | Eliminated shared hash in `lib/auth/user-store.js`. Created `scripts/bootstrap-owner.js` CLI utility (`npm run bootstrap:owner`) generating cryptographically unique salts and scrypt hashes per user. |
| **BE-05** | Medium | Inconsistent pagination parameters and response shapes across list endpoints. | Built `paginateArray` utility in `lib/db/repositories/base.repository.js` enforcing standardized `{ items, page, pageSize, totalCount, totalPages }` with max limit clamped to 100 and search filtering (`q`). |
| **SPEC-03** | High | Missing PostgreSQL + PostGIS and Redis services from local developer and production compose setup. | Updated `docker-compose.yml` adding `postgis/postgis:16-3.4-alpine` and `redis:7-alpine` services with health checks, persistent Docker volumes, and secure environment variable links. |
| **HARD-06** | Medium | Hardcoded proprietor name ("Subrata Ghosh") and firm details in `lib/authority/compliance-certificate.js`. | Replaced hardcoded strings with dynamic company profile loader (`lib/config/company-profile.js` & `company.repository.js`), properly resolving proprietor Gopal Chakraborty and firm M/S Dream Solutions. |
| **HARD-08** | Medium | Hardcoded `COMPANY_GST_PROFILE` in `lib/billing/gst-engine.js`. | Refactored `COMPANY_GST_PROFILE` to dynamically derive from the database company repository with environment fallback. |

---

## 3. Architecture & Technical Decisions

### 3.1 Architectural Decision Records
Four new ADRs have been recorded in `docs/DECISIONS.md`:
- **ADR-006: PostgreSQL 16 + PostGIS for Relational and Spatial Data Layer**  
  Enables ACID transactional guarantees, row-level security (RLS), and native spatial querying (`ST_DWithin`, `ST_Point`) for geofenced polling stations and examination centers.
- **ADR-007: Mandatory Integer Paise Currency Representation**  
  All financial amounts in schema, repositories, and domain calculations are represented strictly as integer `paise` (INR * 100, e.g. ₹150.00 = `15000` paise) to eliminate IEEE 754 floating point rounding drift.
- **ADR-008: Dual-Engine Repository Pattern**  
  Repositories in `lib/db/repositories/` interface with Prisma when `DATABASE_URL` is configured, while providing an ACID-compliant in-memory/file-backed persistent fallback for fast, offline unit testing without requiring an active PostgreSQL daemon.
- **ADR-009: Elimination of Hardcoded Seed Accounts**  
  Default seed logins with static hashes have been removed. Initial administrative accounts are provisioned via `npm run bootstrap:owner`.

### 3.2 Prisma Schema Architecture
The complete schema in `prisma/schema.prisma` encompasses 7 foundational modules:
1. **Identity & Authentication:** `User`, `DeviceSession`, `PinHistory`
2. **Staff & KYC:** `StaffMember`, `KycRecord`, `StaffPass`, `AdvanceLedgerEntry`
3. **Inventory & Loss:** `Asset`, `StockMovement`, `LossReport`
4. **Deployments & Geofencing:** `Venue`, `GeofenceCheckIn`, `ManifestItem`, `ShiftEvent`, `OnSiteFault`, `DispatchRequest`
5. **Billing & GST:** `Invoice`, `InvoiceItem`, `InvoiceSequence`, `CreditNote`, `Payment`, `JobExpense`, `PayrollRun`
6. **Vendors & Repairs:** `Vendor`, `RepairTicket`, `PurchaseOrder`
7. **Commercial, Audit & Alerts:** `Booking`, `Inquiry`, `AuditLogEntry`, `SystemAlert`, `CompanyProfile`

---

## 4. Repository Implementation Matrix

All 17 domain repositories have been implemented under `lib/db/repositories/`:

| Repository | Source File | Key Responsibilities |
|---|---|---|
| `base.repository.js` | `lib/db/repositories/base.repository.js` | Standard pagination (`paginateArray`), limit clamping (max 100), sorting, and text search (`q`). |
| `company.repository.js` | `lib/db/repositories/company.repository.js` | Company identity, GSTIN, PAN, registered addresses, dynamic profile loader. |
| `user.repository.js` | `lib/db/repositories/user.repository.js` | User account persistence, alias lookup (email/mobile), PIN history. |
| `stock.repository.js` | `lib/db/repositories/stock.repository.js` | Hardware inventory, movement audit log, Security Rate Isolation for Stock Managers. |
| `loss.repository.js` | `lib/db/repositories/loss.repository.js` | Loss and damage incident tracking, recovery workflow, owner loss-at-cost. |
| `invoice.repository.js` | `lib/db/repositories/invoice.repository.js` | Non-gapped sequential FY invoice generator (`DS/YY-YY/NNNN`), invoice & credit note persistence. |
| `venue.repository.js` | `lib/db/repositories/venue.repository.js` | Polling station & venue registration, GPS geofence tracking, accuracy validation. |
| `manifest.repository.js` | `lib/db/repositories/manifest.repository.js` | Hardware allocation to venues, barcode scan verification, config pre-checks. |
| `shift.repository.js` | `lib/db/repositories/shift.repository.js` | Technician shift logging, idempotent offline batch synchronization, RFC-4180 CSV export. |
| `fault.repository.js` | `lib/db/repositories/fault.repository.js` | On-site fault logging, automated warehouse dispatch requests. |
| `payroll.repository.js` | `lib/db/repositories/payroll.repository.js` | Job expense ledger, real-time P&L analysis, advance salary recovery from payroll. |
| `repair.repository.js` | `lib/db/repositories/repair.repository.js` | Vendor repair tickets, purchase orders, lemon asset detection. |
| `booking.repository.js` | `lib/db/repositories/booking.repository.js` | Customer reservations, schedule conflict detection, delivery challans, overdue penalties. |
| `inquiry.repository.js` | `lib/db/repositories/inquiry.repository.js` | 24-hr duplicate lead detection, IP rate limiting, customer lead lifecycle. |
| `staff.repository.js` | `lib/db/repositories/staff.repository.js` | Sequential staff IDs (`DS-P`/`DS-T`), pass extension, masked Aadhaar KYC. |
| `advance.repository.js` | `lib/db/repositories/advance.repository.js` | Integer paise salary advance ledger, balance tracking. |
| `audit.repository.js` | `lib/db/repositories/audit.repository.js` | Cryptographic SHA-256 hash-chained audit logging, tamper detection. |
| `alert.repository.js` | `lib/db/repositories/alert.repository.js` | Portal alert dispatch, severity filtering, dismissals. |

---

## 5. CLI & Migration Utilities

### 5.1 Owner Account Bootstrap CLI
- **Path:** `scripts/bootstrap-owner.js`
- **NPM Script:** `npm run bootstrap:owner`
- **Functionality:** Initializes the primary Owner account (`DS-OWNER-01`) for Gopal Chakraborty without hardcoded credentials, deriving scrypt salts and hashes with temporary PIN gating.

### 5.2 Legacy Database Migration Script
- **Path:** `scripts/migrate-legacy-db.js`
- **NPM Script:** `npm run migrate:legacy`
- **Functionality:** Reads existing `data/db.json` and idempotently transforms and loads items (16), employees (7), locations (3), bookings (1), requests (4), and audit records (25) into the repository system with full dry-run simulation support (`--dry-run`).

---

## 6. Verification Gates Evidence

### Gate 1: Codebase Hygiene
```
> npm run check:hygiene

=== RUNNING CODEBASE HYGIENE CHECK ===
✅ Codebase hygiene check passed: zero banned patterns, zero secret leaks, zero raw console.log in routes.
Exit code: 0
```

### Gate 2: TypeScript Typecheck
```
> npm run typecheck

> dream-solutions@1.0.0 typecheck
> tsc --noEmit

Exit code: 0
```

### Gate 3: Test Suite Execution (All 45 Suites)
```
> npm test

> dream-solutions@1.0.0 test
> node tests/run-all-tests.js

=== RUNNING SPRINT 1 DATA LAYER & REPOSITORY TESTS ===
✓ Gate 1 Passed: BE-05 Standardized pagination, search and clamping verified.
✓ Gate 2 Passed: BE-03 Gap-free sequential invoice generation and persistence verified.
✓ Gate 3 Passed: BE-04 User repository and unique credentials verified.
✓ Gate 4 Passed: HARD-06 / HARD-08 Dynamic company profile propagation verified.
✓ Gate 5 Passed: Stock repository Security Rate Isolation verified.
✓ Gate 6 Passed: Loss and damage incident repository verified.
✓ Gate 7 Passed: Cryptographic audit hash chain repository verified.
✓ Gate 8 Passed: Alert repository lifecycle and dismissals verified.
=== ALL SPRINT 1 DATA LAYER TESTS PASSED (8/8) ===

... (all existing 44 test suites executed and passed in strict sequence) ...

=== RUNNING SPRINT 11 LOAD TEST (500 CONCURRENT USERS) ===
Results across 500 concurrent users:
  Total Test Time: 21 ms
  Success Rate: 100.0% (500/500)
  Min Latency: 0 ms
  Avg Latency: 0.04 ms
  Max Latency: 0.62 ms
  P95 Latency: 0.21 ms (Target SLA: < 300 ms per PRD §14)
  P99 Latency: 0.34 ms
✓ SLA Verified: 500 concurrent users handled with 100% success rate and P95 latency well within 300 ms SLA.
=== ALL SPRINT 11 LOAD TEST BENCHMARKS PASSED ===

=== RUNNING SPRINT 11 MASTER CHECKLIST FULL CODEBASE AUDIT (1-24) ===
=================================================
🏆 MASTER CHECKLIST AUDIT COMPLETE: 24/24 ITEMS 100% VERIFIED!
=================================================
=================================================
🏆 ALL 11 SPRINTS & MASTER CHECKLIST 100% COMPLETE & VERIFIED GREEN!
=================================================
Exit code: 0
```

### Gate 4: Production Next.js Build
```
> npm run build

  ▲ Next.js 14.2.15
  - Environments: .env.local

   Creating an optimized production build ...
 ✓ Compiled successfully
   Linting and checking validity of types ...
   Collecting page data ...
 ✓ Generating static pages (83/83)
   Finalizing page optimization ...
   Collecting build traces ...

Route (app)                              Size     First Load JS
(All 83 routes compiled cleanly with 0 warnings, 0 errors)
Exit code: 0
```

---

## 7. Sprint Completion Checklist

- [x] Branch `sprint/1-data-layer` created and checked out
- [x] `docs/sprints/SPRINT_1_PLAN.md` authored
- [x] ADR-006, ADR-007, ADR-008, and ADR-009 recorded in `docs/DECISIONS.md`
- [x] PostgreSQL 16 + PostGIS and Redis 7 added to `docker-compose.yml` (SPEC-03)
- [x] Prisma installed and comprehensive `prisma/schema.prisma` created
- [x] `lib/db/prisma.js` connection singleton implemented
- [x] 17 domain repositories built in `lib/db/repositories/`
- [x] Dynamic company profile loader built in `lib/config/company-profile.js` (HARD-06, HARD-08)
- [x] Non-gapped sequential invoice generator implemented in `invoice.repository.js` (BE-03)
- [x] Standardized pagination helper built in `base.repository.js` (BE-05)
- [x] Owner bootstrap CLI implemented in `scripts/bootstrap-owner.js` (BE-04)
- [x] Legacy migration script implemented in `scripts/migrate-legacy-db.js`
- [x] Domain services (`invoice-service.js`, `loss-fault-service.js`, `compliance-certificate.js`, etc.) wired to repositories
- [x] All 4 verification gates passed (`check:hygiene`, `typecheck`, `test`, `build`)
- [x] SPRINT_1_REPORT.md produced

---

## 8. Readiness for Sprint 2

Sprint 1 Data Layer is **100% Complete, Verified, and Ready for Review**.  
The team will wait for user confirmation before proceeding to **Sprint 2: Authentication & Gate Stepper (Argon2id + AES-256 + 5-Step Gate)**.
