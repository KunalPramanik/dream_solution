# API Authentication & Authorization Matrix

This document provides a comprehensive audit of all API endpoints across the **M/S Dream Solutions** platform, defining required HTTP methods, access tiers, and role-based permissions.

---

## 1. Summary of Authentication Tiers

| Tier | Description | Header / Token Required |
|---|---|---|
| **PUBLIC** | Open to public visitors and marketing website visitors | None |
| **GATE** | Restricted to onboarded users undergoing initial gate completion | Bearer JWT (Allows `TEMP_PIN` or `PROFILE_DRAFT` states) |
| **AUTHENTICATED** | Any active authenticated account in `ACTIVE` state | `Authorization: Bearer <valid_jwt>` |
| **ROLE_RESTRICTED** | Scoped to specific roles (`Roles.OWNER`, `Roles.DEO`, etc.) | `Authorization: Bearer <valid_jwt>` with role claim |
| **CRON_PROTECTED** | Automated background execution | `x-cron-key` header or `?key=` query param matching `CRON_SECRET` |

---

## 2. Comprehensive Endpoint Matrix

| Endpoint Path | Methods | Classification | Required Roles / Security Mechanism | Audit / Status |
|---|---|---|---|---|
| `/api/public` | POST | PUBLIC | None (Rate limited, input sanitized) | Cleaned: PII redaction via logger |
| `/api/public/rates` | GET | PUBLIC | None (Published pricing for web) | Public cached pricing |
| `/api/callback` | POST | PUBLIC | None (Customer callback form) | Cleaned: PII redaction via logger |
| `/api/pay` | POST | PUBLIC | None (Razorpay order generation for clients) | Validated order amounts |
| `/api/pay/verify` | POST | PUBLIC | Razorpay signature verification | Validated via HMAC |
| `/api/pay/webhook` | POST | PUBLIC | Razorpay Webhook Secret validation | Fails closed if secret missing |
| `/api/geocode` | GET | PUBLIC | None (Address to Lat/Lng lookup) | Geocoding service |
| `/api/cron` | GET | CRON_PROTECTED | `CRON_SECRET` match required | Protected |
| `/api/upload` | POST | AUTHENTICATED | Authenticated staff/owner (Magic byte validation) | Protected |
| `/api/v1/auth/login` | POST | PUBLIC | None (Returns session JWT upon valid PIN/OTP) | Rate limited |
| `/api/v1/auth/reset-pin` | POST | GATE | Authenticated session token | Gate flow |
| `/api/v1/auth/gate/status` | GET | GATE | Valid JWT (Allows non-ACTIVE gate state) | Gate flow |
| `/api/v1/auth/gate/pin` | POST | GATE | Valid JWT (Forces PIN change on first login) | Gate flow |
| `/api/v1/auth/gate/profile` | POST | GATE | Valid JWT (Drafts user profile) | Gate flow |
| `/api/v1/auth/gate/email-otp/send` | POST | GATE | Valid JWT (Sends email verification OTP) | Gate flow |
| `/api/v1/auth/gate/email-otp/verify` | POST | GATE | Valid JWT (Verifies email OTP) | Gate flow |
| `/api/v1/auth/gate/device-bind` | POST | GATE | Valid JWT (Binds device footprint) | Gate flow |
| `/api/v1/admin/backup` | GET | ROLE_RESTRICTED | `Roles.OWNER` (Audit log recorded) | **Secured in Sprint 0 (SEC-01)** |
| `/api/v1/admin/backup` | POST | ROLE_RESTRICTED | `Roles.OWNER` (Backup, Verify, Restore) | **Secured in Sprint 0 (SEC-01)** |
| `/api/v1/admin/dashboard` | GET | ROLE_RESTRICTED | `Roles.OWNER` | Protected |
| `/api/v1/inventory/assets` | GET | AUTHENTICATED | Any ACTIVE authenticated user | **Secured in Sprint 0 (SEC-04)** |
| `/api/v1/inventory/assets` | POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER` | **Secured in Sprint 0 (SEC-04)** |
| `/api/v1/inventory/dashboard` | GET | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER` | Protected |
| `/api/v1/inventory/movement` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER` | Protected |
| `/api/v1/inventory/loss-report` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER` | Protected |
| `/api/v1/inventory/config-eval` | POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER` | Protected |
| `/api/v1/deployments/venues` | GET | AUTHENTICATED | Any ACTIVE authenticated user | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/venues` | POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `DEO` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/manifest` | GET | AUTHENTICATED | Any ACTIVE authenticated user | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/manifest` | POST | ROLE_RESTRICTED | Allocate: `OWNER`/`TECH_ADMIN`/`STOCK_MGR`; Install: `TECHNICIAN` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/manifest` | PATCH | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER`, `TECHNICIAN` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/shifts` | GET | AUTHENTICATED | Any ACTIVE authenticated user | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/shifts` | POST | AUTHENTICATED | Field Technician (Identified via JWT token) | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/check-in` | GET, POST | AUTHENTICATED | Field Technician (Geofenced GPS verification) | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/sync` | POST | AUTHENTICATED | Mobile App Sync (Staff ID extracted from JWT) | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/deployments/faults` | GET, POST | AUTHENTICATED | Field Technician / Stock Manager | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/authority/dashboard` | GET | AUTHENTICATED | Authority User / Scoped to Jurisdiction | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/authority/streams` | GET | AUTHENTICATED | Authority User / Scoped CCTV Streams | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/authority/certificate` | GET | AUTHENTICATED | Public (by certId) or Authority List | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/authority/certificate` | POST | ROLE_RESTRICTED | Verify: Public; Issue: `OWNER`, `TECHNICAL_ADMIN`, `DEO` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/billing/invoices` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/billing/ageing` | GET | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | **Secured in Sprint 0** |
| `/api/v1/billing/payroll` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/billing/purchase-orders` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/billing/repairs` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN`, `STOCK_MANAGER`, `TECHNICIAN` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/billing/job-pl` | GET | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/billing/job-pl` | POST | ROLE_RESTRICTED | Field Expense logging by authorized roles | **Secured in Sprint 0 (SEC-02)** |
| `/api/v1/commercial/rates` | GET | AUTHENTICATED | Internal rate matrix query | Protected |
| `/api/v1/commercial/rates` | POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | Protected |
| `/api/v1/commercial/brands` | GET | AUTHENTICATED | Approved equipment brand list | Protected |
| `/api/v1/commercial/brands` | POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | Protected |
| `/api/v1/commercial/bookings` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | Protected |
| `/api/v1/commercial/inquiries` | GET, POST, PATCH | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | Protected |
| `/api/v1/staff/roster` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | Protected |
| `/api/v1/staff/ledger` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | Protected |
| `/api/v1/staff/kyc` | GET, POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | Protected |
| `/api/v1/staff/extend` | POST | ROLE_RESTRICTED | `OWNER`, `TECHNICAL_ADMIN` | Protected |
| `/api/v1/staff/handover-otp` | POST | ROLE_RESTRICTED | `OWNER`, `STOCK_MANAGER` | Protected |
| `/api/v1/command/kpis` | GET | AUTHENTICATED | Command dashboard KPI metrics | Protected |
| `/api/v1/command/telemetry` | GET | AUTHENTICATED | Real-time telemetry feed | Protected |
| `/api/v1/command/quad` | GET | AUTHENTICATED | Surveillance matrix quad feeds | Protected |
| `/api/v1/command/radar` | GET, POST | AUTHENTICATED | Emergency SOS radar feed | Protected |
| `/api/v1/command/alerts` | GET, POST | AUTHENTICATED | System alerts & broadcast | Protected |
| `/api/v1/command/alerts/mark-seen`| POST | AUTHENTICATED | Dismiss alerts | Protected |
| `/api/v1/command/audit/verify` | POST | ROLE_RESTRICTED | `OWNER` only | Protected |
| `/api/v1/command/weekly-summary` | GET | ROLE_RESTRICTED | `OWNER` only | Protected |
| `/api/v1/command/search` | GET | AUTHENTICATED | Quick-jump search bar | Protected |
| `/api/v1/command/palette` | GET | AUTHENTICATED | Command palette items | Protected |
| `/api/v1/geo/hierarchy` | GET | PUBLIC / AUTH | Pan-India geographic hierarchy | Reference |
| `/api/v1/geo/search` | GET | PUBLIC / AUTH | Geoname search | Reference |
| `/api/v1/geo/custom` | GET, POST | AUTHENTICATED | Custom venue registration | Protected |
| `/api/v1/ui/tokens` | GET | PUBLIC | CSS theme tokens | Public Asset |
| `/api/v1/ui/i18n` | GET | PUBLIC | Localization string catalogs | Public Asset |
| `/api/v1/ui/perf-profile` | GET, POST | AUTHENTICATED | Performance and rendering diagnostics | Telemetry |
