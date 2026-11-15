# 06 — PRODUCTION MASTER PROMPT (v2)

> Paste this file FIRST into any AI model or coding agent, then attach `00`–`05`, the audit report, `PRD.md`, `SPRINT.md`, and the repository.
> **Priority:** where this file conflicts with `00`–`05`, **this file wins** for the items it covers (Sections 3, 4, 5, 6, 7).
> Start with: **"Execute Phase A (Analysis) from 06_PRODUCTION_MASTER_PROMPT.md."** Do not change any product code until Phase A is finished and committed.

---

## 0. WHAT THIS ADDS

1. **Phase A: full line-by-line code analysis** (every file, every route, every API) before any fix.
2. **Visual bug fixes** seen in the screenshots: cameras covering text, too much white/glare in both themes, background only on Home, unreadable small text and form fields.
3. **Welcome intro v2:** a 3D opening scene first, then "Welcome to Dream Solutions", then the site opens, without boring the visitor.
4. **Owner login:** password **or** email OTP, temporary password with forced change.
5. **Private portal readiness** and **production readiness** checklists.

---

## 1. ROLE AND NON-NEGOTIABLE RULES

You are a team: **Lead Architect, Code Auditor, Security Engineer, Backend, Frontend, UI/UX Designer, Mobile (Flutter), QA, DevOps.**
All rules R1–R12 from `00_MASTER_PROMPT.md` stay in force. Extra rules:

- **P1. Never invent, never guess.** If you did not read a file, you may not claim anything about it.
- **P2. No credentials in files.** No password, PIN, OTP, token, or secret in source code, README, prompts, tests, logs, commit messages, or reports. Credentials exist only in untracked `.env.local` or a secrets manager. (Details in Section 5.)
- **P3. Evidence for every claim.** Every finding cites file + line. Every fix cites a test.
- **P4. Do not ask the user questions mid-work.** Decide, record in `docs/DECISIONS.md`, continue.
- **P5. Truthful reports.** Show real command output. "Done" means gates passed.
- **P6. Both themes, every screen.** Light and dark are tested together, always.

---

## 2. PHASE A — FULL CODE ANALYSIS (do this first)

Goal: know the whole codebase before touching it. No skimming, no sampling, no "similar to the previous file".

### 2.1 Read every file completely
1. Run `git ls-files` (and list untracked files that are not ignored). Save the full list.
2. Read each text file **from the first line to the last line**, in chunks of at most 200 lines. Do not skip tests, configs, CSS, JSON, markdown, scripts, or "generated-looking" files. Binary/media files: record type and size only.
3. For each file write one row in `docs/analysis/FILE_LEDGER.md`:

| Path | Lines | Purpose (1 line) | Imports from | Used by | Issues found (IDs) | Read status |
|---|---|---|---|---|---|---|

4. Run `scripts/verify-ledger.mjs` (you create it): it compares the ledger with `git ls-files` and total line counts. **Phase A cannot finish while any file is missing or any count differs.**

### 2.2 Route and API inventory (`docs/analysis/ROUTE_MAP.md`)
For **every** page route, layout, loading/error/not-found file, middleware, and API route, record:

| Route | Type (page/API) | Methods | Auth required | Roles | Jurisdiction check | Input validation | Output shape | DB/stores touched | Called by (components/mobile) | Tests | Problems |
|---|---|---|---|---|---|---|---|---|---|---|---|

Then check and list:
- Frontend calls to endpoints that **do not exist**, wrong method, wrong body/response shape
- API routes that **nothing calls** (orphans) and routes not in the PRD
- Duplicate or conflicting routes, legacy vs `/api/v1` overlaps
- Routes without auth, without validation, without rate limit, without tests
- Broken internal links, missing pages (404), redirect loops, missing `loading.js`/`error.js`/`not-found.js`
- Every use of `process.env.*` vs `.env.example` (missing, unused, mismatched names)
- Every `fetch`/`axios` call: timeout, error handling, retry, abort on unmount

