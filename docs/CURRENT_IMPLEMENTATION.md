# Current Implementation — Crystal Optics Visual Redesign

**Date:** 2026-12-25
**Branch:** `redesign/full-recovery`
**Base commit:** `766c3d0` (follows `origin/main` at `8e829b1`)
**Status:** Redesign implemented and measured locally; **not merged, not deployed, and not pushed to `main`**. Owner visual sign-off is still required.

This document supersedes the code-level-only status recorded in `docs/CURRENT_IMPLEMENTATION_BASELINE.md`. It records what is actually implemented in the working tree and what was actually measured with real browser automation.

## 1. Summary of Delivered Work

- Unified Crystal Optics token system is now applied to public and portal surfaces through three CSS layers imported by `app/layout.js`:
  1. `app/globals.css` (existing base + compatibility)
  2. `styles/crystal-optics.css` (new Crystal Optics design layer)
  3. `styles/portal-utilities.css` (new portal utility completion and scoped fixes)
- Shared Light/Dark/Auto theme system:
  - `lib/theme.js`, `components/ThemeManager.js`, `components/ThemeSwitch.js`
  - `data-theme` / `data-theme-mode` on `<html>`; persisted in `localStorage` as `theme` and `ds_theme`
  - Auto mode listens for live OS `prefers-color-scheme` changes; tested by switching OS emulation from dark to light
  - Theme switcher placed in the public header, mobile drawer, portal login, and portal top bar
- Public shell and shared UI rebuilt/tokenized:
  - `components/SiteHeader.js` (glass header, More dropdown, language selector, theme switch, mobile drawer with Escape close, skip link)
  - `components/SiteFooter.js`
  - `components/UI.js` (page head, cards, fields, icons)
  - `components/FloatingCallbackButton.js`
- Public routes (28 tested routes status 200): `/`, `/about`, `/booking`, `/business-security`, `/cameras`, `/cameras/[slug]` (`/cameras/cp-plus-4mp-ptz-dome`), `/clients`, `/contact`, `/election-cctv`, `/faq`, `/fire-safety-policy`, `/home-security`, `/it-rental`, `/live-feeds`, `/overview`, `/packages`, `/privacy`, `/projects`, `/rental-policy`, `/requests`, `/service-areas`, `/service-policy`, `/services`, `/terms`, `/verify/id`, `/verify/id/DS-EMP-001`, `/verify/id/INVALID-000`, `/why-us`.
- `/verify/id/[empId]` page (`app/verify/id/[empId]/page.js`) rewritten with semantic `<h1>`, real scannable QR code, masked Aadhaar, authorized/expired badges, and missing-record branch. Because it reads the local JSON store, `/verify/id/DS-EMP-001` renders the valid pass while `/verify/id/INVALID-000` renders the invalid pass (both HTTP 200).
- Portal authentication and shell redesigned:
  - `app/portal/page.js` login, identifier step, Password/PIN/Email OTP modes, forced password-change view
  - `components/portal/FirstLoginGate.js`
  - `components/portal/PortalTopBar.js`
  - `components/portal/PortalSidebar.js` (21 navigation items, 300px sidebar, labels untruncated)
- Portal modules verified in-browser through the sidebar (21 in light and 21 in dark):
  01 Command Hub, 02 Deployments, 03 Manifest & Scans, 04 Stock & Assets, 05 Loss & Fault, 06 Equipment Config, 07 Staff Roster, 08 Inquiries, 09 Bookings, 10 Cameras, 11 Rates & Tariffs, 12 Invoices & GST, 13 Attendance, 14 Expenses & Bills, 15 Audit Chain, 16 Tenants & Plans, 17 Delegates, 18 Authority Observability, 19 Live CCTV Feeds, 20 First-Login PIN Gate, 21 My Profile & Password.
- Module fixes made from measured findings:
  - `components/ui/Field.js` + `styles/portal-utilities.css`: field labels constrained to a single row, required asterisk inline, no column stacking.
  - `components/ui/Button.js` + `styles/tokens.css`: solid danger button token `--color-danger-solid` so danger actions keep white text on a dark fill in both themes.
  - `components/portal/RateMatrixManager.js`: header actions/version group no longer overlap.
  - `components/portal/StaffRosterManager.js`: row action buttons wrapped and aligned.
  - `components/portal/CustomerBookingsManager.js`: action/status groups wrap cleanly.
  - `components/portal/AttendanceShiftTracker.js`: form fields in a responsive grid, checkbox row label fixed, history table full width; table feature complete at desktop.
  - `components/portal/AuditAlertCenter.js`: full SHA-256 hash wraps inside the cell instead of clipping.
  - `components/portal/LiveStreamQuadViewer.js`: semantic `.ds-feed-*` HUD classes; 16:9 feed surfaces with no HUD overflow; light/dark contrast explicitly restored in `portal-utilities.css`.
  - `lib/catalog/camera-catalog.js` + `lib/catalog/camera-seed.json` + `public/assets/cameras/`: seeded camera catalogue entries with local product images so camera pages and portal catalogue render real data instead of empty/broken media.
