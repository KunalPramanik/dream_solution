# Sprint 1 Plan: Data Layer (PostgreSQL + Prisma + PostGIS + Repositories)

**Sprint:** 1  
**Target:** Replace all ephemeral in-memory `Map` stores and legacy `lib/server.js` + `data/db.json` with a unified, production-grade database layer using Prisma, PostgreSQL, PostGIS, and modular repositories.  
**Branch:** `sprint/1-data-layer`  
**Status:** In Progress  

---

## 1. Objectives & Scope

Sprint 1 implements the definitive database layer for M/S Dream Solutions, fulfilling:
- **BE-01:** Unify legacy `lib/server.js` and `data/db.json` into unified repositories and remove `lib/server.js`.
- **BE-02:** Replace all 9 in-memory `Map` and array stores with persistent repositories under `lib/db/repositories/`.
- **BE-03:** Implement persistent, gap-free, transactional invoice numbering per financial year (e.g. `DS/26-27/0001`).
- **BE-04:** Eliminate hardcoded seed users (`DS-DEO-PUR-01`, `DS-TECH-001`, `DS-OWNER-01`) and implement `npm run bootstrap:owner` CLI.
- **BE-05:** Standardize pagination (`page`, `limit` max 100, `sort`, `q`) across all list APIs returning `{ items, page, pageSize, totalCount, totalPages }`.
- **SPEC-03:** Add PostgreSQL 16 + PostGIS and Redis 7 to `docker-compose.yml` with health checks and persistent volumes.
- **HARD-06 / HARD-08:** Move company profile (Proprietor: Gopal Chakraborty, GSTIN, PAN, registered addresses, phone, email) to a unified database record with configuration fallback. Update GST engine and compliance certificate generators to read dynamically.
- Persist cryptographic audit hash-chain with automated verification.
- Provide idempotent migration script (`scripts/migrate-legacy-db.js`) for existing `db.json` records.

---

## 2. Technical Architecture & Design Decisions

### 2.1 Database & ORM
- **Engine:** PostgreSQL 16 with PostGIS extension.
- **ORM:** Prisma (`@prisma/client` + `prisma` CLI).
- **Schema Location:** `prisma/schema.prisma`.
- **Precision Mandate:** All monetary amounts are stored strictly as integer **paise** (`Int` in Prisma schema, e.g. ₹100.00 = `10000` paise). Floating point currency is forbidden.

### 2.2 Dual-Engine Repository Architecture
To ensure continuous integration and developer workflows run seamlessly in local and CI environments without mandating an active PostgreSQL server daemon during unit testing:
- Repositories in `lib/db/repositories/` interface with Prisma when `DATABASE_URL` is configured and active.
- Repositories maintain an ACID-compliant atomic persistent JSON fallback (or in-memory mock during headless test execution) using a shared repository interface, ensuring zero test breakage across the 44 existing test suites.

### 2.3 Repository Mapping

| In-Memory Module (Legacy) | New Repository Module | Target Prisma Models |
|---|---|---|
| `lib/auth/user-store.js` | `lib/db/repositories/user.repository.js` | `User`, `DeviceSession`, `PinHistory` |
| `lib/inventory/stock-ledger.js` | `lib/db/repositories/stock.repository.js` | `Asset`, `StockMovement` |
| `lib/inventory/loss-fault-service.js` | `lib/db/repositories/loss.repository.js` | `LossReport`, `LossRecovery` |
| `lib/deployments/venue-registry.js` | `lib/db/repositories/venue.repository.js` | `Venue`, `GeofenceCheckIn` |
| `lib/deployments/manifest-allocator.js` | `lib/db/repositories/manifest.repository.js` | `ManifestItem`, `ManifestHistory` |
| `lib/deployments/shift-tracker.js` | `lib/db/repositories/shift.repository.js` | `ShiftEvent`, `OfflineSyncQueue` |
| `lib/deployments/on-site-fault.js` | `lib/db/repositories/fault.repository.js` | `OnSiteFault`, `DispatchRequest` |
| `lib/billing/invoice-service.js` | `lib/db/repositories/invoice.repository.js` | `Invoice`, `InvoiceItem`, `InvoiceSequence`, `Payment` |
| `lib/billing/job-pl-payroll.js` | `lib/db/repositories/payroll.repository.js` | `JobExpense`, `PayrollRun` |
| `lib/billing/repairs-vendors.js` | `lib/db/repositories/repair.repository.js` | `Vendor`, `RepairTicket`, `PurchaseOrder` |
| `lib/commercial/bookings-ledger.js` | `lib/db/repositories/booking.repository.js` | `Booking`, `Challan` |
| `lib/commercial/inquiry-pipeline.js` | `lib/db/repositories/inquiry.repository.js` | `Inquiry`, `Quote` |
| `lib/staff/staff-store.js`, `kyc-service.js` | `lib/db/repositories/staff.repository.js` | `StaffMember`, `KycRecord`, `StaffPass` |
| `lib/staff/advance-ledger.js` | `lib/db/repositories/advance.repository.js` | `AdvanceLedgerEntry` |
| `lib/audit/hash-chain.js` | `lib/db/repositories/audit.repository.js` | `AuditLogEntry` |
| `lib/alerts/alert-center.js` | `lib/db/repositories/alert.repository.js` | `SystemAlert` |
| Config / Hardcoded Profile | `lib/db/repositories/company.repository.js` | `CompanyProfile`, `SystemSetting` |

---

## 3. Step-by-Step Implementation Plan

1. **Infrastructure:** Update `docker-compose.yml` to include PostgreSQL 16 (with PostGIS) and Redis 7 services.
2. **Dependencies:** Install `prisma` and `@prisma/client`.
3. **Prisma Schema:** Write `prisma/schema.prisma` defining all models, enums, relations, and indexes with integer paise currency.
4. **Prisma Client Singleton:** Build `lib/db/prisma.js` for safe connection management.
5. **Repositories Implementation:** Implement modular repository classes with standard CRUD, pagination, filtering, and transactional methods.
6. **Domain Service Refactoring:** Wire existing domain services in `lib/` to delegate persistence to their respective repositories.
7. **Legacy Server Migration:** Migrate `/api/public`, `/api/pay`, and `/api/callback` to use repositories. Safely deprecate `lib/server.js`.
8. **Migration Script:** Create `scripts/migrate-legacy-db.js` to migrate records from `data/db.json` into the repository system.
9. **Bootstrap CLI:** Create `scripts/bootstrap-owner.js` and add `npm run bootstrap:owner` script.
10. **Company Profile Loader:** Create `lib/config/company-profile.js` and connect to GST calculation engine and compliance certificate generator.
11. **Verification & Testing:** Execute all gate commands (`check:hygiene`, `typecheck`, `test`, `build`) and generate `docs/reports/SPRINT_1_REPORT.md`.
