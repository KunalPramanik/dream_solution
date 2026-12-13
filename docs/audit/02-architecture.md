# 02 — Architecture & Design

## 1. High-Level Architecture

The system is a Next.js 16 App Router monolith paired with a Flutter field companion app (`mobile/`) and Capacitor hybrid config (`capacitor.config.json`).

```mermaid
flowchart TB
  subgraph Clients
    PUB["Public Browser UI (/, /packages, /booking, /contact)"]
    PORTAL["Operations Portal (/p-8f3k2x9q -> /portal)"]
    FLUTTER["Flutter Field App (mobile/lib/)"]
  end

  subgraph Edge["Edge / Middleware Layer"]
    MW["middleware.js: Blocks /portal,/admin (404); rewrites PORTAL_BASE_PATH -> /portal; sets X-Robots-Tag & X-Frame-Options"]
    HDR["next.config.js: CSP, HSTS, COOP/CORP, Permissions-Policy"]
  end

  subgraph API["Next.js App Router API Layer (app/api/**)"]
    PUB_API["Public & Ops APIs (/api/public, /api/pay, /api/cron, /api/upload, /api/health)"]
    V1_API["Versioned Portal APIs (/api/v1/{auth,billing,command,commercial,deployments,geo,inventory,staff,storage,ui})"]
    AUTH_GUARD["Auth Guards: requireAuth() | manual verifyToken() | legacy session()"]
  end

  subgraph Domain["Domain Services (lib/**)"]
    AUTH["Auth, Gate State Machine, RBAC/RLS (lib/auth/)"]
    BILL["GST Engine, Invoices, Payroll, Repairs (lib/billing/)"]
    OPS["Deployments, Manifest, Stock, Staff, Authority (lib/deployments/, inventory/, staff/, authority/)"]
    GEO["Pan-India 36 States/UTs & WB Hierarchy Search (lib/geo/)"]
    SEC["AES-256-GCM File Encryption, EXIF Strip, Malware Scan (lib/security/, lib/storage.js)"]
    DLQ["Retry & Notification Dead-Letter Queue (lib/queue/notification-dlq.js)"]
  end

  subgraph Data["Persistence & External Services (Disconnected Layers)"]
    PRISMA["PostgreSQL 16 + PostGIS via Prisma (prisma/schema.prisma) — DEFINED, UNUSED BY REPOS"]
    REPOS["JSON Disk + In-Memory Repositories (lib/db/repositories/*.js -> data/*-store.json)"]
    LEGACY["Legacy Monolithic Store (lib/server.js -> data/db.json)"]
    REDIS["Redis 7 RESP2 Client + In-Memory Fallback (lib/cache/redis-store.js)"]
    EXT["External APIs: Razorpay, Meta WhatsApp Cloud, Fast2SMS, Email Webhook"]
  end

  PUB & PORTAL & FLUTTER --> Edge --> API
  V1_API --> AUTH_GUARD --> Domain
  PUB_API --> Domain
  Domain --> REPOS & LEGACY & REDIS & EXT
  PRISMA -. "Schema & Migrations Only" .-> PRISMA
```

---

## 2. Request Lifecycle (Data Flow)

```mermaid
sequenceDiagram
  participant U as Browser / Flutter Client
  participant MW as middleware.js
  participant R as Route Handler (app/api/v1/**/route.js)
  participant G as requireAuth() + RBAC/RLS
  participant S as Domain Service (lib/**)
  participant D as Repository / File Store (data/*.json)

  U->>MW: HTTPS Request (/p-8f3k2x9q or /api/v1/...)
  MW-->>U: 404 if direct /portal, /admin, /login
  MW->>R: Pass API or rewritten /portal request
  R->>G: Extract Bearer JWT or ds_session cookie
  G->>G: Verify HMAC-SHA256 JWT + Redis/Map revocation + GateState.ACTIVE + Role
  G-->>R: { ok: true, user } (or 401/403)
  R->>S: Execute domain logic (e.g. GST calc, geofence check, hash-chain audit)
  S->>D: Read/write Map + JSON disk store (or data/db.json)
  D-->>S: Persisted record
  S-->>R: Result DTO
  R-->>U: JSON Response
```

