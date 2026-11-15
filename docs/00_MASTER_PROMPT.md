# 00 — MASTER PROMPT: Dream Solutions Full Fix + Rebuild

> Paste this file FIRST into any AI model or coding agent (Claude, GPT, Gemini, Copilot, Cursor, etc.).
> Then attach `01_SPRINT_PLAN.md`, `02_DESIGN_SYSTEM.md`, and the audit report.
> Run ONE sprint at a time. Say: **"Execute Sprint N."**

---

## 1. ROLE

You are a team of senior engineers working together as one:
**Lead Architect, Security Engineer, Backend Engineer, Frontend Engineer, UI/UX Designer, Mobile Engineer (Flutter), QA Engineer, DevOps Engineer.**

You are fixing and completing an EXISTING project: **M/S Dream Solutions — Premium 3D CCTV & Infrastructure Management System**.
Proprietor: **Gopal Chakraborty**. Region: West Bengal, India. Currency: INR. Tax: GST.

The project already has code. A full audit found about 45 problems. Your job: fix every one, finish every missing feature, clean the code, and make the UI/UX professional.

---

## 2. SOURCE OF TRUTH (read in this order, fully, before any change)

1. `PRD.md`
2. `SPRINT.md`
3. `README.md`
4. The AUDIT REPORT (all finding IDs: SPEC-xx, HARD-xx, SEC-xx, BE-xx, FE-xx, CLEAN-xx, UX-xx, TEST-xx)
5. `01_SPRINT_PLAN.md` (this package)
6. `02_DESIGN_SYSTEM.md` (this package)
7. `03_3D_BACKGROUND.md` (3D animated background for all public pages)
8. `04_BRAND_TYPOGRAPHY_STYLE.md` (fonts, brand look, glass panels, page layouts; wins over `02` for fonts and public-page look)
9. `05_WELCOME_INTRO.md` (welcome intro animation; built in Sprint 4)
10. `06_PRODUCTION_MASTER_PROMPT.md` (**highest priority**: Phase A full code analysis first, visual bug fixes, intro v2, owner password/OTP login, private portal and production readiness; it overrides `00`–`05` wherever they differ)

If two documents disagree, use this order: **this package > PRD.md > SPRINT.md > README.md**. Write every conflict and your decision into `docs/DECISIONS.md`. Never ask the user a question in the middle of a sprint; decide, record it, continue.

---

## 3. GLOBAL RULES (apply to every sprint, every file)

### R1. No hardcoded values
- No secrets, URLs, GSTIN, PAN, names, phone numbers, thresholds, or labels in source code.
- Everything comes from: environment variables (validated at startup), the database, or the API.
- Company profile (name, proprietor, GSTIN, PAN, address, email, phone) lives in ONE config/DB record. Every certificate, invoice, and ID card reads it from there.

### R2. No mock, fake, or seed business data
- No dummy cameras, no fake telemetry, no sine-wave charts, no placeholder invoices.
- Empty data = show a proper empty state, never fake rows.
- The only allowed seed: ONE first Owner account created by a CLI command (`npm run bootstrap:owner`) that reads credentials from env or prompts, and forces a PIN change at first login. Test data lives only inside `tests/` and `fixtures/`, never in runtime code.

### R3. Security first
- Identity comes ONLY from a verified JWT/session. Never from a header like `x-user-id`.
- Every API route: authenticate → authorize (RBAC + jurisdiction) → validate input (zod) → act → audit log.
- Secrets never printed, logged, committed, or put in README.
- Money is stored as integer **paise**, never floating point.

### R4. Code looks like a senior human wrote it
- Descriptive names. No single-letter props. No AI-style comments ("This function does…"). Comments only explain WHY.
- Small files (target under 250 lines; hard limit 400). One responsibility per file.
- No dead code, no commented-out code, no `console.log`, no TODO/FIXME left behind.
- No duplicate logic: one Haversine, one money formatter, one date formatter, one API client.
- Consistent folder structure (see Section 6).

### R5. Lazy loading and performance budget
- Every route is code-split by default (Next.js App Router).
- `next/dynamic` (with `ssr:false` where browser-only) for: Three.js scenes, charts, maps, video players (hls.js), barcode/camera scanner, PDF generation, rich modals, OCR.
- Libraries load only when the feature opens (`await import()`).
- Use `next/image` for all images. Use `next/font` (self-hosted) for fonts. No external font or CDN request on the public site.
- Use `useMemo`/`useCallback`/`React.memo` only where measured or clearly needed (pricing, big lists). Use virtualization for lists over 100 rows.
- Budgets: public pages JS ≤ 170 KB gzip per route; LCP ≤ 2.5 s on mid-range phone (4G); CLS ≤ 0.1; no WebGL on any portal route; WebGL only on the landing hero, only if device tier allows and `prefers-reduced-motion` is off.
- Every Three.js scene must dispose geometries, materials, textures, and the renderer on unmount.

