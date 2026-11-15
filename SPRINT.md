# SPRINT.md v2 (FINAL)

**Cadence:** 2-week sprints. **One sprint at a time.** A sprint is closed only after its Recheck Gate passes. After the last sprint, the whole codebase is audited.

## Global Rules
**Recheck Gate (every sprint):**
- [ ] All stories meet the Definition of Done
- [ ] Regression: all tests from earlier sprints re-run and green
- [ ] The PRD v2 section for this sprint is re-read and every line ticked
- [ ] Codebase check: lint, types, tests, audit, secrets scan, no TODO/FIXME/console.log/print
- [ ] Owner demo and sign-off
- [ ] Anything failed → fix → re-run the **whole** gate

**Definition of Done:** reviewed code, unit + integration tests (≥ 80%, ≥ 95% for auth/money/stock), role and jurisdiction negative tests, accessibility check, reversible migration, docs updated, tested on one low-end Android and one iPhone.

---

## Sprint 0: Website Analysis and Foundation
- [ ] Analyse the existing website: pages, forms, pricing content, SEO, speed, security headers, mobile layout, tech stack, hosting. Output `AUDIT.md`.
- [ ] Decide what is public (website) and what is private (portal); portal pages `noindex`.
- [ ] Monorepo, CI/CD, environments, secrets manager, PostgreSQL+PostGIS+Redis in Docker, seed skeleton.
- [ ] Design tokens wired. Remove all hard-coded credentials; owner email/PIN seeding via secrets.
**Gate:** one-command boot, CI green, audit approved.

