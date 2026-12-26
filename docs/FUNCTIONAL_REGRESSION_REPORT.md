# Functional Regression Report

**Date:** 2026-12-25
**Branch:** `redesign/full-recovery`
**Base commit:** `766c3d0` (plus uncommitted audit changes at time of run)

All results below are from commands actually executed on this machine (Node.js v22.17.0, Windows, PowerShell). Anything not executed is listed as not run.

## Automated Results

| #   | Command                      | Exit         | Observed result                                                                                                     |
| --- | ---------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------- |
| 1   | `npm test`                   | 0            | 45 tests passed, 0 failed, 8 test files (`tests/run-all-tests.js`).                                                 |
| 2   | `npm run test:payments`      | 0            | Razorpay/Stripe gateway, booking amount resolution, webhook, refund, and verify-route tests pass.                   |
| 3   | `npm run test:tenants`       | 0            | 4 tenant onboarding/isolation tests pass, including OTP route wiring.                                               |
| 4   | `npm run typecheck`          | 0            | `tsc --noEmit` completed with no errors.                                                                            |
| 5   | `npm run lint`               | 0            | ESLint: 0 errors, 657 warnings (unused vars and accessibility backlog).                                             |
| 6   | `npm run format:check`       | 0            | "All matched files use Prettier code style!"                                                                        |
| 7   | `npm run check:hygiene`      | 0            | Zero banned patterns, secret leaks, or raw `console.log` in routes.                                                 |
| 8   | `npm run check:public-clean` | 0            | 193 public files audited; zero portal links, install prompts, or store badges.                                      |
| 9   | `npm run scan:secrets`       | 0            | 365 source files scanned; zero committed secrets/credentials found.                                                 |
| 10  | `npm run test:contrast`      | 0            | 26/26 WCAG 2.1 AA contrast checks passed (light and dark themes).                                                   |
| 11  | `npm run test:i18n`          | 0            | 83 keys present in `locales/en.json`, `bn.json`, `hi.json`.                                                         |
| 12  | `npm run build`              | 0            | Next.js 16.4.6 production build compiled all routes; `.next/BUILD_ID` written (`B9WnU3xppXgNDMeL-18g5`).            |
| 13  | `npx prisma validate`        | 0            | "The schema at prisma\schema.prisma is valid".                                                                      |
| 14  | `npm audit --json`           | 1 (findings) | 4 high, 0 critical: `@prisma/config`, `effect`, `prisma`, `mysql2`. CI allowlists these packages; see audit report. |
| 15  | `npm run verify:ledger`      | 0            | All tracked files present in `docs/analysis/FILE_LEDGER.md`.                                                        |

## New Test Coverage (`tests/`)

- `gst.test.js`: intrastate CGST/SGST split, interstate IGST, RCM zero tax, 2% government TDS threshold and advance adjustment, paise rounding, HSN/SAC catalogue, FY invoice/credit-note numbering, state code fallback.
- `auth.test.js`: JWT sign/verify, tamper and expiry rejection, token `typ`, refresh rotation and reuse detection, device binding, revocation, OTP purpose isolation/single-use/attempt lockout/rate limit, PIN/password policies and hashing, gate state transitions, `requireAuth` role/gate/CSRF/revocation behavior, gate PIN route state update.
- `field-crypto.test.js`: AES-256-GCM field encryption roundtrip/randomization, tamper rejection, key version rotation, fail-closed missing-key behavior, blind index determinism/normalization.
- `file-security.test.js`: file envelope encryption/tamper/fail-closed, magic-signature/size/EXIF checks, metadata ownership checks, path traversal rejection, signed document token binding/tamper/expiry, upload+download route IDOR denial.
- `payments-gateway.test.js`: Stripe currency/amount validation and webhook signature/tolerance, Razorpay webhook HMAC, authoritative booking amount/cancellation guards, Stripe webhook idempotency/mismatch/currency/cancellation, owner refund role+PIN gate, Razorpay order target resolution/persistence, create/verify route order/ref/amount binding and replay behavior.
- `tenant-isolation.test.js`: tenant creation/PII encryption, onboarding OTP/terms/state flow, payment activation, feature/module isolation, sub-user limits, support access, suspension, server-side OTP freshness, OTP route wiring.
- `booking.test.js`: inventory availability, overlap prevention, totals/advance/balance, website booking normalization, delivery challan, overdue penalty, status updates, CSV export.
- `rbac.test.js`: role permissions, jurisdiction filtering for DEO/Block/Exam/Puja/Technician/Owner, scope helpers failing closed, hash-chained audit integrity and tamper detection.

## Not Run / Blocked

- Live browser E2E, screenshot comparison, responsive viewport checks, and Lighthouse: Playwright is not installed; no browser automation tool is available.
- `npm run start` smoke test: not executed in this pass; production build completed successfully.
- Prisma migration status/application: blocked by unavailable PostgreSQL (`P1000` auth failure on `localhost:5432`).
- Docker image build: not executed (no Docker daemon verified).

## Notes on Previously Published Reports

Earlier untracked versions of this report claimed `sprint-1/clear-glass-redesign`, non-existent test files, `103/103` static pages, and passing `npm test` before any tests existed. Those claims were inaccurate and have been replaced by the measured results above.