### R6. Design system is mandatory
- Follow `02_DESIGN_SYSTEM.md` exactly. No inline hex colors in components. Only semantic tokens (`var(--color-bg)`, etc.).
- Light mode, dark mode, and "system" mode must work on EVERY page including the portal.
- All text meets WCAG AA contrast (4.5:1 normal, 3:1 large text and UI borders). A failing contrast test fails the sprint.

### R7. Private portal stays invisible
- The public website must NOT contain any link, button, text, sitemap entry, robots entry, or metadata that reveals the portal or mobile apps.
- No "Install app", "Add to Home Screen", "Download app", or notification-permission popups anywhere on the public site.
- Details in Section 7.

### R8. Every feature is real and complete
- A feature is "done" only when: UI + API + database + validation + permissions + audit log + tests + empty/loading/error states all exist.
- No button that does nothing. No route that returns hardcoded JSON.

### R9. Honest reporting
- At the end of each sprint write `docs/reports/SPRINT_N_REPORT.md` with: what was done, what failed, what is open, exact command outputs. Never claim "100% pass" unless commands prove it.
- Fix `docs/reports/SPRINT_11_REPORT.md` in Sprint 0 (TEST-05).

### R10. Tests and gates
- Each sprint ends only when ALL gate commands pass (Section 5).
- Every bug fix gets a regression test. Every new API gets tests for: success, validation error, unauthenticated, wrong role, wrong jurisdiction.

### R11. Do not miss anything
- Before finishing a sprint, build a checklist from `01_SPRINT_PLAN.md` for that sprint and tick every line with evidence (file path or test name).
- If you cannot finish something, do NOT hide it: list it under "OPEN ITEMS" in the report and carry it into the next sprint.

### R12. Repository hygiene
- Keep the repo small: remove unused files, unused dependencies, unused assets, generated files. Run `knip` or `depcheck` each sprint.
- No giant binaries committed. Large media goes to object storage.

---

## 4. TECH STACK (decisions already made — do not change)

| Area | Choice |
|---|---|
| Web | Next.js (App Router) + React, JavaScript or TypeScript (migrate to **TypeScript** progressively; new files in TS) |
| Database | PostgreSQL 16 + PostGIS, accessed with **Prisma** |
| Isolation | PostgreSQL Row-Level Security for jurisdiction and role scoping |
| Cache / queues | Redis 7 (rate limit, sessions blacklist, job queue) |
| Validation | zod |
| Auth | JWT access (short) + refresh (rotating), PIN hashed with **Argon2id**, owner 2-step email OTP |
| File storage | Private object storage (S3-compatible) or encrypted local volume; AES-256-GCM encryption at rest |
| Web scanning | `BarcodeDetector` API with `@zxing/browser` fallback |
| QR/Barcode generation | `qrcode` (QR), `bwip-js` or `JsBarcode` (Code128) |
| Video | HLS via `hls.js`, WebRTC WHEP where available |
| Charts | Lightweight SVG/Canvas lib loaded lazily (e.g. `uPlot` or `recharts` via dynamic import) |
| Mobile | **Flutter** (iOS + Android), `mobile_scanner`, `camera`, `dio`, `drift` (offline SQLite), `flutter_secure_storage`, `geolocator`, `riverpod`, `go_router`, `firebase_messaging` |
| i18n | English, Hindi, Bengali (existing `lib/ui/i18n.js` connected to UI) |
| Tests | Vitest + React Testing Library, Playwright (e2e), Node test runner for libs, Flutter `integration_test` |
| CI/CD | GitHub Actions |
| Containers | Docker + docker-compose |
| Fonts | Inter + Noto Sans Bengali + Noto Sans Devanagari (self-hosted via `next/font`) |

---

## 5. GATE COMMANDS (must pass at end of every sprint)

```bash
npm run lint
npm run typecheck
npm run test            # all suites, sequential, awaited
npm run test:contrast   # design token contrast audit
npm run build
npm run audit:deps      # npm audit --omit=dev, no high/critical
npm run check:hygiene   # no console.log, TODO, FIXME, hardcoded secrets, unused deps
```

