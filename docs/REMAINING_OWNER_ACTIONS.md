# Remaining Owner Actions / Decisions

**Last updated:** 2026-12-25
Items below require the repository owner (or an authorized operator) before production rollout. Nothing here was performed automatically because it needs real credentials, production data, or explicit approval.

## 1. Production Secrets and Configuration (Required)

The app fails closed if any of these are missing/invalid (`lib/config/env.server.js`):

- [ ] `AUTH_SECRET` (>= 32 chars in production)
- [ ] `CRON_SECRET` (>= 16 chars in production)
- [ ] `STORAGE_ENCRYPTION_KEY` (>= 32 chars; rotating keys requires re-encryption plan)
- [ ] `PASSWORD_PEPPER` (>= 16 chars in production)
- [ ] `PIN_PEPPER` (>= 16 chars in production)
- [ ] `FIELD_ENCRYPTION_KEY` (>= 32 chars; optional `FIELD_ENCRYPTION_KEYS` rotation map + `FIELD_ENCRYPTION_KEY_VERSION`)
- [ ] `BLIND_INDEX_KEY` (>= 16 chars)

Generate with `openssl rand -hex 32` (or equivalent CSPRNG). Store in the hosting secret manager, not in Git. `.env.local` on this machine already received generated dev-only keys during the audit; do not reuse them for production.

Optional integrations to configure if used: `DATABASE_URL`, `REDIS_URL`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` (check payment adapter env names), `WA_TOKEN`, `WA_PHONE_ID`, `FAST2SMS_API_KEY`, `EMAIL_WEBHOOK_URL`, `NEXT_PUBLIC_SITE_URL`, `TENANT_TERMS_VERSION`.

## 2. Business Identity / GST (Required Before Invoicing)

- [ ] Set the real legal name, GSTIN, PAN, registered address, branch address, phone, email, and UPI ID in the company profile (`CompanyProfile` data / `lib/config/company-profile.js`).
- [ ] Replace placeholder defaults (`19ABCDE1234F1Z5` / `ABCDE1234F` and `19AAAFD8520F1Z5` / `AAAFD8520F`).
- [ ] Have a tax professional confirm GST rates, HSN/SAC codes (`997319`, `998739`, `852580`, `847130`, `850440`, `854449`, `853690`), place-of-supply rules, 2% government-contract TDS logic, and credit-note handling. See `docs/GST_COMPLIANCE_REVIEW.md`.
- [ ] Decide whether e-invoicing, GSTR-1/3B export, and persistent credit-note numbering are needed before launch.
- [ ] Set and obtain legal approval for the tenant terms version text (`TENANT_TERMS_VERSION`).

## 3. Data Store, Prisma and Backups (Required Before Production Data)

- [ ] Decide source of truth: local JSON `DATA_DIR` or PostgreSQL/Prisma. Current code primarily uses JSON storage; only some repositories touch Prisma.
- [ ] If PostgreSQL is used: provision DB, run `npx prisma migrate deploy` on a **staging/backup** copy first, verify schema, and implement/apply real RLS policies (current `prisma/rls/tenant_isolation.sql` is mostly a commented template and lacks `tenantId` on `Booking`).
- [ ] Verify `npx prisma migrate status` against staging (failed locally with `P1000` auth error because no DB was reachable).
- [ ] Configure encrypted, tested backups and a restore drill for `DATA_DIR`/DB and `STORAGE_DIR`.
- [ ] Review `docker-compose.yml` default Postgres/Redis passwords; override them in production. Build and smoke-test the Docker image.

## 4. Accounts, Auth and Gate

- [ ] Bootstrap the owner account (`npm run bootstrap:owner`) on the target environment and set a strong owner PIN/password; never ship seed credentials.
- [ ] Confirm owner `OWNER_EMAIL` / `OWNER_PHONE` and 2FA/OTP delivery provider (email webhook, SMS, WhatsApp) in production.
- [ ] Define retention/rotation for sessions/OTP stores, and verify Redis-backed rate limiting if deploying multiple instances (current stores are in-memory).
- [ ] Confirm whether public OTP endpoints need CAPTCHA/WAF or additional edge rate limits.

## 5. Payments

- [ ] Configure live/test Razorpay keys and webhook secret; register webhook URL and verify `order_id`/`ref`/amount checks against Razorpay test mode.
- [ ] Configure Stripe keys/webhook secret if Stripe is used; test checkout, webhook idempotency, refund (Owner PIN), and mismatch/alerts.
- [ ] Set `VERIFY_PAYMENT_STRICT=true` (or `NODE_ENV=production`) so demo payment acknowledgement can never occur.
- [ ] Review PCI/RBI scope with the payment provider; no card data is handled directly in this repo's code.

## 6. Dependency Security

- [ ] Review `npm audit` findings: 4 high, 0 critical (`@prisma/config`, `effect`, `prisma`, `mysql2`). CI allowlists these; decide whether to accept, pin, or upgrade/downgrade (e.g., Prisma 6.x was not tested).
- [ ] Re-run `npm audit` and all checks after any dependency change.

## 7. Manual Browser / Accessibility / Performance Validation (Not Run Here)

Playwright is not installed and browser automation was unavailable. Before release, manually or via CI with Playwright:

- [ ] Public home hero/3D and all public routes at 320px, 375px, 768px, 1024px, 1440px, 1600px (no horizontal overflow, readable text, WebGL fallback on low-end devices).
- [ ] Portal login/gate flow (PIN change, profile, email OTP, device bind), 2FA, session expiry/logout, and role-scoped views (owner, DEO, block, technician, stock manager).
- [ ] Keyboard-only navigation, focus visibility, modal traps, screen reader labels; address ESLint jsx-a11y warnings as needed (see `npm run lint`, currently 657 warnings).
- [ ] Reduced-motion behavior for Reveal/3D animations.
- [ ] Lighthouse/Core Web Vitals after deployment; 3D GLB asset size check.
- [ ] Compare against the owner's brand reference image (not committed in the repo); confirm final copy/imagery and legal text.

## 8. Operational / Legal / Compliance

- [ ] Approve production deployment; this pass did not deploy or push to `main`.
- [ ] Provide a breach/incident runbook, log review owner, and monitoring/alerts for `/api/ready`, `/api/health`, `/api/metrics` and cron (`/api/cron` with `CRON_SECRET`).
- [ ] Replace heuristic `scanBufferSafety` with a real antivirus/sandbox service if untrusted public uploads are allowed (currently only magic-byte/executable signature checks).
- [ ] Confirm privacy policy, CCTV data protection, and tenant data-retention obligations with counsel.
- [ ] Review `middleware.js` deprecation warning (Next.js 16 recommends `proxy`); migrate after verifying behavior.
- [ ] Review Docker/compose secrets and decide container deployment target.
