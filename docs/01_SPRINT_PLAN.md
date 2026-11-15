# 01 — SPRINT PLAN (Sprint 0 → Sprint 10)

Read `00_MASTER_PROMPT.md` first. All global rules R1–R12 apply to every sprint.
Run one sprint at a time. Each sprint ends with: all gates green + `docs/reports/SPRINT_N_REPORT.md`.

| Sprint | Name | Main outcome |
|---|---|---|
| 0 | Stabilize & Lock Down | Safe, testable, CI-ready repo; critical holes closed |
| 1 | Data Layer | PostgreSQL + Prisma + RLS, one backend, no in-memory state |
| 2 | Auth & Security Hardening | Argon2id, owner OTP, encrypted files, safe payments |
| 3 | Design System & App Shell | Tokens, light/dark, components, i18n, hidden portal shell |
| 4 | Public Website Rebuild | Fast, Glassdoor-style trust UI, lazy loading, clean code |
| 5 | Portal Core + Scanner | Command Hub, ribbon/palette, inventory, deployments, camera + barcode |
| 6 | Staff, Gate, Attendance, Expenses | KYC camera gate, attendance, full expense module |
| 7 | Portal Business Modules | Inquiries, bookings, rates, billing/GST, loss, audit, alerts, live feeds |
| 8 | Mobile App (Flutter) Core | Login, scan, expenses, attendance, offline sync |
| 9 | Mobile Complete + Private Distribution | Deployments, push, hardening, signed builds, private release |
| 10 | QA, Performance, Release | Full tests, accessibility, perf, re-audit, docs, go-live |

---

## SPRINT 0 — Stabilize & Lock Down

**Goal:** stop the bleeding. No new features.

**Tasks**
1. Create a safety tag `pre-rebuild` and a full backup of `data/` (copy outside repo).
2. Create `.gitignore` (SEC-03): `node_modules/`, `.next/`, `.env*` (keep `.env.example`), `data/`, `*.log`, `coverage/`, `playwright-report/`, `mobile/build/`, `.dart_tool/`, OS files. If `.env.local` or `data/` was ever committed, remove from git history/index and **rotate every secret**.
3. Remove all credentials, PINs, phone numbers, and `AUTH_SECRET` values from `README.md` (HARD-01). Document bootstrap instead.
4. Create `lib/config/env.ts`: validate env with zod at startup; crash in production if required vars are missing. Use **one** secret name (`AUTH_SECRET`). Remove the hardcoded fallback in `jwt-session.js` (HARD-02). Update `.env.example` with every variable, no real values.
5. Create `lib/auth/require-auth.ts` helper: `requireAuth(request, { roles })` returns the verified actor or a ready 401/403 response.
6. Lock `/api/v1/admin/backup` to Owner only (SEC-01). Audit-log every call.
7. Remove every `x-user-id` read (SEC-02): billing invoices, payroll, purchase-orders, repairs; deployments venues, manifest; authority certificate. Use `requireAuth`. Search the whole repo to confirm none remain.
8. Add auth guard to `/api/v1/inventory/assets` (SEC-04). Grep all `app/api` routes and produce `docs/API_AUTH_MATRIX.md` listing every route, method, required role. Any unprotected non-public route is a defect.
9. Fix tests (TEST-01): top-level `await` in all suites; make `run-all-tests.js` run suites sequentially and await each; give each suite isolated state reset. `npm test` must be green.
10. Remove production `console.log` (CLEAN-04); add `lib/logging/logger.ts` (levels, redaction of secrets/PII, JSON in production).
11. Add `eslint`, `prettier`, `typecheck` (tsconfig with `allowJs`), `lint-staged`, `husky`.
12. Add `.github/workflows/ci.yml` (TEST-02): install, lint, typecheck, test, build, dependency audit on PR and main.
13. Add `Dockerfile` (multi-stage, standalone Next.js, non-root user) and `docker-compose.yml` with app only for now (DB in Sprint 1) (TEST-03).
14. Rewrite `docs/reports/SPRINT_11_REPORT.md` truthfully (TEST-05).
15. Add security headers in `next.config` (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy with camera self for portal only).