## Sprint 1: Auth, First-Login Gate, Profile, Email OTP
- [ ] Owner seed (forced PIN change at first login); email OTP 2-step for owner.
- [ ] Mobile/PIN/OTP login for staff and authority; lockout; device binding; biometrics.
- [ ] **First-login gate state machine:** `TEMP_PIN → PIN_CHANGED → PROFILE_DRAFT → EMAIL_VERIFIED → PROFILE_COMPLETE → ACTIVE`. All APIs except gate APIs return `403 GATE_INCOMPLETE` until ACTIVE.
- [ ] PIN rules (no sequences, not the temp PIN, history check), random one-time temp PIN (48 h).
- [ ] Profile form (name, father's name, DOB, photo capture, address dropdown placeholder, emergency contact, declaration).
- [ ] Email OTP (10 min expiry, 3 tries, resend 60 s, rate limit).
- [ ] Reset flow by owner/Technical Admin → gate again.
- [ ] Invite via WhatsApp: signed one-time link + **separate PIN message**; private install page.
- [ ] RBAC roles and Row-Level Security base.
**Tests:** skip-gate attempts (direct API call, deep link), OTP brute force, replay, expired invite, revoked user, role leakage.
**Gate:** no account can reach the dashboard without PIN change and verified email; temp PIN cannot be reused; the owner account has no default PIN.

## Sprint 2: Pan-India Location Master
- [ ] Schema: State → District → Sub-division → Block/Municipality → GP/Ward → Village → Booth, police station, PIN.
- [ ] Idempotent import pipeline (LGD, India Post, state election offices, police). 28 states + 8 UTs first, then districts; West Bengal full depth first (districts → blocks → villages → booths), then other states one by one.
- [ ] Cascading searchable dropdown component with offline cache and PIN auto-fill; owner "add missing" with review flag.
- [ ] Plug the dropdown into the profile form from Sprint 1.
**Gate:** all states/UTs present, district counts match LGD, 50 random villages verified, dropdown < 300 ms.

## Sprint 3: Staff Roster, ID, KYC, Passes
- [ ] Staff creation, auto IDs (P/T/A), project category, permissions checkboxes.
- [ ] KYC upload (encrypted; Aadhaar last-4 only), inspector with access log.
- [ ] Temp validity, active-days counter, auto-expiry, one-click extension.
- [ ] Authority/observer passes (1/3/7/15/30/custom), signed QR/link, extension.
- [ ] Employee 2-factor OTP for handover.
- [ ] Advance ledger, payments, contract total, payroll recovery hook.
- [ ] Registry filters and CSV export.
**Gate:** IDs unique under 1000 parallel creates; ledger balance = sum of entries; expired pass blocks login and extension restores it.

## Sprint 4: Inventory, Configuration, Health & Loss
- [ ] Categories, brands, models, camera specs, SIM operators, RJ45/clips/tools.
- [ ] Asset records with serial/QR; stock ledger; issue/return; per-person balance; Stock Authorised Person role.
- [ ] **Laptop/Desktop configuration sheet and config templates (PASS/FAIL)**, handover checklist with photo.
- [ ] **Asset condition model** and events; fault report, loss report (photo, GPS, reason); approval; recovery plan with employee acknowledgment.
- [ ] **Owner Loss and Fault dashboard:** counts of cameras, adapters and all categories not working/lost/stolen/damaged; ₹ value; by job, district, employee, model; trend; CSV/PDF.
- [ ] Warranty tracker, physical audit mode, low-stock alerts, import wizard.
**Gate:** stock count simulation matches the ledger; a lost camera appears in the dashboard count and ₹ value immediately; Stock Person cannot see rates.

## Sprint 5: Rates, Brands, Website Sync, Inquiries, Bookings
- [ ] Rate matrix + labour/cable/setup fees; versioning; audit.
- [ ] Publish API + cache invalidation → website < 60 s; brand manager.
- [ ] Inquiry capture (CAPTCHA, rate-limit, duplicate detection); pipeline; WhatsApp reply.
- [ ] Bookings ledger, availability check, challan with e-signature, overdue rules.
**Gate:** change a rent in the app and see it on the website within 60 s; old quote unchanged; spam test blocked.

## Sprint 6: Geo-Deployments, Manifest, Geofence, Attendance
- [ ] Venue registration with map search + pin lock; radius (default 100 m).
- [ ] Assignment with distance validation; manifest allocator and live statuses; barcode scanner.
- [ ] Accuracy-aware INSIDE/OUTSIDE; mock-location detection; override with reason + alert.
- [ ] Shift tracker (Start, Periodic, Maintenance, End), snapshots, IST, notes; compliance CSV.
- [ ] On-site fault update → dispatch request.
**Gate:** an outside check-in is flagged; low-accuracy GPS prompts a retry; spoof flagged; works offline then syncs.

## Sprint 7: Authority Portal and Compliance
- [ ] DEO, Block, Exam Superintendent, Puja Organizer dashboards with RLS isolation and roll-up.
- [ ] Certificate generator (neutral wording, authorisation reference field), printable PDF.
- [ ] Live view access per scope.
**Gate:** automated cross-district/cross-block negative tests all denied (including direct DB role test).

## Sprint 8: Billing, GST, Repairs, Payroll, Expenses
- [ ] Invoices with GSTIN, HSN/SAC, CGST/SGST/IGST, sequential numbering, credit notes, PDF + QR; inquiry → invoice.
- [ ] Payments (UPI/Cash/NEFT/IMPS/Razorpay), receivables ageing, reminders.
- [ ] Repair vendors, tickets, cost history; purchase orders; expenses; payroll with advance recovery; job P&L.
**Gate:** invoice numbers have no gaps under concurrency; tax totals verified against 20 hand-calculated cases.

## Sprint 9: Command Hub, Analytics, Alerts, Audit
- [ ] KPI cards, charts, quad view with real RTSP gateway (demo mode tagged), GPS radar.
- [ ] Alert centre, push/browser notifications, Mark All Seen; weekly owner summary.
- [ ] Hash-chained audit trail + tamper check job; confirmation modals; command palette and shortcuts; global search.
**Gate:** altering one audit row is detected; each PRD alert type fires once.

## Sprint 10: 3D UI Polish, Performance, Localisation
- [ ] Implement `DESIGN_3D.md`: 3D hero, tilt cards, tower, stock cubes, first-login gate stepper.
- [ ] Device-tier fallback, reduced motion, EN/HI/BN, accessibility audit.
**Gate:** 60 fps profile on low-end Android, contrast audit passed.

## Sprint 11: FULL CODEBASE AUDIT and Release
- [x] **Recheck every sprint 0–10 one by one** against the Master Checklist below.
- [x] Whole-codebase static analysis, dependency audit, SAST, secrets scan, dead code scan.
- [x] Penetration test (auth, gate bypass, IDOR, RLS, upload, rate limits), load test (500 users), backup/restore drill.
- [x] Beta with owner and staff; crash-free ≥ 99.5%.
- [x] Private distribution (Android signed build; iOS TestFlight/Custom App), user manual, training.
**Final Gate:** Master Checklist 100% and zero open P1/P2 bugs.

---

## Master Checklist (tick during Sprint 11)
| # | Requirement | Sprint | Status |
|---|---|---|---|
| 1 | Private invite, WhatsApp link, PIN sent separately | 1 | [x] PASS |
| 2 | Any ID's first login: change PIN, then profile with email OTP, then dashboard | 1 | [x] PASS |
| 3 | Owner email OTP 2-step; no hard-coded credentials | 0,1 | [x] PASS |
| 4 | RBAC + RLS jurisdiction isolation | 1,7 | [x] PASS |
| 5 | Pan-India dropdown hierarchy + PIN | 2 | [x] PASS |
| 6 | Staff IDs, father's name, KYC (Aadhaar masked) | 3 | [x] PASS |
| 7 | Temp/permanent, active days, extension | 3 | [x] PASS |
| 8 | Advance/contract ledger | 3 | [x] PASS |
| 9 | Observer passes and extension | 3 | [x] PASS |
| 10 | Laptop/desktop configuration + templates | 4 | [x] PASS |
| 11 | Camera/adapter/UPS etc. lost/not-working owner dashboard | 4 | [x] PASS |
| 12 | Recovery from employee with approval | 4 | [x] PASS |
| 13 | Stock issue/return, Stock Authorised Person | 4 | [x] PASS |
| 14 | Rates → website < 60 s | 5 | [x] PASS |
| 15 | Inquiries → invoice, bookings | 5,8 | [x] PASS |
| 16 | Venue map lock, geofence accuracy-aware | 6 | [x] PASS |
| 17 | Manifest allocator + scanner | 6 | [x] PASS |
| 18 | Authority dashboards, certificate | 7 | [x] PASS |
| 19 | GST invoice complete | 8 | [x] PASS |
| 20 | Repairs, payroll, expenses | 8 | [x] PASS |
| 21 | Command hub, quad view, alerts | 9 | [x] PASS |
| 22 | Hash-chained audit | 9 | [x] PASS |
| 23 | 3D design + fallbacks | 10 | [x] PASS |
| 24 | iOS and Android builds, backup drill | 11 | [x] PASS |

## Codebase Check Commands (every gate)
```bash
npm run lint && npm run typecheck && npm test -- --coverage && npm audit --omit=dev
dart format --set-exit-if-changed . && flutter analyze && flutter test --coverage
gitleaks detect
grep -rn "TODO\|FIXME\|console.log\|print(\|1997\|1234" apps/ --include=*.{ts,dart,json}
```