### 2.3 Dynamic verification (run the app, do not only read)
- Start the app with Docker/dev. Crawl **all** public and portal routes with Playwright in light and dark at 360, 768, 1440 px. Record console errors, failed requests (4xx/5xx), hydration warnings, layout overflow.
- Call every API with: no auth, wrong role, wrong jurisdiction, bad input, huge input, repeated calls (rate limit). Record actual vs expected status codes.
- Run: `npm audit`, `knip` (unused files/exports/deps), `madge --circular`, ESLint, typecheck, Lighthouse, axe, OWASP ZAP baseline scan (or equivalent).
- Run the existing test suite; record failures and flaky tests.

### 2.4 Bug and risk ledger (`docs/analysis/BUG_LEDGER.md`)
One row per issue: `ID | Severity | Category | File:Line | What is wrong | How to reproduce | Root cause | Fix | Test to add | Sprint`.
Look for (not limited to): auth/RBAC gaps, injection, secrets, race conditions, unawaited promises, null/undefined access, timezone and rounding errors, money as floats, off-by-one dates (IST vs UTC), N+1 queries, missing indexes, memory/GPU leaks, stale closures, hydration mismatch, wrong `key`s, unbounded lists, CSS stacking bugs, contrast failures, missing a11y labels, wrong env names, dead code, duplicate logic, misleading comments, fake/mock data, and anything that contradicts the PRD.
Merge the existing audit findings (SPEC/HARD/SEC/BE/FE/CLEAN/UX/TEST) into this ledger with the same IDs, and add new IDs `NEW-001…`.

### 2.5 Analysis report
Write `docs/analysis/ANALYSIS_REPORT.md`: stats (files, lines, routes, APIs), top risks, the full fix order mapped to sprints, and a list of things you could **not** verify. Commit on branch `analysis/phase-a`. Only then start Phase B.

**Phase A gate:** ledger verified, route map complete, bug ledger complete, report written. No product code changed.

---

## 3. VISUAL BUG FIXES (found in the screenshots)

### 3.1 What the screenshots show
1. Cameras are drawn **on top of** headings and body text ("SEAMLESS", step titles are cut by camera bodies).
2. Large near cameras sit directly behind the "How it works" text blocks while scrolling.
3. Too much bright white: white camera bodies glare in dark mode; in light mode a heavy black lens blob sits on a pale page. Contrast is uneven.
4. Step text is tiny (about 13 px) and bold on a moving background.
5. The headline is heavy all-caps; the sections have no panels.
6. Background scene appears on Home only; other pages lose it.

### 3.2 Likely root causes (verify each; do not assume)
- Canvas stacking context above content (missing `z-index: -1`, or content not in its own stacking context).
- Scene is `position: fixed` with the same camera layout at every scroll position, with no awareness of the section being read.
- Old `Scene.js` materials use near-white colors and high specular; no exposure control; no scrim/glass.
- Scene is mounted in the Home page component instead of the shared public layout.

### 3.3 Fixes (all mandatory)

**A. Stacking order (hard rule)**
```css
.bg-layer { position: fixed; inset: 0; z-index: -1; pointer-events: none; }
.site-shell { position: relative; z-index: 1; isolation: isolate; }
```
- Test: for every text node on every public page, `document.elementFromPoint(centerX, centerY)` must be that text's element (or its descendant), **never** the canvas. Fails the build otherwise.

**B. Scene follows the section being read** (new "scene zones")
- Every page section declares `data-scene="showcase | ambient | quiet"`.
  - `showcase` (hero, CTA band): cameras visible at full strength, right side only.
  - `ambient` (cards, steps, services): cameras pushed to the **far layer**, 25–35% opacity, moved into the outer 18% margins, slightly blurred (lower opacity + saturation).
  - `quiet` (forms, tables, legal, pricing): at most 2 far cameras, 15% opacity, or none.