**Acceptance**
- `npm test`, lint, build all pass in CI.
- Anonymous requests to every protected route return 401; wrong role returns 403 (tests prove it).
- Repo search finds no `x-user-id`, no hardcoded secret strings, no `console.log`.
- `docs/API_AUTH_MATRIX.md` exists and is accurate.

---

## SPRINT 1 — Data Layer

**Goal:** one real database, nothing in memory.

**Tasks**
1. Add `prisma`, `@prisma/client`, PostgreSQL 16 + PostGIS and Redis to `docker-compose.yml` with health checks and volumes (SPEC-03).
2. Design the schema from PRD (users, roles, jurisdictions, staff + KYC, assets, stock ledger, venues, deployments, manifests, bookings, inquiries, rate matrix, invoices + payments, purchase orders, repairs, payroll, attendance, expenses, expense policies, advances, audit chain, alerts, files, device sessions, company profile, system settings). Money = `Int` paise. Add indexes for every foreign key and common filter.
3. Write migrations (no seed). Add RLS policies for jurisdiction and role scoping; set `app.current_user` / role per request inside a transaction wrapper.
4. Replace every in-memory `Map`/array store (BE-02 list: user-store, stock-ledger, venue-registry, invoice-service, job-pl-payroll, bookings-ledger, inquiry-pipeline, staff-store, hash-chain) with repository modules in `lib/db/repositories/`. Keep business logic separate from storage.
5. Unify legacy `lib/server.js` + `data/db.json` routes (`/api/public`, `/api/pay`, `/api/callback`) into the same repositories (BE-01). Delete `lib/server.js` after migration.
6. Write `scripts/migrate-legacy-db` (idempotent, dry-run, report counts) for `db.json` and `data/storage` files.
7. Persistent invoice numbering with a DB sequence per financial year, gap-free, transactional (BE-03).
8. Replace the seed DEO/Technician hash collision: remove seeding entirely; add `npm run bootstrap:owner` CLI (BE-04, R2).
9. Move company profile (name, proprietor Gopal Chakraborty, GSTIN, PAN, address, email, phone) into one DB record + env fallback; update gst-engine and compliance certificate to read it (HARD-08, HARD-06).
10. Add pagination (`page`, `limit` max 100, `sort`, `q`) to every list API; return `{ items, page, pageSize, totalCount, totalPages }` (BE-05).
11. Persist the audit hash-chain in DB with a verify function; add nightly verify job.
12. Backup/restore script using `pg_dump`; tested restore into a clean DB.

**Acceptance**
- Restarting the server loses nothing (test: create data, restart, read).
- Invoice numbers never repeat after restart (test).
- RLS test: user from district A cannot read district B rows even with raw SQL through the app role.
- No `new Map()` or module-level arrays holding business data (`check:hygiene` rule).
- Legacy data migrated with counts matching.

---

## SPRINT 2 — Auth & Security Hardening

**Tasks**
1. Hash all PINs with **Argon2id**; remove `tempPin` plaintext; store only hash + salt/params; forced PIN change on first login; PIN policy (no sequences, no repeats, blocklist) (SEC-05).
2. Owner login: email + PIN, then email OTP (6 digits, 5-minute expiry, 3 attempts, hashed OTP in DB/Redis) before tokens are issued (SPEC-05). Email via SMTP config from env; log delivery failures without leaking codes.
3. Short-lived access token (15 min) + rotating refresh token (reuse detection → revoke family). Token blacklist in Redis. Device sessions list; Owner can revoke a device.
4. Rate limit login, OTP, upload, and public form endpoints (Redis). Progressive lockout. Generic error messages (no user enumeration).
5. Encrypt KYC and expense files with AES-256-GCM using `STORAGE_ENCRYPTION_KEY` (envelope: per-file data key); decrypt only when streaming to authorized users; short-lived signed URLs (SEC-06). Validate MIME by magic bytes, size limits, strip EXIF GPS from images except where policy needs it, virus-scan hook.
6. Razorpay: fetch the payment by id from Razorpay, compare amount and order, record the real captured amount, handle partial payments; idempotency key; webhook requires secret (fail closed) and uses `timingSafeEqual` (SEC-07, SEC-08).
7. Central input validation with zod on every route; central error handler that never leaks stack traces.
8. Add CSRF protection for cookie-based flows, strict CORS, secure/HttpOnly/SameSite cookies.
9. Audit-log all auth events and permission denials.
10. Dependency audit; pin versions; add Dependabot config.

