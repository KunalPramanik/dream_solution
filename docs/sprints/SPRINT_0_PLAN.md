# Sprint 0 Plan: Stabilize & Lock Down

**Sprint:** 0  
**Target:** Stabilize, secure, and lock down repository baseline before architectural rebuild  
**Branch:** `sprint/0-stabilize-and-lockdown`  
**Safety Tag:** `pre-rebuild`  
**Baseline Backup:** `C:\Users\DELL\Desktop\dream-solutions-backup-data\db.json`  
**Status:** In Progress  

---

## 1. Objectives & Scope

Sprint 0 strictly follows global rules R1–R12 from `00_MASTER_PROMPT.md` and the task checklist from `01_SPRINT_PLAN.md`. The objective is to **stop the bleeding** without introducing new features:
1. Eliminate secret and credential exposures in tracked repository files.
2. Fix the test runner concurrency defect so `npm test` executes deterministically.
3. Close critical authentication and authorization holes across API routes.
4. Establish environment validation, structured logging, CI/CD pipeline, and verification gates.

---

## 2. Audit Findings Addressed in Sprint 0

| Finding ID | Severity | File(s) Touched | Description & Exact Resolution |
|---|---|---|---|
| **HARD-01** | Critical | `README.md` | Plaintext credentials, PINs (`1997`, `1234`), phone numbers, and keys in README. Removed completely; replaced with CLI bootstrap documentation. |
| **HARD-02** | Critical | `lib/auth/jwt-session.js`, `lib/config/env.js`, `.env.example` | Secret name mismatch (`JWT_SECRET` vs `AUTH_SECRET`) and hardcoded fallback string. Created Zod-validated `lib/config/env.js`, standardized on `AUTH_SECRET`, removed fallback string. |
| **SEC-01** | Critical | `app/api/v1/admin/backup/route.js` | Unprotected full database dump and restore endpoints. Locked to `Roles.OWNER` via `requireAuth` with audit log appended. |
| **SEC-02** | Critical | `app/api/v1/billing/*`, `app/api/v1/deployments/*`, `app/api/v1/authority/*` | Unauthenticated routes trusting spoofable `x-user-id` header. Replaced with `requireAuth` extracting actor from verified JWT. |
| **SEC-03** | High | `.gitignore` | Missing `.gitignore` exposing `data/`, `node_modules/`, and local env files. Comprehensive `.gitignore` added and verified. |
| **SEC-04** | High | `app/api/v1/inventory/assets/route.js`, `docs/API_AUTH_MATRIX.md` | Anonymous unauthenticated requests defaulted to `Roles.TECHNICIAN` and returned all warehouse assets. Added auth guard returning 401; compiled complete `API_AUTH_MATRIX.md`. |
| **TEST-01** | High | `tests/*.test.js`, `tests/run-all-tests.js` | Async test suites run unawaited at top level causing parallel execution race conditions. Added top-level `await` to all async suites. |
| **TEST-02** | Medium | `.github/workflows/ci.yml` | Missing CI workflow. Created GitHub Actions workflow running lint, typecheck, test, and build. |
| **TEST-03** | Medium | `Dockerfile`, `docker-compose.yml` | Missing containerization. Created multi-stage non-root Dockerfile and docker-compose. |
| **TEST-05** | Medium | `docs/reports/SPRINT_11_REPORT.md` | False 100% green release claim. Rewritten truthfully documenting actual baseline findings and migration plan. |
| **CLEAN-04**| Medium | `app/api/callback/route.js`, `app/api/public/route.js`, `lib/logging/logger.js` | Raw `console.log` statements leaking customer PII. Replaced with structured logger with PII masking. |

---

## 3. Step-by-Step Task Breakdown

### Step 1: Baseline Preservation & Repository Tracking (Completed)
- External copy of `data/db.json` placed at `C:\Users\DELL\Desktop\dream-solutions-backup-data\db.json`.
- `.gitignore` configured to exclude node_modules, build outputs, data stores, local env files.
- Safety tag `pre-rebuild` and branch `sprint/0-stabilize-and-lockdown` checked out.

### Step 2: Documentation Setup (Active)
- Create `docs/sprints/SPRINT_0_PLAN.md` (this file).
- Create `docs/DECISIONS.md` recording architectural choices and secret standards.