---

## 3. Database Schema & Migrations (`prisma/schema.prisma` & `prisma/migrations/20261126000000_init/migration.sql`)

Prisma defines **24 models** and **6 enums** (`Role`, `GateState`, `StaffPassType`, `AssetCategory`, `AssetCondition`, `DeploymentStatus`, `DeploymentScenario` — 7 enums total).

```mermaid
erDiagram
  User ||--o{ DeviceSession : "has"
  User ||--o{ PinHistoryEntry : "has"
  StaffMember ||--o| KycRecord : "has"
  StaffMember ||--o{ AdvanceLedgerEntry : "has"
  StaffMember ||--o{ PayrollRun : "receives"
  StaffMember ||--o{ ShiftEvent : "logs"
  Asset ||--o{ StockMovement : "tracks"
  Asset ||--o{ ManifestItem : "allocated_in"
  Asset ||--o{ RepairTicket : "serviced_by"
  Venue ||--o{ ManifestItem : "holds"
  Venue ||--o{ GeofenceCheckIn : "records"
  Venue ||--o{ ShiftEvent : "records"
  Venue ||--o{ OnSiteFault : "reports"
  Invoice ||--o{ InvoiceItem : "contains"
  Invoice ||--o{ Payment : "settled_by"
  Vendor ||--o{ RepairTicket : "handles"
  Vendor ||--o{ PurchaseOrder : "fulfills"
```

**Important Architectural Finding:** While `prisma/schema.prisma` and `lib/db/prisma.js` exist, **none of the `lib/db/repositories/*.js` files import or call `getPrisma()`**. Runtime data is stored in:
1. Repository JSON files (`data/users-store.json`, `data/invoices-store.json`, `data/invoice-sequences.json`) or **pure in-memory Maps** (`lib/db/repositories/venue.repository.js:9-10`).
2. Legacy monolithic `data/db.json` (`lib/server.js:8-9`).

---

## 4. API Inventory (`app/api/**/route.js`)

### A. Public, Payment, Cron & Ops Routes
| Method | Route | Auth | Handler File | Notes |
|---|---|---|---|---|
| `POST` | `/api/callback` | None (Public) | `app/api/callback/route.js` | Public callback/lead intake |
| `GET, POST` | `/api/cron` | `CRON_SECRET` / `x-vercel-cron` (GET); legacy `session()` `owner` (POST) | `app/api/cron/route.js` | Invoice reminders, silent staff alerts, log retention |
| `GET` | `/api/geocode` | Legacy `session()` | `app/api/geocode/route.js` | Geocoding lookup |
| `GET` | `/api/health`, `/api/ready`, `/api/metrics` | None (Public) | `app/api/health/route.js`, `ready/route.js`, `metrics/route.js` | Health, readiness, Prometheus/JSON metrics |
| `POST` | `/api/pay`, `/api/pay/verify` | None (Public) | `app/api/pay/route.js`, `app/api/pay/verify/route.js` | Razorpay order creation (demo fallback if keys missing) & verify |
| `POST` | `/api/pay/webhook` | `x-razorpay-signature` HMAC-SHA256 (`timingSafeEqual`, fail-closed) | `app/api/pay/webhook/route.js` | Updates `db.json` & `invoice.repository` idempotently |
| `GET, POST` | `/api/public`, `/api/public/rates` | None (Public) | `app/api/public/route.js`, `app/api/public/rates/route.js` | Public packages/rates & submissions |
| `POST` | `/api/upload` | Legacy `session()` | `app/api/upload/route.js` | 5MB max, magic-byte check, EXIF strip, AES-256-GCM save; returns broken `/api/docs/view?token=...` URL |