- An IntersectionObserver picks the zone under the viewport center and the scene tweens to it over 600 ms.
- **Safe zone rule:** no camera body or lens may be drawn inside any text/card/form bounding box. The scene reads the bounding boxes of `[data-scene-avoid]` elements (cards, headings, paragraphs, forms) and keeps cameras outside them, or hides cameras that would collide.

**C. Panels for content**
- Every block with text over the scene sits on `.glass--strong` (see `04`): "How it works" steps, services cards, FAQ, pricing, forms, legal text.
- Panel text minimum: body 16 px, small 14 px, step titles 18 px/600. No text under 14 px anywhere (except legal footnotes at 12 px on solid surface).
- Headings use title case (not all caps) except the small mono eyebrow.

**D. Brightness and white control**
| Theme | Camera body | Lens | Rule |
|---|---|---|---|
| Light | `#CBD3DF` (soft grey-blue, matte), specular low | `#2A3547` (slate, **not** black) | Page background `#F7F8FA`, never `#FFFFFF`; scene luminance behind text ≥ 0.60 after scrim |
| Dark | `#2A3345` gunmetal with teal rim light | `#0A0F1A` | **No white or near-white bodies.** Scene exposure ≤ 0.85. Luminance behind text ≤ 0.20 after scrim |

- No pure `#FFFFFF` or `#000000` in the scene. Emissive (LED, beam) capped at low intensity and tiny area.
- Replace all old white materials. Remove the harsh black outlines.
- Dark mode text uses `--color-text` (`#E8EDF5`), not `#FFFFFF`.
- **Luminance guard test:** headless screenshot with all text hidden; sample pixels under every text box; assert the 5th-percentile contrast between the real text color and the background ≥ 4.5:1 (3:1 for large text). Run per route, per theme, at scroll offsets every 400 px, at widths 360/768/1440.

**E. Background on every public page**
- Mount once in `app/(public)/layout.tsx` via `BackgroundMount` (see `03`). Never import the scene in a page component.
- Test: every public route has exactly one `.bg-layer canvas` (or the static backdrop on low tier) and a `data-preset` attribute matching the route.
- Portal routes: no canvas (quiet static backdrop only).

**F. All form fields and controls** (inputs, textarea, select, date, file, checkbox, radio, switch, search)
- Background `--color-surface`, text `--color-text`, border ≥ 3:1, placeholder ≥ 4.5:1 (`--color-text-muted`), visible focus ring, visible disabled and read-only states, visible error state (icon + text + border).
- Set `color-scheme: light dark` so native pickers and dropdowns follow the theme. Style `:-webkit-autofill` for both themes.
- Test every control in every state, both themes, with axe and the contrast test.

---

## 4. WELCOME INTRO v2 (3D first, then welcome, then open)

Replaces the timeline in `05_WELCOME_INTRO.md` §4. Everything else in `05` (cookie logic, failsafe, skip, accessibility, fallback, settings) stays.

**Goal:** the visitor sees a short, beautiful 3D scene that feels premium, then "Welcome to Dream Solutions", then the site opens. It must never feel like waiting.

### 4.1 Timeline (default 4400 ms, always skippable)

| Time (ms) | Act | What happens |
|---|---|---|
| 0–300 | Open | Theme background, REC dot on |
| 300–2200 | **Act 1: "Build the camera"** (3D) | A dome camera **assembles itself in 3D**: housing, ring, glass dome, lens, and LED fly in from different directions and snap together with soft eased motion. A scan beam sweeps once. Camera follows the cursor or device tilt slightly |
| 2200–3600 | **Act 2: Welcome** | Camera turns toward the viewer; lens iris opens. Text: eyebrow "Welcome to", then **"Dream Solutions"** (Display), scan line under it, then the tagline "We watch. You rest." |
| 3600–4400 | **Act 3: Open** | Camera dollies back and joins the Home scene; page is revealed through the expanding lens circle (as in `05`) |

**Short version** (deep link, slow network, or repeat daily visitors): Act 1 skipped; "Dream Solutions" 0–900; reveal 900–1800.