**Acceptance**
- Tests: wrong PIN lockout, OTP expiry and reuse, refresh reuse revokes family, tampered JWT rejected, KYC file on disk is not readable as image, Razorpay ₹1 payment cannot clear ₹1,00,000 invoice, webhook without secret returns 401.

---

## SPRINT 3 — Design System & App Shell

**Goal:** one design language, light + dark, perfect visibility. Follow `02_DESIGN_SYSTEM.md`.

**Tasks**
1. Implement tokens (`styles/tokens.css`): color, type, spacing, radius, shadow, motion, z-index; light, dark, and `system` mode with no flash on load (inline script sets `data-theme` before paint). Persist choice (localStorage on public, user profile in portal).
2. Remove all inline hex colors; replace with tokens (UX-01). Add ESLint rule / grep check to block raw hex in components.
3. Build `components/ui`: Button, IconButton, Input, Textarea, Select, Combobox, Checkbox, Radio, Switch, DatePicker, PhoneInput, MoneyInput, FileDrop, Badge, Chip, Card, Table (sortable, sticky header, virtualized option), Tabs, Modal, Drawer, Toast, Tooltip, Skeleton, EmptyState, ErrorState, Pagination, Breadcrumb, Stepper, Avatar, Stat/KPI card, Sparkline, CommandPalette. Rename all single-letter props (CLEAN-03). Document each in a Storybook-style `/docs/components.md` (or real Storybook if time allows).
4. Forms: shared `Field` wrapper with label, hint, error, `aria-invalid`, `aria-describedby`, validation on blur (UX-02).
5. Skeleton loaders and illustrated (inline SVG, token-colored) empty/error states (UX-03).
6. i18n: `I18nProvider`, `t()`, language switcher (EN/HI/BN), fonts for each script; replace hardcoded strings in shared components (SPEC-08). Persist language.
7. Hidden portal shell: `PORTAL_BASE_PATH` middleware, 404 for guessable paths, noindex headers, portal-only layout with sidebar, top bar, theme and language switches (Master Prompt §7). Remove any public reference to the portal.
8. Public-site cleanliness check: script `scripts/check-public-clean.mjs` crawls the built public pages and fails if it finds the portal path, "install", manifest link, service worker registration, or app store links.
9. Test setup (TEST-04): Vitest + RTL + jest-axe; Playwright config; contrast test `npm run test:contrast` computing ratios for all token pairs in both themes.

**Acceptance**
- Contrast test passes for every text/background and UI/border pair in both themes.
- Toggle theme on every existing page: no unreadable text, no leftover dark-only blocks.
- Crawl check passes (no portal traces, no install prompts).
- Keyboard navigation and visible focus ring on every component.

---

## SPRINT 4 — Public Website Rebuild

**Goal:** professional, trustworthy, fast marketing site (Glassdoor-style trust and search patterns + Stripe-style clarity).