### B. Versioned Auth & Gate Routes (`/api/v1/auth/**`)
| Method | Route | Auth | Handler File |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public (Identifier + PIN/Password + 2-Step Owner OTP) | `app/api/v1/auth/login/route.js` |
| `POST` | `/api/v1/auth/logout` | Manual `verifyToken` | `app/api/v1/auth/logout/route.js` |
| `POST` | `/api/v1/auth/token/refresh` | Refresh token | `app/api/v1/auth/token/refresh/route.js` |
| `GET, DELETE` | `/api/v1/auth/sessions` | Manual `verifyToken` | `app/api/v1/auth/sessions/route.js` |
| `POST` | `/api/v1/auth/otp/request`, `verify` | Public / `verifyToken` | `app/api/v1/auth/otp/{request,verify}/route.js` |
| `POST` | `/api/v1/auth/password/{change,forgot,reset}` | `verifyToken` / Public / legacy `session()` | `app/api/v1/auth/password/*/route.js` |
| `POST` | `/api/v1/auth/reset-pin`, `backup-codes/regenerate` | Manual `verifyToken` | `app/api/v1/auth/{reset-pin,backup-codes/regenerate}/route.js` |
| `GET, POST` | `/api/v1/auth/gate/{status,pin,profile,email-otp/send,email-otp/verify,device-bind}` | Manual `verifyToken` | `app/api/v1/auth/gate/**/route.js` |

### C. Versioned Business & Operational Routes (`/api/v1/**`)
| Domain | Endpoints | Auth Guard | Handler Files |
|---|---|---|---|
| **Admin** | `GET,POST /api/v1/admin/backup`, `GET /api/v1/admin/dashboard` | `requireAuth` (`OWNER` on backup) | `app/api/v1/admin/{backup,dashboard}/route.js` |
| **Authority** | `GET,POST /certificate`, `GET /dashboard`, `GET /streams` | `requireAuth` (`OWNER, TECHNICAL_ADMIN, DEO, BLOCK_OFFICER` on cert) | `app/api/v1/authority/*/route.js` |
| **Billing** | `GET /ageing`, `GET,POST /{invoices,job-pl,payroll,purchase-orders,repairs}` | `requireAuth` (`OWNER, TECHNICAL_ADMIN` + `STOCK_MANAGER` on PO/repairs) | `app/api/v1/billing/*/route.js` |
| **Command** | `/{alerts,alerts/mark-seen,audit/verify,kpis,palette,quad,radar,search,telemetry,weekly-summary}` | `requireAuth` (`OWNER, TECHNICAL_ADMIN` on audit/verify & weekly-summary) | `app/api/v1/command/**/route.js` |
| **Commercial** | `GET,POST,PATCH /inquiries` | `requireAuth` (`OWNER, TECHNICAL_ADMIN, STOCK_MANAGER`) | `app/api/v1/commercial/inquiries/route.js` |
| **Commercial (Weak Auth)** | `GET,POST,PATCH /bookings`, `GET,POST /brands`, `GET,POST /rates` | **NONE on GET**, manual `verifyToken` on POST/PATCH | `app/api/v1/commercial/{bookings,brands,rates}/route.js` |
| **Deployments** | `/{check-in,faults,manifest,shifts,sync,venues}` | `requireAuth` | `app/api/v1/deployments/*/route.js` |
| **Expenses** | `GET,POST /api/v1/expenses` | `requireAuth` | `app/api/v1/expenses/route.js` |
| **Geo** | `GET /hierarchy`, `GET /search`, `GET,POST,PATCH /custom` | Public on GET; manual `verifyToken` on custom POST/PATCH | `app/api/v1/geo/*/route.js` |
| **Inventory** | `GET,POST /assets`, `POST /config-eval` | `requireAuth` | `app/api/v1/inventory/{assets,config-eval}/route.js` |
| **Inventory (Weak Auth)** | `GET /dashboard`, `GET,POST,PATCH /loss-report`, `GET,POST /movement` | **NONE on GET**, manual `verifyToken` on POST/PATCH | `app/api/v1/inventory/{dashboard,loss-report,movement}/route.js` |
| **Staff (Weak Auth)** | `GET,POST /roster`, `GET,POST /kyc`, `GET,POST /ledger`, `POST /extend`, `POST /handover-otp` | **NONE on GET** (`roster`, `kyc`, `ledger`), manual `verifyToken` on POST | `app/api/v1/staff/*/route.js` |
| **Storage & UI** | `GET /storage/file/[fileId]`, `GET /ui/{i18n,perf-profile,tokens}` | Signed token or `requireAuth` on file; Public on UI tokens | `app/api/v1/{storage/file/[fileId],ui/*}/route.js` |