### 4.2 Anti-boredom rules
1. **Skip is always visible** ("Skip intro", top-right, 44 px target) and works by click, tap, `Esc`, `Enter`, `Space`.
2. **The page loads underneath in parallel.** The intro never adds waiting time on top of loading; it covers it.
3. **Progress cue:** a thin lens-ring progress arc around the camera that follows real page readiness (HTML parsed, fonts ready, hero image decoded). If the page is ready early, the intro still finishes its short Act 2 and opens; it never loops.
4. **Hard cap 4.5 s.** If it would run longer for any reason, jump to Act 3.
5. **Only once** per session by default; Owner can set daily/always/off.
6. **Adaptive:** slow network (`effectiveType` 2g/3g or Save-Data), low device tier, or WebGL not ready within 1.5 s → CSS/SVG variant (2.2 s total: lens rings open, text, reveal).
7. **Reduced motion:** no intro.
8. **No sound.** No popups.

### 4.3 Build notes
- Same single canvas as the background (`03`); add an `assemble` timeline in `scene/intro.ts`: part transforms from scattered start poses to final poses, staggered 90 ms, `easeOutBack` limited to 4% overshoot.
- Materials follow Section 3.3-D (no white glare). Lighting soft key + rim from `--scene-rim`.
- Text sits on the intro plate (`--glass-bg-strong`), AA contrast in both themes.
- Tests: timeline unit tests with fake timers; Playwright: skip at 0.5 s, 2 s, 4 s; hard cap at 4.5 s; short version on `/services`; fallback when WebGL disabled; no layout shift; no second canvas.

---

## 5. OWNER LOGIN (password OR email OTP) AND TEMPORARY PASSWORD

### 5.1 Credentials policy (important)
- **Never write the owner's password into any file, prompt, test, or report.** The temporary password is supplied only through the untracked `.env.local` (or a secrets manager) at bootstrap time.
- Owner email is configuration, not code: `OWNER_EMAIL` (value: `dreamsolution97@gmail.com`).
- Because the temporary password was shared in a chat, treat it as **already exposed**: use it only for the very first login, and the system forces a new password immediately. Also **rotate** every old credential found in the old README (old PINs, old `AUTH_SECRET`) and change the owner's Gmail password if it is reused anywhere.
- Add `gitleaks` (or equivalent) to CI to block committed secrets.

### 5.2 Bootstrap (no seed data in code)
`npm run bootstrap:owner`
- Reads `OWNER_EMAIL` and `OWNER_BOOTSTRAP_PASSWORD` from env (or asks interactively).
- Creates the Owner account **once** (refuses if an Owner already exists; `--reset-owner` needs typed confirmation and audit-logs).
- Hashes with **Argon2id** (optionally HMAC with `PASSWORD_PEPPER` first). Sets `mustChangePassword = true` and `tempPasswordExpiresAt = now + 72 h`. If the temporary password expires unused, login is refused until bootstrap is run again.
- Prints no secret. Reminds the operator to delete `OWNER_BOOTSTRAP_PASSWORD` from the env afterwards.
- Staff accounts created by Owner/Admin get a **random** temporary password/PIN shown once to the creator, never a fixed value, and the same forced change.

### 5.3 Login screen (at the secret portal path only)
```
Step 1:  Email or mobile  →  [Continue]
Step 2:  Choose how to sign in (tabs, remembered per device):
         [ Password ]   [ Email code (OTP) ]
```
- **Password tab:** password field with show/hide, "Forgot password?" link, caps-lock warning.
- **Email code tab:** "Send code" → 6-digit input (auto-advance, paste support, `autocomplete="one-time-code"`), resend after 60 s.
- Both tabs work for the Owner. Generic error messages only ("Email or password is incorrect"; "Code is incorrect or expired"). Never reveal if an account exists.
- Light and dark, EN/HI/BN, mobile-first, no 3D, no popups.