**Tasks**
1. Pages: Home, Services (CCTV install, AMC, election/event surveillance, networking, access control), Packages (estimator), Live demo (real, privacy-safe), Projects/Trust (client logos only if real, certifications, GST/registration info from company profile), About, Contact, Booking, Privacy, Terms, 404.
2. Home hero: clear promise, two CTAs (Get Estimate, Book Site Visit), trust strip (years, installs, districts — values come from DB/config, never invented), service cards, how-it-works steps, FAQ accordion, contact card.
3. Glassdoor-style patterns where they fit: prominent search/filter bar for services and packages, "compare packages" cards, verified-badge style trust chips, review/testimonial cards **only from real stored testimonials** (admin-managed; empty section hidden if none).
4. 3D: hero scene only on Home, lazy-loaded via `next/dynamic` after first paint, gated by device tier (real FPS measure with `requestAnimationFrame`, remove synthetic benchmark — HARD-05 prep) and `prefers-reduced-motion`; static image fallback; full dispose on unmount (FE-01, FE-02, FE-04). Remove Scene from root layout.
5. Refactor `PackageBuilder` into small components + `usePackageEstimate` hook with `useMemo`; split-view layout (steps left, sticky price summary right with GST breakdown) (FE-03).
6. Booking: 4-step wizard (Event/Site → Package → Location & Date → Advance payment). Real-time validation, phone mask, date constraints from real availability, Razorpay checkout using the fixed verify flow. Booking lands in DB and the portal.
7. Replace `<img>` with `next/image` (FE-05); responsive sizes; AVIF/WebP.
8. Replace `lib/qrcode.js` with the `qrcode` package; add decode test (HARD-07).
9. Delete `lib/store.js` (CLEAN-01), delete `lib/geo.js`, create single `lib/geo/distance.ts` (CLEAN-02). Rename cryptic variables in BookingForm and UI (CLEAN-03).
10. SEO: metadata, Open Graph, JSON-LD LocalBusiness (from company profile), `sitemap.xml` (public pages only), `robots.txt` (allow public pages only; never mention the portal).
11. Public staff verification page `/verify/id/[empId]` redesigned as a wallet-style pass with real QR and verified timestamp (privacy-minimal data).
12. Component tests for PackageBuilder, BookingForm, SiteHeader; e2e for booking happy path.
13. 3D background on every public page exactly per `03_3D_BACKGROUND.md` (replaces item 4 above where they differ; portal gets static backdrop only).
14. Brand, fonts, glass panels, and page recipes per `04_BRAND_TYPOGRAPHY_STYLE.md`.
15. Welcome intro ("Welcome to Dream Solutions", 3D, skippable, once per session) per `05_WELCOME_INTRO.md`, plus Owner setting in the portal.

**Acceptance**
- Lighthouse: Performance ≥ 85 mobile, Accessibility ≥ 95, SEO ≥ 95.
- No Three.js in the JS of any route except Home (bundle analysis proof).
- Light and dark both pass contrast; 360 px layout has no horizontal scroll.
- Public-clean crawl still passes.

---

## SPRINT 5 — Portal Core + Scanner

**Tasks**
1. Portal layout: collapsible sidebar, top bar (search, command palette trigger, theme, language, notifications, profile), breadcrumbs, responsive (drawer on mobile).
2. Navigation and keyboard: `Ctrl+K` command palette, `Alt+2…Alt+0` and the F2–F12 ribbon per PRD mapping (Deployments, Manifest, Stock, Roster, Inquiries, Bookings, Rates, Billing, Attendance, Audit); show shortcut hints; avoid hijacking browser keys (SPEC-02).
3. Executive Command Hub (SPEC-01): KPI cards (New Bookings, Stock, Units Deployed, Revenue, Balance Due, Unseen Alerts, Pending Expenses), trend sparklines from real aggregates, 24-hour telemetry chart from **real stored health pings** (no formulas), district distribution map/list from real data, alert feed. Empty state when no data.
3b. 3D hub (`SurveillanceHub3D`) optional, lazy, only on desktop high tier, disposable.
4. Scanner module (Master Prompt §7B): `ScannerSheet`, hooks `useCamera`, `useBarcodeDetector`, torch, fallbacks, tests with mocked media devices.
5. Inventory & Stock (Module 4): asset list (filter, search, pagination), asset detail, create/edit, stock IN/OUT ledger, low-stock alerts, asset tag generation, **label sheet PDF** with Code128 + signed QR, scan-to-find, scan-to-move.
6. Deployments & Venues (Modules 3, 4.x): venue registry with map (lazy), geofence, deployment creation, manifest checklist via **continuous scan** handover and return, mismatch alerts, CSV export.
7. Laptop Config Sheet (4.3) UI, Loss & Fault dashboard (4.6) UI with repair and PO links.
8. Shared data-table pattern with saved filters and export.
9. Tests: unit for scanner hooks; component tests; e2e: scan asset → stock out → deployment manifest complete.

**Acceptance**
- Camera denied → clear help + manual entry works.
- Torch/duplicate-debounce tested; tracks stopped on close (test).
- Every KPI number traces to a DB query (document in `docs/KPI_SOURCES.md`).

---

## SPRINT 6 — Staff, First-Login Gate, Attendance, Expenses

