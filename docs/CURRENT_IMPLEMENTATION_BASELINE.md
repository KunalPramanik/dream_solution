# Current Implementation Baseline

> **Historical baseline plus current verified status (updated 2026-12-25).** The visual redesign measurements and full current implementation are recorded in `docs/CURRENT_IMPLEMENTATION.md`. This file keeps the baseline environment/stack details and the latest gate results.

**Date:** 2026-12-25
**Repository:** `C:\Users\User\Desktop\dream-solutions`
**Remote:** `https://github.com/KunalPramanik/dream_solution.git`

## Git State

- Active branch: `redesign/full-recovery` (based on cleanup commit `766c3d0`, which follows `8e829b1`).
- Backup branch: `backup-sprint1` at `8e829b1` (safe rollback point; no history rewritten).
- `main` was not modified and must not be pushed to from this work without owner approval.
- No production deployment was performed.

## Stack

- Next.js `16.4.6` (App Router, webpack builds), React `19.3.1`, Three.js `0.160.0`, Zod `4.6.7`.
- ESLint `9` flat config (`eslint.config.mjs`) with `@next/eslint-plugin-next`, `eslint-plugin-react-hooks`, and `eslint-plugin-jsx-a11y`.
- Prettier `3.10.3` (`.prettierrc`, `.prettierignore`).
- Prisma `7.10.1` schema and one init migration; runtime data layer still primarily uses the local atomic JSON store under `DATA_DIR` (see audit report).
- Test runner: Node's built-in `node:test` via `tests/run-all-tests.js`.

## Visual Direction

- Crystal Optics theme: Obsidian Forest (`#07110D`), Deep Emerald (`#103B2B`), Signal Lime (`#C7FF45`), Mist Sage (`#E8F0EA`), Optical White (`#FFFFFF`), Warm Coral (`#F18A65`).
- Light and dark themes are defined in `styles/tokens.css` and validated by `npm run test:contrast` (26/26 checks).
- Hero 3D scene (`components/3d/HeroCameraScene.js`, `HeroSpatialCarousel3D.js`) presents PTZ/Bullet/Turret models with a circular switcher and a 4-item capability bar.

## Verified Baseline (automated, latest pass)

| Check                        | Result                                                                                                                                                                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                   | 45 tests pass, 0 fail (8 test files)                                                                                                                                                                                             |
| `npm run typecheck`          | Pass (exit 0)                                                                                                                                                                                                                    |
| `npm run lint`               | 0 errors, 659 warnings (tracked backlog)                                                                                                                                                                                         |
| `npm run format:check`       | Pass                                                                                                                                                                                                                             |
| `npm run test:contrast`      | 26/26 checks pass                                                                                                                                                                                                                |
| `npm run test:i18n`          | 83 keys match across `en`, `bn`, `hi`                                                                                                                                                                                            |
| `npm run check:hygiene`      | Pass                                                                                                                                                                                                                             |
| `npm run check:public-clean` | Pass (195 public files audited)                                                                                                                                                                                                  |
| `npm run scan:secrets`       | Pass (371 source files scanned)                                                                                                                                                                                                  |
| `npm run build`              | Pass (Next.js 16.4.6 production build, `.next/BUILD_ID` written)                                                                                                                                                                 |
| `npx prisma validate`        | Schema valid                                                                                                                                                                                                                     |
| `npm run verify:ledger`      | Pass after `docs/analysis/FILE_LEDGER.md` generation (445 matched, 0 missing)                                                                                                                                                    |
| Playwright visual audit      | Pass with 0 issues; 28 public routes × light/dark (56 checks), 162 responsive checks, 42 portal module checks, 10 portal mobile module checks, 18 mobile device UA checks, 5 interactions. See `docs/CURRENT_IMPLEMENTATION.md`. |

## Known Blockers / Not Verified

- Live PostgreSQL/Prisma migration verification remains blocked (`P1000` authentication failed against `localhost:5432`). Portal visual checks use mocked API fixtures (`scripts/portal-fixtures.mjs`), not live DB data.
- Browser automation now runs locally via Playwright + system Chrome (`channel: "chrome"`, no bundled browser download). Lighthouse/Core Web Vitals, screen-reader walkthroughs, and motion recording were not run.
- `npm audit` reports 4 high advisories in the Prisma toolchain (`@prisma/config`, `effect`, `prisma`) and `mysql2`; no critical advisories. See `docs/INDEPENDENT_AUDIT_REPORT.md` and `docs/REMAINING_OWNER_ACTIONS.md`.
- Production secrets, real GSTIN/PAN/company profile, payment gateway live credentials, email/SMS providers, owner visual sign-off, and production deployment approval remain owner actions (`docs/REMAINING_OWNER_ACTIONS.md`).
- The brand reference image is not present in the repository; comparison against it is structural/screenshot-based only.
- `/portal` intentionally returns 404 by middleware design; the portal is served at the secret `PORTAL_BASE_PATH` (default `/p-8f3k2x9q`).