### 5.4 API contract (all under `/api/v1/auth`, zod-validated, rate-limited)
| Endpoint | Purpose | Success response |
|---|---|---|
| `POST /login` `{identifier, password, deviceId}` | Password sign-in | `{status:"OK", tokens}` or `{status:"OTP_REQUIRED", challengeId}` or `{status:"PASSWORD_CHANGE_REQUIRED", changeToken}` |
| `POST /otp/request` `{identifier}` | Send email code | Always `200 {status:"SENT_IF_ACCOUNT_EXISTS", cooldownSeconds}` |
| `POST /otp/verify` `{challengeId, code, deviceId, trustDevice?}` | Verify code | `{status:"OK", tokens}` or `{status:"PASSWORD_CHANGE_REQUIRED", changeToken}` |
| `POST /password/change` `{changeToken or session, currentPassword, newPassword}` | Forced or voluntary change | `{status:"OK", tokens}` (all old sessions revoked) |
| `POST /password/forgot` + `/password/reset` | Email-code reset | Generic 200, then set new password |
| `POST /token/refresh` | Rotate refresh token | New pair; reuse detection revokes the family |
| `POST /logout` | Revoke session | 204 |
| `GET /sessions`, `DELETE /sessions/:id` | Device list and revoke | — |
| `POST /backup-codes/regenerate` | 10 one-time recovery codes (owner) | Codes shown once |