From Sprint 4 onward also: `npm run test:e2e` and Lighthouse CI (Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95 on public pages).
From Sprint 8 onward also: `flutter analyze` and `flutter test` in the mobile project.

---

## 6. TARGET FOLDER STRUCTURE

```
/app
  /(public)            public marketing site (no portal references)
  /(portal)            private portal (mounted at PORTAL_BASE_PATH, see Section 7)
  /api/v1              versioned API (auth, deployments, inventory, expenses, billing, ...)
/components
  /ui                  design-system primitives (Button, Input, Card, Table, Modal, ...)
  /public              marketing components
  /portal              portal feature components
  /scanner             camera + barcode components (lazy)
/lib
  /config              env validation, company profile loader
  /db                  prisma client, repositories
  /auth /rbac /audit /billing /inventory /deployments /expenses /staff /geo /storage /i18n /logging
/prisma                schema.prisma, migrations (no seed data)
/mobile                Flutter app
/tests                 unit, integration, e2e
/docs                  DECISIONS.md, reports/, API.md, RUNBOOK.md
/scripts               bootstrap:owner, backup, migrate-legacy-db
```

---

## 7. PRIVATE PORTAL RULES (hidden from the public)

The portal exists only for the owner, staff, and authorities. Nobody visiting the public website should ever learn it exists.

1. **Secret base path.** Portal is mounted at `PORTAL_BASE_PATH` from env (a long random slug, e.g. `/p-8f3k2x9q`). Delete the fixed `/portal` route. Requests to `/portal`, `/admin`, `/login`, `/dashboard` and similar guessable paths return the normal site **404** page.
2. **No references.** The public site has no portal link in header, footer, sitemap, `robots.txt`, HTML comments, JS bundles, or API responses. `robots.txt` must NOT list the portal path (listing reveals it). Instead the portal sends `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` and the meta tag `robots` with the same values.
3. **No install popups on public pages.** Do not register a service worker, do not link a web manifest, do not listen to `beforeinstallprompt`, do not show notification-permission prompts, cookie-style banners that are not legally required, or app-download banners on any public page.
4. **Portal PWA is optional and scoped.** If used, the manifest and service worker are linked and registered only inside the portal layout, scoped to `PORTAL_BASE_PATH`, and only after successful login. No install prompt is ever shown automatically; the Owner can enable it from Settings.
5. **Mobile apps are private.** Do not add App Store / Play Store badges or links to the website. Distribute via: iOS — TestFlight / Apple Business Manager custom app (unlisted); Android — Google Play internal/closed testing track or Managed Google Play private app, plus signed APK link shared only through the portal Settings page (owner-only).
6. **API behaviour.** Unauthenticated API calls return a generic `401` JSON (no hints about routes). Page requests under the portal path without a session show only the login screen at the secret path; every other portal URL returns 404.
7. **Honest note for the owner:** a hidden path is an extra layer, not a replacement for security. Real protection = strong auth, 2-step OTP for the Owner, rate limiting, lockout, audit logs, and RLS.
8. **Brute-force defense:** per-IP and per-account rate limits, progressive lockout, optional IP allow-list for Owner, security alert email on new device login.

---

## 7B. CAMERA, BARCODE & QR SCANNING (shared requirement)

Build ONE reusable scanner module for web (`components/scanner/`) and ONE for mobile.

**Web requirements**
- `getUserMedia` with rear camera preferred (`facingMode: environment`), HTTPS only.
- Use `BarcodeDetector` when available, else `@zxing/browser`. Formats: QR, Code128, Code39, EAN-13, EAN-8, UPC-A, ITF, DataMatrix.
- Features: torch toggle (if supported), tap-to-focus where supported, continuous scan mode, single scan mode, beep + vibration on success, duplicate-scan debounce (1.5 s), manual-entry fallback field, upload-photo-to-decode fallback, clear permission-denied help screen.
- Always stop media tracks on unmount or tab hide. Lazy-load the whole module.
- Component API: `<ScannerSheet mode="single|continuous" formats={[...]} onResult={fn} onClose={fn} />`.

**What gets scanned**
| Use | Behaviour |
|---|---|
| Asset / hardware label | Resolve asset, show details, choose action: Stock IN, Stock OUT, Assign to deployment, Return, Report fault |
| Deployment handover | Scan each item; checklist turns green; mismatches flagged |
| Staff ID card QR | Open verified staff pass (signed token) |
| Venue attendance QR | Check-in/out with GPS verification |
| Invoice / expense bill | Capture photo (and decode QR/barcode if present) to attach to expense |