- Portal utility CSS (`styles/portal-utilities.css`) supplies the utility classes that were previously present in markup without a generated Tailwind build (layout, position, aspect ratio, z-index, spacing, typography, status colors, file input, hover/disabled states, `divide-*`, button reset), scoped to `.ds-portal-root` and field labels.

### Deliberate `/portal` 404

`/portal` is intentionally blocked with a strict 404 by `middleware.js` (`GUESSABLE_PORTAL_PATHS`) and must not be publicly linked. The real login/portal entry is the secret base path configured by `PORTAL_BASE_PATH` (default `/p-8f3k2x9q`), which rewrites to `/portal` internally. Browser verification therefore uses `/p-8f3k2x9q`. Making `/portal` public is an owner security decision, not a visual fix.

## 2. Browser Verification (Playwright, real Chrome)

Harness: `scripts/visual-audit.mjs` using `@playwright/test` with system Chrome (`channel: "chrome"`, headless), `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`. Portal API responses are mocked with route fixtures in `scripts/portal-fixtures.mjs` because PostgreSQL/DB-backed auth is unavailable in this environment; the mock injects an authenticated owner session unless testing login. This is visual/structural verification only, not a backend integration test.

Run command used (fresh production build served at `http://localhost:3005`):

```powershell
$env:OUT_DIR="$env:TEMP\opencode\after-audit-final"
$env:SHOTS="all"
node scripts/visual-audit.mjs
```

### Measured Results (final audit report)