**Tasks**
1. First-Login Gate (SPEC-06): steps — Set new PIN → Profile → **Live selfie** (getUserMedia, face-in-frame guide, retake) → KYC (Aadhaar masked, Voter ID, DL, PAN; document photo capture/upload) → Bank/UPI details (validated IFSC/UPI) → Consent → Done. Encrypted storage; resume where left off; light/dark; i18n.
2. Staff Roster & KYC (Module 5): list, profile, KYC viewer (masked by default, reveal is audit-logged, role-limited), ID card generator (real QR, from company profile), deactivate.
3. Attendance (Module 10): check-in/out by QR + GPS geofence + selfie option; manual correction with approval; daily/monthly views; late/absent rules from config; export.
4. **Expense module** exactly per Master Prompt §7C:
   - DB tables, policies, categories admin UI, advances.
   - Employee: add expense (camera first, multi-page bill, OCR prefill optional, confirm), list, status, advance balance.
   - Approver queue with bill viewer, approve/reject, bulk.
   - Owner dashboard: by employee / category / job / month, top spenders, violations, bill gallery, CSV + PDF export.
   - Petrol claim with odometer, distance, litres; policy km-rate check.
   - Duplicate detection, limits, backdate rule.
   - Link to Job P&L and payroll reimbursement.
   - Notifications (in-app + optional email) on submit/approve/reject.
5. Tests: policy engine unit tests (limits, duplicates, petrol), API permission tests (employee sees only own), e2e: submit petrol bill → supervisor approves → owner sees in dashboard.

**Acceptance**
- Employee cannot see or edit another employee's expense (API test).
- Bill images are encrypted at rest and only fetched via authorized URL.
- Total in dashboard equals sum of approved + paid records (reconciliation test).

---

## SPRINT 7 — Portal Business Modules

**Tasks**
1. Inquiry Pipeline (Module 6): kanban + table, status flow, assignment, follow-up reminders, convert to booking.
2. Customer Bookings (Module 7): ledger, payments, advance/balance, calendar view, availability.
3. Rate Matrix (Module 8): editable rates by region/service, versioning, effective dates; estimator reads from it.
4. Billing & GST (Module 9): invoices (real sequence), credit notes, GST engine from company profile, PDF with real QR, payments list, purchase orders, repairs, payroll runs (including expense reimbursement lines), Job P&L.
5. Audit & Alerts (Module 11): hash-chain verifier UI, filterable audit log, alert center with severity and acknowledge.
6. Authority-scoped dashboards (Module 13): role + jurisdiction views, compliance certificate generator using company profile.
7. **Live feeds** (HARD-03, HARD-04): real camera registry (RTSP→HLS/WebRTC gateway config from env/DB), HLS player lazy-loaded, 1×1 / 2×2 / 4×4 grid, timecode HUD, focus drawer, connection status. Telemetry from real health checks collected by a worker (bandwidth, ping, uptime) stored in DB. No static JPEG feeds, no formulas. If no cameras are registered, show an empty state with "Register camera".
8. Remove synthetic benchmark; implement real FPS measurement helper (HARD-05).
9. i18n coverage for all portal screens (EN/HI/BN).
10. Tests: GST math (rounding, intra/inter-state), payment partials, role/jurisdiction matrix, e2e for inquiry→booking→invoice→payment.

**Acceptance**
- Every module in PRD §3–§13 has a working UI mapped in `docs/PRD_COVERAGE.md` (module → route → API → test).
- No fabricated metrics anywhere (grep for `Math.sin`, `Math.random` in runtime code = zero).

---

## SPRINT 8 — Mobile App (Flutter) Core