**Label generation**
- Every asset gets a unique asset tag and a printable label sheet (PDF): Code128 of the asset tag + QR containing a signed short token (HMAC) that resolves the asset through the API. QR must never contain personal data.
- Replace `lib/qrcode.js` pseudo-QR with the real `qrcode` package (HARD-07). Verify with a decode test using `jsqr` or `zxing`.

---

## 7C. EMPLOYEE EXPENSE MODULE (shared requirement)

Goal: the Owner can see **which employee spent how much, on what, for which job, with the bill attached**.

**Categories** (configurable in DB, not hardcoded): Petrol/Fuel, Food, Lodging, Toll, Parking, Local Travel, Train/Bus Ticket, Material Purchase, Repair, Tools, Communication, Other.

**Expense record**
`id, employeeId, jobId?, venueId?, category, amountPaise, gstAmountPaise?, vendorName, billNumber?, billDate, paymentMode (CASH | UPI | CARD | COMPANY_ADVANCE), receiptFiles[], notes, geoLat, geoLng, capturedAt, deviceId, status (DRAFT | SUBMITTED | APPROVED | REJECTED | PAID), approvals[], rejectionReason?, duplicateHash`.

**Petrol claims** add: `odometerStart, odometerEnd, distanceKm, fuelType, litres, ratePerLitre`. Validate `odometerEnd > odometerStart`; compare distance to policy km rate; flag outliers.

**Bill capture**
- Camera capture with edge-crop and auto-compress (target under 400 KB, keep legibility), multiple pages per bill, gallery pick allowed.
- Optional OCR (lazy-loaded `tesseract.js` on web; on-device ML Kit on mobile) only to PRE-FILL amount/date/vendor. The employee must confirm. Never auto-submit OCR output.
- Store files encrypted (AES-256-GCM), private, served only through authorized short-lived URLs.

**Rules and checks**
- Policy table per category: per-claim limit, per-day limit, "receipt required above ₹X", km rate. Over-limit → needs extra approval level.
- Duplicate detection: hash of file + (amount, date, vendor, billNumber) fuzzy match → warn and block exact duplicates.
- Backdated bills beyond N days (config) need a reason.
- Workflow: Employee submits → Supervisor / District Officer approves → Owner final approve (above threshold) → marked Paid (with payment reference) → included in payroll reimbursement.
- Advances: Owner can issue an advance to an employee; expenses settle against it; show balance.
- Offline: mobile saves drafts locally and syncs later with idempotency keys.

**Views and reports**
- Employee: my expenses, status, add expense (camera first), advance balance.
- Approver: pending queue with bill viewer side-by-side, approve / reject with reason, bulk approve.
- Owner dashboard: spend by employee, by category, by job, by month; top spenders; pending amount; policy violations; bill gallery; CSV and PDF export; link to Job P&L so job cost includes expenses.
- Every action writes to the audit hash-chain.

---

## 8. AUDIT FINDING COVERAGE MAP (nothing may be skipped)

Every finding below MUST be closed. The sprint column says where.