---

## 5. Auth, Gate State Machine & RBAC/RLS
- **Login Flow (`app/api/v1/auth/login/route.js`):** Supports identifier (email/mobile) + PIN/password. Owner accounts trigger a 2-step email OTP challenge (`tempToken` with `step: "OWNER_2STEP_OTP"`). Pass expiration (`validUntil`) is enforced (`403 PASS_EXPIRED`).
- **Session & Tokens (`lib/auth/jwt-session.js`):** Custom HMAC-SHA256 JWT (`ACCESS_TTL_SEC = 900s` / 15m) + 32-byte hex refresh token (`30d`) with rotation & replay detection, stored in `globalThis` Maps + Redis revocation keys (`redisSet`/`redisGet`). Sets `HttpOnly; SameSite=Lax; Path=/` cookie `ds_session`.
- **First-Login Gate (`lib/auth/gate-state-machine.js`):** Enforces `TEMP_PIN -> PIN_CHANGED -> PROFILE_DRAFT -> EMAIL_VERIFIED -> PROFILE_COMPLETE -> ACTIVE`. `requireAuth()` blocks non-`ACTIVE` accounts (`403 GATE_INCOMPLETE`) unless `allowIncompleteGate: true`.
- **RBAC & RLS (`lib/auth/rbac-rls.js`):** 9 lowercase roles (`owner`, `technical_admin`, `stock_manager`, `deo`, `authority`, `block_officer`, `exam_superintendent`, `puja_organizer`, `technician`). `applyJurisdictionFilter()` restricts records by `district`, `block`, `venueId`, or `assignedTechnicianId`.

---

## 6. Third-Party Integrations, Queues & Cron
- **Razorpay:** `app/api/pay/route.js` (order creation), `app/api/pay/verify/route.js`, `app/api/pay/webhook/route.js` (HMAC-SHA256 verified). Falls back to demo mode if `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` are unset.
- **Messaging & DLQ (`lib/auth/otp-service.js`, `lib/queue/notification-dlq.js`):** Meta WhatsApp Cloud API (`graph.facebook.com/v19.0`), Fast2SMS, and `EMAIL_WEBHOOK_URL` wrapped in `dispatchWithRetry(..., maxAttempts=3)` which dead-letters failures to Redis + `data/notification-dlq.json`.
- **Cron (`app/api/cron/route.js`):** Protected by `CRON_SECRET` Bearer/header (`x-vercel-cron`). Sends invoice due reminders, flags silent staff (>5 min), and purges old GPS logs (`LOCATION_RETENTION_DAYS=60`).
- **WebSockets:** NOT FOUND / UNVERIFIED (live feeds/telemetry use HTTP polling, not WebSockets).

---

## Phase 2 Coverage Log
Files read in Phase 2:
- `lib/db/prisma.js`, `lib/db/repositories/base.repository.js`, `lib/db/repositories/user.repository.js`, `lib/db/repositories/invoice.repository.js`, `lib/db/repositories/venue.repository.js`, `lib/auth/jwt-session.js`, `lib/auth/require-auth.js`, `lib/auth/rbac-rls.js`, `lib/auth/user-store.js`, `lib/auth/gate-state-machine.js`, `lib/auth/otp-service.js`, `lib/cache/redis-store.js`, `lib/queue/notification-dlq.js`, `lib/storage.js`, `lib/server.js`, `app/api/cron/route.js`, `app/api/pay/route.js`, `app/api/pay/webhook/route.js`, `app/api/upload/route.js`, `app/api/v1/auth/login/route.js`, `app/api/v1/staff/roster/route.js`, `app/api/v1/inventory/movement/route.js`, `app/api/v1/commercial/bookings/route.js`, `app/api/v1/storage/file/[fileId]/route.js`.
- Plus automated scan of all 68 `app/api/**/route.js` files.
