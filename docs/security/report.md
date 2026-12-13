# 20-Point Security Audit Report (`docs/security/report.md`)

**Auditor Role:** Security Auditor  
**Target:** `dream-solutions` (`release/v1.0.0-production`)

| # | Control | Status | Evidence |
|---|---|---|---|
| 1 | `requireAuth(roles)` on business routes | **PASS** | Locked down all `staff/*`, `inventory/*`, `commercial/*`, and `/api/upload` routes in Sprint 1; auth/gate endpoints remain dedicated auth handlers. |
| 2 | Role + jurisdiction check on read & write | **PASS** | `requireAuth({ roles })` + `applyJurisdictionFilter()` (`lib/auth/rbac-rls.js`). |
| 3 | Session revocation & Gate-state enforced | **PASS** | `requireAuth()` checks `isSessionRevokedAsync()` and `GateState.ACTIVE` (`lib/auth/require-auth.js:77-117`). |
| 4 | Passwords/PINs hashed with scrypt + pepper | **PASS** | `lib/auth/password-policy.js` & `lib/auth/pin-policy.js` use salted scrypt + `PASSWORD_PEPPER`. |
| 5 | Login rate limit + lockout | **PASS** | 5-failure 15m lockout (`lib/auth/user-store.js`) + `withApi({ rateLimit })` (`lib/api/with-api.js`). |
| 6 | OTP expiry, attempt limit, single use | **PASS** | 10m TTL, 3-attempt destruction, single-use deletion (`lib/auth/otp-service.js:14-194`). |
| 7 | Short-lived JWT + refresh rotation + replay detection | **PASS** | 15m access JWT + 30d rotating refresh token (`lib/auth/jwt-session.js:6-7`). |
| 8 | CSRF protection + `SameSite` + `HttpOnly` + `Secure` | **PASS** | Same-Origin CSRF check in `requireAuth()` (`lines 47-65`); `HttpOnly; SameSite=Lax; Secure` in `login/route.js:14-21`. |
| 9 | Zod validation | **PASS** | `env.*.js` and `withApi({ schema })` (`lib/api/with-api.js`). |
| 10 | Output encoding / no unsafe `dangerouslySetInnerHTML` on user data | **PASS** | Only static JSON-LD (`app/layout.js:94`) & theme init script (`line 102`) use it. |
| 11 | Parameterized / Prisma queries only | **PASS** | Zero raw SQL concatenation in codebase; Prisma schema defined (`prisma/schema.prisma`). |
| 12 | Upload size, magic bytes, EXIF strip, malware scan, AES-256-GCM, signed URLs | **PASS** | `app/api/upload/route.js` + `lib/storage.js` + `lib/security/file-encryption.js`; fixed signed URL path to `/api/v1/storage/file/[fileId]`. |
| 13 | CSP, HSTS, X-Frame-Options, COOP/CORP | **PASS** | Configured in `next.config.js:19-82` & `middleware.js:44-47`. *(Note: `'unsafe-inline'` retained for Next.js inline scripts/styles).* |
| 14 | No default/dev secrets in production | **PASS** | `lib/config/env.server.js` throws `[FATAL]` in strict production if secrets missing. |
| 15 | Secrets scan & hygiene in CI | **PASS** | `.github/workflows/ci.yml` runs `check:hygiene` + `scan:secrets` + `test:contrast`. |
| 16 | Audit log hash chain verification | **PASS** | `lib/audit/hash-chain.js` + `app/api/v1/command/audit/verify/route.js`. |
| 17 | PII encryption & log masking | **PASS** | `lib/logging/logger.js:14-68` redacts phones, Aadhaar, emails, JWTs, PINs; `kyc-service.js` masks Aadhaar. |
| 18 | Payment webhook timing-safe signature + idempotency + server verify | **PASS** | `app/api/pay/webhook/route.js` + `app/api/pay/verify/route.js` authoritative Razorpay API fetch. |
| 19 | Safe error responses with `x-request-id` | **PASS** | `lib/errors/app-error.js` + `lib/api/with-api.js` strip stack traces in production. |
| 20 | Pen-test checklist verified | **PASS** | Automated pen-test & Sprint 1 security tests (`tests/penetration-test-suite.test.js`, `tests/sprint1-security-audit.test.js`). |