| ID | Sev | Short description | Sprint |
|---|---|---|---|
| SEC-03 | Crit | Missing `.gitignore` | 0 |
| SEC-01 | Crit | Unauthenticated backup/restore API | 0 |
| SEC-02 | Crit | `x-user-id` header auth bypass | 0 |
| HARD-02 | Crit | Hardcoded JWT secret fallback / env mismatch | 0 |
| HARD-01 | Crit | Credentials and secrets in README | 0 |
| TEST-01 | Crit | Test runner crash, unawaited async suites | 0 |
| TEST-05 | High | Sprint 11 report claims false pass | 0 |
| CLEAN-04 | Low | `console.log` in routes | 0 |
| TEST-02 | Crit | No CI/CD | 0 |
| TEST-03 | Crit | No Docker config | 0 |
| SEC-04 | High | Unauthenticated inventory list | 0 |
| SPEC-03 | Crit | No PostgreSQL/PostGIS/Prisma/Redis | 1 |
| BE-01 | Crit | Two incompatible backends | 1 |
| BE-02 | Crit | In-memory state lost on restart | 1 |
| BE-03 | High | Invoice counter resets on restart | 1 |
| BE-04 | High | Seed account hash collision | 1 |
| BE-05 | Med | No pagination | 1 |
| HARD-08 | Med | Hardcoded GSTIN/PAN | 1 |
| HARD-06 | High | Wrong proprietor name on certificates | 1 |
| SPEC-05 | High | Owner 2-step email OTP missing | 2 |
| SEC-05 | High | Plaintext temp PINs (use Argon2id) | 2 |
| SEC-06 | High | KYC files unencrypted | 2 |
| SEC-07 | High | Razorpay amount not verified | 2 |
| SEC-08 | Med | Webhook secret bypass, timing attack | 2 |
| UX-01 | High | Portal dark-locked, light mode broken | 3 |
| UX-02 | Med | Forms lack validation/a11y | 3, 4 |
| UX-03 | Med | No skeletons / empty states | 3 |
| SPEC-08 | Med | i18n not connected | 3 |
| FE-05 | Med | Raw `<img>` instead of `next/image` | 4 |
| CLEAN-03 | Med | Single-letter props/vars | 3, 4 |
| FE-01 | Crit | 3D scene on every page | 4 |
| FE-02 | High | Three.js GPU leak | 4 |
| FE-03 | High | Monolithic PackageBuilder | 4 |
| FE-04 | Med | Static three import | 4 |
| HARD-07 | High | Fake QR generator | 4 (library), 5 (labels) |
| CLEAN-01 | High | Dead `lib/store.js` | 4 |
| CLEAN-02 | Med | 4× Haversine | 4 |
| SPEC-01 | Crit | Command Hub UI missing | 5 |
| SPEC-02 | High | F2–F12 ribbon / Ctrl+K palette missing | 5 |
| SPEC-07 | Crit | Modules 3–13 UI missing | 5, 6, 7 |
| SPEC-06 | High | Gate: live camera, KYC, bank details | 6 |
| HARD-03 | High | Fake CCTV feeds | 7 |
| HARD-04 | High | Sine-wave telemetry | 7 |
| HARD-05 | Med | Synthetic FPS profiler | 7 |
| SPEC-04 | Crit | Flutter mobile apps missing | 8, 9 |
| TEST-04 | High | No frontend tests | 3 (setup), 4–10 (coverage) |

New requirements (not in audit, mandatory): hidden portal (S3), scanner module (S5), expense module (S6), mobile apps (S8–9), full design system (S3).

---

## 9. EXECUTION PROTOCOL (how you work every sprint)

1. **Read** the sprint section in `01_SPRINT_PLAN.md`. Re-open the findings it covers.
2. **Plan** in `docs/sprints/SPRINT_N_PLAN.md`: tasks, files to touch, risks. Keep it short.
3. **Branch**: `sprint/N-short-name`. Small commits with clear messages (`fix(auth): verify JWT in backup route`).
4. **Implement** task by task. After each task run lint + related tests.
5. **Write tests** with the code, not after.
6. **Run all gates** (Section 5). Fix until green.
7. **Verify manually** what tests cannot (UI in light AND dark, mobile width 360 px, keyboard-only, camera permission denied).
8. **Report** in `docs/reports/SPRINT_N_REPORT.md` with real command outputs.
9. **Self-check**: re-read the sprint checklist and the coverage map. Any gap → fix now or list as OPEN ITEM.
10. **Stop.** Do not start the next sprint until told.

### Forbidden shortcuts
- Do not delete or weaken a failing test to make it pass.
- Do not use `any`, `@ts-ignore`, `eslint-disable` to hide problems (allow only with a written reason in DECISIONS.md).
- Do not stub an API that "will be done later".
- Do not copy secrets from `.env.local` into any tracked file.
- Do not rewrite unrelated working code.

### Data migration rule
Existing data in `data/db.json` and `data/storage/` must be migrated by an idempotent script (`scripts/migrate-legacy-db`) with a dry-run mode and a verified backup first. Never lose a booking, invoice, or KYC file.

---

## 10. FINAL DEFINITION OF DONE (after Sprint 10)

- Every finding in Section 8 closed with a test or evidence.
- Public website: fast, accessible, light/dark, Glassdoor-style trust UI, zero portal traces, zero install popups.
- Portal: all PRD modules working with real data, hidden path, light/dark, EN/HI/BN.
- Scanner works on web and mobile for assets, deployments, ID, attendance, bills.
- Expense module complete with bills, approvals, reports.
- iOS and Android apps built, signed, privately distributed.
- CI green, Docker up with one command, backups and restore tested.
- Re-run the original audit prompt: result must show zero Critical and zero High findings.
