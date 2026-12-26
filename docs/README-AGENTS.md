# README for Agents / Contributors

**Project:** M/S Dream Solutions portal and public website
**Actual workspace:** `C:\Users\User\Desktop\dream-solutions` (the OpenCode default directory may be elsewhere; always confirm `git remote -v` and branch before editing).

## Hard Rules

1. **Never force-push, rewrite shared history, or push to `main`** without explicit owner approval. Work on a named feature branch (`redesign/full-recovery` was used for this audit).
2. **Do not delete user data or source.** Preserve `app/`, `components/`, `pages/` (if present), `prisma/`, `public/`, `lib/`, `styles/`, `locales/`, `scripts/`, lockfiles, `.env.local`, `data/`, `backups/`.
3. Only remove regenerable artifacts (`.next/`, `node_modules/`, build caches, orphan temp files) and log removals in `docs/CLEANUP_LOG.md`.
4. **Encoding caution:** On Windows PowerShell, `Get-Content -Raw` / `Set-Content` can mis-display or corrupt non-ASCII text (notably `lib/server.js` and several CSS/docs). Prefer the `read` / `edit` / `write` tools or UTF-8-explicit Node scripts.
5. Use `npm ci` (not `npm install`) to restore dependencies from `package-lock.json`.
6. Do not print or commit secrets. `.env.local` is intentionally untracked.

## Current Branch / Backup

- Active: `redesign/full-recovery` (base `766c3d0`).
- Backup: `backup-sprint1` at `8e829b1`.
- Remote: `origin` -> `https://github.com/KunalPramanik/dream_solution.git`.

## Environment for Running Scripts/Tests

`lib/config/env.server.js` validates server env at import. Tests inject deterministic values in `tests/test-env.js` (isolated `DATA_DIR`/`STORAGE_DIR`, `NODE_ENV=test`). For ad-hoc Node scripts outside Next, provide the required env vars:

```powershell
$env:AUTH_SECRET="..."; $env:CRON_SECRET="..."; $env:STORAGE_ENCRYPTION_KEY="..."
$env:PASSWORD_PEPPER="..."; $env:PIN_PEPPER="..."; $env:FIELD_ENCRYPTION_KEY="..."; $env:BLIND_INDEX_KEY="..."
```

Node.js 22.x is expected. On Windows, PowerShell may require explicit `npm.cmd`/`npx.cmd` in some shells.

## Commands

```bash
npm test                 # all node:test suites (tests/run-all-tests.js)
npm run test:payments    # Stripe/Razorpay/refund tests
npm run test:tenants     # tenant onboarding/isolation tests
npm run test:auth        # JWT/OTP/PIN/gate/requireAuth tests
npm run test:security    # auth + field crypto + file security
npm run test:gst         # GST engine tests
npm run typecheck
npm run lint             # ESLint 9; currently 0 errors / 657 warnings
npm run format:check     # Prettier check
npm run test:contrast    # 26 token contrast checks
npm run test:i18n        # en/bn/hi key parity
npm run check:hygiene
npm run check:public-clean
npm run scan:secrets
npx prisma validate
npm run build            # requires .env.local or CI env; next build --webpack
```

## Test Layout

- `tests/test-env.js`: sets env + isolated temp `DATA_DIR`/`STORAGE_DIR`.
- `tests/helpers.js`: reset helpers and bearer request helper.
- `tests/run-all-tests.js`: runs every `*.test.js` via `node --test`.
- Tests use Node built-ins (`node:test`, `node:assert/strict`); no Jest/Vitest.

## Key Security Boundaries

- Route handlers call `requireAuth` (`lib/auth/require-auth.js`); tokens must have `typ === "access"`.
- Cookie mutations enforce same-origin `Origin`; Bearer requests bypass CSRF by design.
- OTP purposes are isolated (`login_otp`, `password_reset`, `password_forgot`, `staff_handover`, `tenant_email_verify`, gate OTP). Never reuse a purpose across flows.
- Payments: never trust client amounts; server resolves references via `lib/payments/razorpay-orders.js` and verifies gateway responses.
- Storage: private files are envelope-encrypted with `STORAGE_ENCRYPTION_KEY`; downloads require ownership/role via `canAccessPrivateFile` or a valid signed token.
- Tenant onboarding trusts only server state (`emailOtpVerifiedAt`, exact `TENANT_TERMS_VERSION`).
- API errors: only expose `err.message` for explicit 4xx `err.status`; return generic 5xx messages.

## Known Limitations (Do Not Overclaim)

- Playwright/browser automation is **not installed**; no live visual/Lighthouse/screen-reader checks were run.
- PostgreSQL is unavailable locally; Prisma migrations/RLS not applied/tested against a live DB.
- `prisma/rls/tenant_isolation.sql` is mostly commented template.
- `scanBufferSafety` is a magic-byte heuristic, not antivirus/EDR.
- `npm audit` has 4 high advisories (Prisma toolchain + mysql2) allowlisted in CI; owner decision pending.
- GSTIN/PAN defaults are placeholders; tax review pending.
- Credit-note numbering is in-memory (resets on restart); invoice numbering is persisted.

## Documentation Map

- `docs/CURRENT_IMPLEMENTATION_BASELINE.md`: branch/stack/verified results.
- `docs/FUNCTIONAL_REGRESSION_REPORT.md`: exact commands and outcomes.
- `docs/INDEPENDENT_AUDIT_REPORT.md`: findings, fixes, residual risks.
- `docs/MASTER_REQUIREMENT_REGISTER.md`: requirements/status.
- `docs/REMAINING_OWNER_ACTIONS.md`: owner checklist.
- `docs/GST_COMPLIANCE_REVIEW.md`: GST engine review.
- `docs/analysis/FILE_LEDGER.md`: generated file inventory (`npm run verify:ledger` validates it).
- Design reports: `DESIGN_IMPLEMENTATION_REPORT.md`, `PUBLIC_WEBSITE_REDESIGN_REPORT.md`, `PORTAL_REDESIGN_REPORT.md`, `RESPONSIVE_VERIFICATION_REPORT.md`, `VISUAL_REFERENCE_COMPARISON_REPORT.md`, `REFERENCE_IMAGE_DESIGN_ANALYSIS.md`, `FINAL_DESIGN_SYSTEM.md`, `3D_MOTION_IMPLEMENTATION_REPORT.md`, `COMPLETE_VISUAL_REDESIGN_PLAN.md`.

## After Editing Files

Run at minimum: `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run check:hygiene`, `npm run scan:secrets`. If you add/rename tracked files, regenerate the ledger (`node scripts/build-phase-a.mjs`) then run `npm run verify:ledger`. Update docs with measured outputs only.