**Tasks**
1. Create `/mobile` Flutter project (iOS + Android). Flavors: `dev`, `prod`. App id from config. API base URL from build-time define, never in source.
2. Architecture: feature-first folders, Riverpod, go_router, dio with interceptors (auth refresh, retry, idempotency keys), typed models, error mapping. Design tokens mirrored from `02_DESIGN_SYSTEM.md` (light + dark + system).
3. Auth: PIN login, owner OTP step, forced PIN change, biometric unlock (local_auth) after first login, secure token storage (`flutter_secure_storage`), auto-lock, jailbreak/root warning, screenshot blocking on sensitive screens (Android `FLAG_SECURE`, iOS secure overlay).
4. Scanner: `mobile_scanner` — QR + barcodes, torch, continuous mode, haptic, manual entry fallback; same flows as web (asset lookup, stock move, handover).
5. Expenses: camera capture (multi-page, crop, compress), on-device OCR prefill (ML Kit) with confirm, petrol odometer form, drafts saved offline, submit queue with sync status, my-expenses list, advance balance.
6. Attendance: QR + GPS + selfie check-in/out, offline queue.
7. Offline engine: `drift` SQLite, outbox pattern, idempotent sync, conflict rules, background sync (workmanager / BGTaskScheduler).
8. i18n EN/HI/BN; large-text and screen-reader support; branded splash animation per `05_WELCOME_INTRO.md` §9.
9. Tests: unit (policy mirrors, outbox), widget tests, one `integration_test` per core flow.

**Acceptance**
- Airplane-mode test: create expense + attendance offline, reconnect, both sync once (no duplicates).
- `flutter analyze` clean; no hardcoded URLs or keys.

---

## SPRINT 9 — Mobile Complete + Private Distribution

**Tasks**
1. Deployments & manifest on mobile: my assignments, venue map, navigate, handover/return scan checklist, issue/fault report with photos.
2. Approvals on mobile for supervisors/owner (expenses with bill viewer).
3. Staff pass (own ID card with signed QR), notifications inbox.
4. Push notifications (FCM + APNs) with server-side sender; permission asked **inside the app after login**, with a clear reason screen (never on first launch before login).
5. Security: certificate pinning, encrypted local DB, wipe on logout/remote revoke, session revoke from portal.
6. Build and signing: Android keystore (secrets in CI secret store), AAB + APK; iOS signing profiles; versioning scheme; release notes.
7. **Private distribution** (Master Prompt §7): TestFlight / Apple Business Manager custom app; Play internal/closed track or Managed Play private app; owner-only "App distribution" page in portal showing current version and signed link. No public store listing, no website mention.
8. CI for mobile: analyze, test, build artifacts.
9. Device matrix testing: small Android (360 px), large Android, iPhone SE size, iPhone Pro Max, tablet; low-end device performance pass.

**Acceptance**
- Install from private channel works on a clean iOS and Android device and logs in.
- Remote session revoke logs the device out within the token lifetime.
- No App Store/Play link exists on the public website (crawl check).

---

## SPRINT 10 — QA, Performance, Release

**Tasks**
1. Full regression: unit, integration, component, e2e (Playwright on Chromium + WebKit + mobile viewports), Flutter integration tests.
2. Accessibility pass: keyboard-only walk-through of every portal module, screen reader spot checks, `jest-axe` + Lighthouse; fix all serious/critical issues. Verify light and dark on every screen (screenshot review set).
3. Performance: bundle analysis, route budgets, DB query plans (EXPLAIN) for top 20 queries, add missing indexes, cache hot reads in Redis, image and font audit.
4. Security review: re-run the original audit prompt against the new repo; threat-model checklist (auth, RLS, uploads, payments, hidden-portal behaviour); dependency and secret scans; backup/restore drill; disaster-recovery runbook.
5. Hygiene: remove dead code and unused deps (`knip`), confirm zero `console.log`, TODO, FIXME, hex colors, hardcoded URLs.
6. Docs: `README.md` (no secrets), `docs/RUNBOOK.md`, `docs/API.md` (OpenAPI), `docs/DEPLOYMENT.md`, `docs/PRD_COVERAGE.md`, `docs/DECISIONS.md`, user guides for Owner / Supervisor / Technician (EN/HI/BN short versions).
7. Production readiness: environment checklist, monitoring and alerting (uptime, errors, slow queries), log retention, scheduled jobs (audit verify, backups, telemetry rollup, snapshot cleanup).
8. Release: tag `v1.0.0`, changelog, rollback plan.

**Final acceptance**
- Re-audit shows zero Critical and zero High.
- Master Prompt §10 Definition of Done fully ticked with evidence.
- Final report `docs/reports/FINAL_REPORT.md` lists every audit ID with its closing commit/test.