### Step 3: Hardcoded Credentials Purge (`README.md`)
- Remove default access credentials table with phone numbers and PINs (`1997`, `1234`, `5678`, `4321`).
- Remove production secret values from environment examples.
- Document the future `npm run bootstrap:owner` workflow.

### Step 4: Environment Schema & Validation (`lib/config/env.js`)
- Implement Zod schema validating:
  - `AUTH_SECRET`: string (min 32 chars in production).
  - `OWNER_EMAIL`, `OWNER_PHONE`, `PORT`, `DATA_DIR`, `STORAGE_DIR`, `CRON_SECRET`.
- Fail fast at startup in production if `AUTH_SECRET` is missing or insecure.
- Remove hardcoded `"ds_vault_lens_secure_master_secret_key_97"` fallback from `lib/auth/jwt-session.js`.
- Update `.env.example` with non-sensitive placeholder variables.

### Step 5: Centralized Auth Guard Helper (`lib/auth/require-auth.js`)
- Standard helper `requireAuth(request, { roles = [], allowIncompleteGate = false })`.
- Extracts Bearer token from `Authorization` header.
- Verifies JWT with `verifyToken()`.
- Verifies user existence and gate status (`GateState.ACTIVE`).
- Verifies role authorization against allowed `roles`.
- Returns `{ ok: true, user }` or `{ ok: false, error: Response, response: Response }`.

### Step 6: Backup Route Lockdown (`app/api/v1/admin/backup/route.js`)
- Enforce `requireAuth(request, { roles: [Roles.OWNER] })` on both GET and POST.
- Record audit log entry for every backup, verify, and restore action.

### Step 7: Eliminate Spoofed `x-user-id` Headers
- Migrate all routes in `app/api/v1/billing/*`, `app/api/v1/deployments/*`, and `app/api/v1/authority/*`.
- Replace `request.headers.get("x-user-id")` with verified `user.id`.
- Update integration test suites (`deployments-api-integration.test.js`, `authority-cctv-streams-and-rollup.test.js`) to pass valid signed JWT Bearer tokens instead of spoofed headers.

### Step 8: Asset Inventory Security & Auth Matrix
- Guard GET `/api/v1/inventory/assets` with `requireAuth()`, returning 401 for anonymous calls.
- Audit all routes in `app/api/` and create comprehensive `docs/API_AUTH_MATRIX.md`.

### Step 9: Fix Test Runner Concurrency (`TEST-01`)
- Add top-level `await` to the 10 test suites with async entrypoints.
- Ensure each test suite awaits completion before the next suite is imported by `tests/run-all-tests.js`.
- Verify `npm test` passes 100% green.

### Step 10: Structured Logger & PII Redaction
- Create `lib/logging/logger.js` supporting `debug`, `info`, `warn`, `error` levels.
- Mask sensitive fields (phone numbers, email local parts, tokens, PINs).
- Format output as structured JSON in production and readable colored text in development.
- Replace raw `console.log` statements in `app/api/callback/route.js` and `app/api/public/route.js`.

### Step 11: Tooling & Verification Scripts
- Create `tsconfig.json` with `allowJs: true`, `checkJs: false` (preparing for TS migration in Sprint 1).
- Add package scripts: `typecheck`, `check:hygiene`.

### Step 12: CI/CD Pipeline (`.github/workflows/ci.yml`)
- Create GitHub Actions workflow for lint, test, build on push and pull request.

### Step 13: Containerization (`Dockerfile` & `docker-compose.yml`)
- Multi-stage standalone Next.js Dockerfile with non-root user `nextjs:nodejs`.
- `docker-compose.yml` for local container execution.

### Step 14: Truthful Rewrite of `docs/reports/SPRINT_11_REPORT.md`
- Replace fabricated green claims with verified baseline audit results.

### Step 15: Security Headers in `next.config.js`
- Enforce Content-Security-Policy (CSP), HSTS, X-Content-Type-Options, Referrer-Policy, and restricted Permissions-Policy.

---

## 4. Verification Gates
Sprint 0 will be accepted only when:
- `npm test` passes 100% green.
- `npm run build` succeeds cleanly.
- `docs/API_AUTH_MATRIX.md` is complete.
- `git grep -i "x-user-id"` returns zero occurrences in production routes.
- `docs/reports/SPRINT_0_REPORT.md` is generated with real command outputs.