Report artifact: `C:\Users\User\AppData\Local\Temp\opencode\after-audit-final\report.json` (screenshots alongside in `after-audit-final\screenshots\`). Baseline artifacts for before/after comparison: `C:\Users\User\AppData\Local\Temp\opencode\baseline\report.json` and `baseline\shots\`.

| Check group                                                                                           | Count | Result                                                                         |
| ----------------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------ |
| Public routes × light/dark desktop (1440×900)                                                         | 56    | All HTTP 200; 0 broken images, 0 console errors, 0 horizontal overflow         |
| Responsive matrix (9 viewports × key routes, light/dark/system where applicable)                      | 162   | 0 horizontal overflow, 0 broken images, 0 console errors                       |
| Public mobile device emulation (iPhone Safari UA, 375×667, `isMobile`, `hasTouch`, DPR 2, light/dark) | 16    | 0 overflow, 0 console errors, 0 broken images                                  |
| Portal shells desktop (light/dark, login + authenticated shell)                                       | 4     | HTTP 200; theme switcher present; 21 modules loaded per authenticated theme    |
| Portal modules (21 modules × light/dark)                                                              | 42    | 0 overflow, 0 console errors, 0 table/label/feed/header layout defects         |
| Portal mobile viewport (375×667, light/dark)                                                          | 4     | 0 overflow; bottom bar visible; sidebar hidden; ribbon scrollable              |
| Portal mobile modules (Attendance, Live CCTV Feeds, Rates & Tariffs, Bookings, Cameras × light/dark)  | 10    | All reachable via ribbon; 0 page overflow; tables scroll inside their wrappers |
| Portal mobile device emulation (iPhone Safari UA, 375×667, light/dark)                                | 2     | 0 overflow; 0 console errors; hub screenshot captured                          |
| Interaction checks                                                                                    | 5     | Descriptions below                                                             |

Layout guard counters from the same report (all zero):

- `sidebarTruncatedLabels: 0`
- `clippedTableCells: 0`
- `tableChildOverflow: 0`
- `fieldColumnLabels: 0`
- `feedAspectViolations: 0`
- `feedHudOverflow: 0`
- `rateHeaderOverlaps: 0`
- `maxOverflowPublic: 0`, `maxOverflowResponsive: 0`, `maxOverflowPortal: 0`
- `brokenImagesTotal: 0`, `consoleErrorItems: 0`

Theme and interaction evidence:

- Public theme switching: initial light → click Dark (`data-theme=dark`, stored `dark`) → click Light (`light`) → click Auto with OS light (`mode=system`, theme `light`). System mode with OS dark resolves `dark`; live emulation change to OS light resolves `light`.
- Portal top-bar theme toggle: light shell switched to dark (`themeSwitched: true`, stored `dark`) and dark shell switched to light (`themeSwitched: true`); both shells loaded 21 modules.
- Login flow (light/dark): identifier → step 2 visible; PIN mode shows PIN input; Email OTP mode shows dispatched notice; 0 overflow; 0 console errors.
- Desktop More menu: visible, 9 items, closes on Escape/outside click.
- Mobile drawer (light/dark): visible at 375px, 16 links, 3 theme options, 0 horizontal overflow, closes on Escape.
- Portal mobile module reachability: Attendance/Rates/Bookings tables are scrollable inside their wrappers (`scrollableTables: 1` at 375px) with 0 clipped/clipped-page overflow; Live CCTV Feeds renders 4 feeds at 341×192 (16:9, no overflow); Cameras shows 13 field labels with 0 column-stacked labels.

### Screenshot Evidence

Final screenshots include, among others:

- Public: every route at 1440×900 light/dark, plus key routes at all 9 viewports (320×568 through 1920×1080), verify valid/invalid passes, mobile UA home/services.
- Portal: login light/dark desktop and mobile, login PIN/OTP step-2 states, all 21 modules at 1440×900 in light and dark, mobile hub, mobile Attendance/Live CCTV/Rates/Bookings/Cameras, login/OTP/PIN states.
- Interactions: More menu, mobile drawer, portal mobile UA hub.

Baseline screenshots were captured before the redesign work in this pass under `C:\Users\User\AppData\Local\Temp\opencode\baseline\shots`. Screenshots and reports are external temp artifacts (not committed) because Playwright outputs are large; the harness is committed in `scripts/visual-audit.mjs` and `scripts/portal-fixtures.mjs` for reproducibility.

## 3. Automated Gates (run after final edits)

All commands were run on this machine (Node.js v22.17.0, Windows, PowerShell) on 2026-12-25:

| Command                      | Result                                                               |
| ---------------------------- | -------------------------------------------------------------------- |
| `npm test`                   | 45 passed, 0 failed (8 test files)                                   |
| `npm run typecheck`          | Pass (exit 0)                                                        |
| `npm run lint`               | 0 errors, 659 warnings                                               |
| `npm run format:check`       | Pass ("All matched files use Prettier code style!")                  |
| `npm run test:contrast`      | 26/26 token pairs pass (Light and Dark, WCAG 2.1 AA)                 |
| `npm run test:i18n`          | 83 keys verified across `en`, `bn`, `hi`                             |
| `npm run check:hygiene`      | Pass (zero banned patterns, secret leaks, raw console.log in routes) |
| `npm run check:public-clean` | Pass (195 public files; zero portal links/prompts/store badges)      |
| `npm run scan:secrets`       | Pass (371 source files scanned)                                      |
| `npm run verify:ledger`      | Pass (445 matched, 0 missing)                                        |
| `npm run build`              | Pass (Next.js 16.4.6 production build)                               |

A temporary runtime contrast scan across all 21 portal modules in both themes found only expected feed-overlay false positives from the scanner's background-color heuristic (the feed HUD sits over a dark video surface/image); those overlays were then fixed explicitly and verified visually in the light/dark Live CCTV screenshots. The temporary scan script was deleted after use.

## 4. Not Verified / Blocked / Owner Decisions

- **Brand reference image:** `DREAM-SOLUTION-OVERALL-VISUAL-CONCEPT.png` / `media_1798109184761_401c7c08.jpg` is not present in the repository. Pixel comparison against the original reference remains blocked; structural/visual inspection is based on the written analysis in `docs/REFERENCE_IMAGE_DESIGN_ANALYSIS.md` and the measured screenshots.
- **Owner visual sign-off:** automated measurements and screenshot inspections are done, but owner approval of the finished visual direction is still required before merge/deploy.
- **Database-backed portal flows:** PostgreSQL is unavailable (`P1000` auth failure on `localhost:5432`), so portal module content was verified with mocked API fixtures, not live Prisma/DB data. Migrations/RLS remain unverified live.
- **Real credentials:** live GST profile, payment gateway keys, email/SMS/OTP providers and production secrets remain owner actions (`docs/REMAINING_OWNER_ACTIONS.md`).
- **Accessibility depth:** automated structural checks cover accessible names for visible buttons/links, image alt text, duplicate ids, skip link, main/header landmarks and horizontal overflow; token contrast checks cover 26 pairs. Manual screen-reader walkthrough, keyboard-only full portal traversal, Lighthouse/Core Web Vitals and motion recording were not run.
- **Lighthouse / performance:** not run.
- **`/portal` public visibility:** intentionally returns 404 by security design; portal is verified at the secret base path `/p-8f3k2x9q`.
- **Dependency advisories:** existing audit findings (4 high in Prisma toolchain/`mysql2`, 0 critical) remain tracked in `docs/INDEPENDENT_AUDIT_REPORT.md` and `docs/REMAINING_OWNER_ACTIONS.md`.
- **GitHub CLI:** `gh` is not installed, so a PR cannot be opened from this environment. No force-push, history rewrite, merge to `main`, or production deployment was performed.

## 5. Reproduction Checklist

1. `npm install` (Playwright devDependency; uses system Chrome, no bundled browser download).
2. `npm run build && npm start` (or serve the built app on port 3005).
3. In another shell:
   ```powershell
   $env:OUT_DIR="C:\Users\User\AppData\Local\Temp\opencode\after-audit-final"
   $env:SHOTS="all"
   node scripts/visual-audit.mjs
   ```
4. Run the automated gates from section 3.

See `docs/FINAL_DESIGN_SYSTEM.md`, `docs/VISUAL_REFERENCE_COMPARISON_REPORT.md`, `docs/RESPONSIVE_VERIFICATION_REPORT.md`, `docs/FUNCTIONAL_REGRESSION_REPORT.md`, and `docs/REMAINING_OWNER_ACTIONS.md` for details.
