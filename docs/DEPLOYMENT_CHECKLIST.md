# Deployment Checklist & Rollback Steps

## Pre-Deployment Checklist
1. **Branch & Tests:**
   - Ensure branch `sprint-1/clear-glass-redesign` (or merged release branch) is clean (`git status`).
   - Verify all checks pass:
     - `npm run typecheck` (exit `0`)
     - `npm test` (39/39 passing, exit `0`, including auth failure cases & backup/restore drill)
     - `npm run test:contrast`, `npm run test:visual`, `npm run test:forms`, `npm run test:intro`, `npm run test:auth`, `npm run test:routes` (all exit `0`)
     - `npm run check:hygiene`, `npm run check:public-clean`, `npm run scan:secrets` (all exit `0`)
     - `npm run build` (97/97 static pages + dynamic `/cameras`, `/cameras/[slug]`, and `/api/v1/commercial/cameras` compiled cleanly, exit `0`)
2. **Environment Variables (Production):**
   - `NODE_ENV=production`
   - `NEXT_PUBLIC_SITE_URL` (production domain)
   - `PORTAL_BASE_PATH` (secret portal path, never published in sitemap or public pages)
   - `JWT_SECRET`, `REFRESH_TOKEN_SECRET`, `PASSWORD_PEPPER`, `FILE_ENCRYPTION_KEY` (strong production secrets)
   - `OWNER_PHONE`, `OWNER_EMAIL`, `OWNER_SEED_PASSWORD`, `WHATSAPP_NUMBER` (configured server-side)
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (if online advance payments enabled)
   - `DATABASE_URL` (PostgreSQL 16 + PostGIS when using managed DB)
3. **Real Product Assets:**
   - Upload verified camera product photos (`WebP`/`PNG`/`JPEG`) and optional `.glb` models via the portal `Cameras` tab into `public/assets/cameras/<slug>/` (tracked in `docs/MISSING_ASSETS.md`).
3. **Database Backup Before Deploy:**
   - File persistence (`data/`): `Compress-Archive -Path data -DestinationPath "backups/data-predeploy-$(Get-Date -Format 'yyyyMMdd-HHmmss').zip"`
   - PostgreSQL: `pg_dump "$DATABASE_URL" --format=custom --file="backups/db-predeploy-$(date +%Y%m%d-%H%M%S).dump"`
4. **Post-Deploy Smoke Verification:**
   - `GET /api/health` -> `200 OK`
   - `GET /api/ready` -> `200 OK`
   - `GET /portal` -> `404 Not Found` (guessable path blocked)
   - `GET <PORTAL_BASE_PATH>` -> `200 OK` with `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`

## Rollback Steps
1. **Application Rollback:**
   - Switch traffic / deployment back to the previous release commit (`release/v1.0.0-production`) or previous standalone build artifact.
   - Restart `npm run start` (or container image tag).
2. **Database Restore (If Schema/Data Changed):**
   - File persistence: restore `data/` from the pre-deploy zip archive or via `POST /api/v1/admin/backup` verified SHA-256 restore.
   - PostgreSQL: `pg_restore --clean --if-exists --dbname="$DATABASE_URL" backups/db-predeploy-<timestamp>.dump`
3. **Verify Health:**
   - Confirm `GET /api/health`, `GET /api/ready`, and public booking `/booking` operate normally.