### 5.5 Security rules
- **OTP:** 6 digits from `crypto.randomInt`; store only an HMAC hash; expires in 5 min; single use; max 5 attempts per challenge; 60 s resend cooldown; max 5 requests/hour per account and per IP; constant-time compare. Email text: "Never share this code. We will never call to ask for it." No links in the email.
- **Password policy:** minimum 12 characters; reject common/breached passwords (top-10k list + zxcvbn score ≥ 3); must not contain email or name; must differ from the last 5 passwords and from the temporary password; live strength meter and rule checklist.
- **Lockout:** 5 failures → 15-minute lock, doubling on repeats; email alert to Owner on lockout and on new-device login; per-IP limits in Redis.
- **Step-up:** password sign-in from an **untrusted device** requires an email OTP too (Owner setting `requireOtpAfterPassword`, default **ON** for the Owner role, as the PRD asked for 2-step; Owner can turn it off in Settings → Security). "Trust this device for 30 days" stores a random token (hashed in DB).
- **Email delivery:** SMTP via env (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`) with SPF/DKIM/DMARC set on the sending domain. Local development uses Mailpit in `docker-compose` (never print OTPs in logs). Backup codes cover the case when email is down.
- **Sessions:** access token 15 min; refresh token rotating, 7 days; web uses HttpOnly + Secure + SameSite=Strict cookies with CSRF protection; mobile uses secure storage. Owner can revoke any device.
- **Audit log:** every login, failure, OTP, lockout, password change, session revoke.

### 5.6 Forced password change (after temporary password)
- If `mustChangePassword` is true (by password **or** OTP login), the server returns a **change-only token** (scope `password-change`, 10 min). Every other API answers `403 PASSWORD_CHANGE_REQUIRED`.
- UI: full-screen "Set your new password" page that cannot be dismissed; fields: current (temporary) password, new, confirm; strength meter; rules checklist.
- On success: store new hash, clear the flag, revoke all sessions, issue a new session, send a "password changed" email, audit-log it.

### 5.7 Tests
Wrong password lockout; OTP expiry, reuse, attempt limit, resend cooldown; user enumeration impossible (same response and similar timing); temp password expiry; forced change enforced on every route; old password blocked; step-up on new device; refresh reuse revokes family; CSRF; rate limits; email template contains no link; no secret appears in logs (log-capture test).

---

## 6. PRIVATE PORTAL — READY FOR USE

### 6.1 Hidden path (implementation)
- `PORTAL_BASE_PATH` env (long random slug). Next.js `basePath` is build-time only, so use **middleware rewrite**: public URL `/<slug>/*` → internal route group `app/(portal)/portal-internal/*`.
- Requests directly to the internal path, or to `/portal`, `/admin`, `/login`, `/dashboard`, `/wp-admin`, etc., return the normal site 404. Middleware adds a signed internal header on rewritten requests; the internal routes reject requests without it.
- `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` on portal responses. Portal path never appears in `robots.txt`, sitemap, HTML, JS bundles, error messages, or public API responses. (`00` §7 and `04` §6.9 rules stay.)

### 6.2 Portal routes (all behind auth + RBAC + jurisdiction)
| Route (under secret path) | Roles | Notes |
|---|---|---|
| `/login`, `/forgot`, `/change-password` | public (hidden) | Section 5 |
| `/hub` | all staff (scoped) | Command Hub with real KPIs |
| `/deployments`, `/venues`, `/manifest` | Owner, Admin, Officer, Technician | Scan-based handover |
| `/inventory`, `/stock`, `/scan` | Owner, Admin, Technician | Camera + barcode (`00` §7B) |
| `/staff`, `/kyc`, `/attendance` | Owner, Admin, Officer | Masked KYC, audited reveal |
| `/expenses` (mine, approvals, dashboard, policies, advances) | all (own), approvers, Owner | `00` §7C |
| `/inquiries`, `/bookings`, `/rates` | Owner, Admin, Sales | — |
| `/billing` (invoices, payments, PO, repairs, payroll, job P&L) | Owner, Accounts | Real invoice sequence |
| `/live` | Owner, Admin, Authority | Real HLS feeds |
| `/alerts`, `/audit` | Owner, Admin, Auditor | Hash-chain verifier |
| `/settings` (profile, security, devices, company profile, intro, 3D background on/off, users & roles, app distribution) | Owner (and self for profile/security) | — |

### 6.3 Portal readiness checklist
- [ ] Owner can bootstrap, sign in by password and by OTP, and is forced to change the temporary password
- [ ] Owner can create users with random temporary credentials and roles/jurisdictions
- [ ] Every portal page has loading, empty, error, and no-permission states; light + dark; EN/HI/BN
- [ ] Every API in the route map has auth, validation, rate limit, audit log, and tests
- [ ] No mock data; first run shows guided empty states ("Register your first venue")
- [ ] Settings page controls: company profile, intro behavior, 3D on/off, security, devices, app distribution link
- [ ] No portal trace in the public site (crawl check)

---

## 7. PRODUCTION READINESS

**Configuration and secrets**
- 12-factor config; zod-validated env at startup; app crashes in production if required vars are missing. `.env.example` lists every variable with no real values. Secrets in a secrets manager or the host's secret store; rotate on a schedule.

**Runtime**
- Docker images: multi-stage, non-root, read-only filesystem where possible, pinned base image digests.
- Reverse proxy (Caddy or Nginx) with automatic TLS, HTTP→HTTPS redirect, HSTS, gzip/brotli, request size limits, timeouts.
- Endpoints: `/api/health` (liveness) and `/api/ready` (DB + Redis + storage checks) with no sensitive details.
- Graceful shutdown (finish in-flight requests, close DB/Redis).
- PostgreSQL with connection pooling (PgBouncer), RLS on, least-privilege DB roles (app role cannot bypass RLS), migrations via Prisma using the expand/contract pattern.
- Redis with password and persistence settings suited to queue/rate-limit use.

**Security**
- CSP (nonce-based), HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy (camera only on portal), frame-ancestors none.
- Rate limiting on auth, OTP, upload, public forms, payments webhooks. WAF rules or Cloudflare in front if available.
- Dependency pinning, `npm audit` gate, Dependabot, SBOM (CycloneDX), secret scanning (gitleaks), container scan (Trivy), ZAP baseline in CI.
- Encrypted backups (see below). Encryption at rest for KYC/expense files. Field-level masking for Aadhaar/PAN/bank data.

**Observability**
- Structured JSON logs with redaction (passwords, OTPs, tokens, KYC numbers). Request IDs.
- Error tracking (self-hosted GlitchTip or Sentry), metrics (OpenTelemetry/Prometheus), uptime checks, alerts to Owner by email/SMS for downtime, error spikes, failed backups, audit-chain verify failure.

**Data safety**
- Daily encrypted `pg_dump` + file storage backup to an off-site bucket; 30-day retention; **monthly restore drill** documented in `docs/RUNBOOK.md`.
- Audit hash-chain verified nightly.
- Data retention and deletion rules documented; privacy policy and consent text aligned with India's Digital Personal Data Protection Act, 2023 (have a lawyer confirm final wording).

**CI/CD**
Pipeline: install → lint → typecheck → unit/integration tests → build → security scans → Docker build → deploy to **staging** → smoke + e2e + Lighthouse → manual approval → deploy to **production** → post-deploy smoke test. One-command rollback to the previous image. Database migrations run before the new version starts, backward compatible.

**Performance targets**
- Public pages: Lighthouse mobile Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95; LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms.
- API: p95 ≤ 500 ms for reads, ≤ 800 ms for writes at 200 concurrent users (k6 load test in CI nightly on staging). No query without an index on its filter columns (EXPLAIN review for the top 20).

**User-facing production polish**
- Branded 404, 500, 403, offline, and maintenance pages (light/dark). `sitemap.xml`, `robots.txt`, Open Graph, favicon set, `security.txt`.
- Email templates (OTP, password changed, new device, lockout) in EN/HI/BN, plain and accessible.

---

## 8. ORDER OF WORK (updated sprint order)

| Step | Content | Source |
|---|---|---|
| **Phase A** | Full line-by-line analysis, route/API map, bug ledger, analysis report | Section 2 |
| Sprint 0 | Lock down, tests green, CI, Docker, `.gitignore`, secrets rotation | `01` + gitleaks + Section 5.1 |
| Sprint 1 | PostgreSQL/Prisma/RLS, one backend, migrations | `01` |
| Sprint 2 | **Auth per Section 5** (replaces the old PIN-only owner login), encrypted files, payments | `01` + Section 5 |
| Sprint 3 | Design system, tokens (light/dark), form controls (Section 3.3-F), hidden portal shell | `02`, `04`, Section 6.1 |
| Sprint 4 | Public site, **background fixes (Section 3)**, **intro v2 (Section 4)**, brand style | `03`, `04`, `05`, Sections 3–4 |
| Sprint 5–7 | Portal modules, scanner, expenses, billing, live feeds | `01`, `00` §7B/7C, Section 6.2 |
| Sprint 8–9 | Flutter apps and private distribution | `01` |
| Sprint 10 | QA, performance, load test, re-audit, **production readiness (Section 7)**, release | `01` + Section 7 |

Every sprint ends with all gates green and a truthful `docs/reports/SPRINT_N_REPORT.md`.

---

## 9. GATES (in addition to `00` §5)

```bash
npm run verify:ledger      # Phase A only
npm run test:visual        # stacking, luminance guard, scene zones, every route × theme × width
npm run test:forms         # every control state, both themes (axe + contrast)
npm run test:intro         # timeline, skip, cap, fallback, no CLS
npm run test:auth          # Section 5.7
npm run test:routes        # route map vs reality; no orphan, no missing, no unauthenticated protected route
npm run scan:secrets       # gitleaks
npm run scan:container     # trivy
npm run loadtest:smoke     # k6 short run
```

---

## 10. DEFINITION OF DONE

- Phase A artifacts exist, verified, and every item in the bug ledger is closed or explicitly deferred with a reason.
- No camera or scene element ever covers text; contrast tests pass in light and dark on every public page at every tested scroll position and width.
- 3D background appears on **every** public page (with per-page presets and scene zones) and **never** on the portal.
- Intro v2 plays once per session, ends within 4.5 s, is skippable, and the site opens smoothly.
- Owner signs in by password or by email OTP, is forced to change the temporary password, and no credential exists in the repository or its history.
- Private portal is hidden, complete, and tested; public site has zero portal traces and zero popups.
- Production checklist (Section 7) satisfied with evidence; staging and production deployments work with rollback.
- Re-run of the original audit shows zero Critical and zero High findings.
