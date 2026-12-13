# 01 — Project Overview

## 1. Purpose & Target Users
**M/S Dream Solutions** (`dream-solutions` v1.0.0) is a full-stack CCTV rental, election webcasting, board exam surveillance, and field-operations management platform built for **M/S Dream Solutions** (Proprietor: Gopal Chakraborty, Purba Bardhaman, West Bengal).

**Target Users (from `prisma/schema.prisma:16-25` & `app/`):**
- **Public / Prospective Clients:** Event organizers, government departments, factories, and institutions browsing packages (`/`), estimating costs (`/packages`), requesting callbacks (`/contact`, `/requests`), booking rentals (`/booking`), or verifying staff ID cards (`/verify/id/[empId]`).
- **Owner / Super Admin (`OWNER`):** Full pan-India & 23-district West Bengal operational, financial, GST billing, payroll, and security audit control via the hidden Operations Portal (`/p-8f3k2x9q` rewritten to `/portal`).
- **Administrative & Nodal Staff (`TECHNICAL_ADMIN`, `STOCK_MANAGER`, `DEO`, `BLOCK_OFFICER`, `EXAM_SUPERINTENDENT`, `PUJA_ORGANIZER`):** Jurisdiction-scoped access (state/district/block/venue) for deployments, stock, authority live streams, and compliance certificates.
- **Field Technicians (`TECHNICIAN`):** First-login security gate onboarding, geofenced check-ins, barcode/QR hardware manifest scanning, shift sync (online/offline), and expense capture (web + Flutter mobile companion in `mobile/`).

---

## 2. Tech Stack (Verified from `package.json`, `prisma/schema.prisma`, `mobile/pubspec.yaml`, `capacitor.config.json`)

| Layer | Technology | Version / Config | Evidence |
|---|---|---|---|
| **Frontend & SSR Framework** | Next.js (App Router, Webpack) | `^16.4.6` | `package.json:29`, `package.json:6-7` |
| **UI Library** | React / React DOM | `^19.3.1` | `package.json:31-32` |
| **3D / WebGL** | Three.js | `0.160.0` | `package.json:33`, `components/3d/` |
| **Validation** | Zod | `^4.6.7` | `package.json:34`, `lib/config/env.js:1` |
| **Database & ORM** | PostgreSQL 16 (PostGIS) + Prisma | `@prisma/client ^7.10.1`, `prisma ^7.10.1` | `prisma/schema.prisma:1-10`, `docker-compose.yml:5`, `package.json:26,40` |
| **Fallback / Local Persistence** | JSON File Store (`DATA_DIR=./data`) | Node `fs` atomic store | `.env.example:20,24`, `lib/db/` |
| **Cache / Rate Limit / Revocation** | Redis 7 (with in-memory fallback) | `redis:7-alpine` | `docker-compose.yml:24`, `.env.example:31` |
| **PDF & QR/Barcode** | jsPDF, qrcode, jsQR | `^4.2.1`, `^1.5.4`, `^1.4.0` | `package.json:27-30` |
| **Language / Type Checking** | JavaScript (ESM) + TypeScript (`tsc --noEmit`) | `typescript ^7.0.2` | `package.json:10,41`, `tsconfig.json` |
| **Mobile (Flutter)** | Flutter / Dart (`riverpod`, `go_router`, `dio`, `drift`, `mobile_scanner`, `local_auth`) | Dart `>=3.0.0 <4.0.0`, Flutter `>=3.19.0` | `mobile/pubspec.yaml:1-34` |
| **Mobile Wrapper (Hybrid)** | Capacitor config | `com.dreamsolutions.app` (`webDir: "out"`) | `capacitor.config.json:1-21` |
| **Container & CI** | Docker multi-stage (`node:20-alpine`), Docker Compose, GitHub Actions | `node:20-alpine` | `Dockerfile:4`, `docker-compose.yml`, `.github/workflows/ci.yml` |

---

## 3. Repository Structure (Annotated)

```text
dream-solutions/
├── .github/workflows/ci.yml        # GitHub Actions CI: hygiene, typecheck, test, build
├── app/                            # Next.js App Router pages & API route handlers
│   ├── api/                        # Legacy/public/ops API routes (/api/pay, /api/cron, /api/health, etc.)
│   │   └── v1/                     # Versioned Portal APIs (auth, billing, command, commercial, deployments, geo, inventory, staff, storage, ui)
│   ├── (public pages)/             # /, /about, /booking, /clients, /contact, /live-feeds, /overview, /packages, /projects, /requests, /services, /why-us, policies, /verify/id
│   ├── portal/page.js              # Hidden Operations Portal shell (rewritten from PORTAL_BASE_PATH)
│   ├── globals.css, layout.js      # Global CSS design tokens & root layout
├── components/                     # React UI components
│   ├── 3d/                         # Three.js scenes (HeroCameraScene, SurveillanceHub3D)
│   ├── background/                 # SceneBackground, BackgroundMount, presets, StaticBackdrop
│   ├── portal/                     # 16+ Operations Portal modules + FirstLoginGate + PortalLayout/Sidebar/TopBar
│   ├── public/                     # Public website sections & motion primitives
│   ├── packages/, home/, contact/  # Domain-specific public page components
│   └── ui/                         # Reusable design-system primitives (Button, Card, Modal, CommandPalette, DataTable, etc.)
├── lib/                            # Business logic, DB/repositories, auth, security, geo, billing, i18n
│   ├── auth/, security/            # JWT sessions, password/PIN policy, CSRF, AES-256-GCM file encryption, RBAC
│   ├── billing/                    # GST engine, invoice repository, payroll, POs, repairs
│   ├── db/repositories/            # Data access repositories + legacy JSON store adapters
│   ├── geo/                        # Pan-India 36 States/UTs & West Bengal 23-district geo hierarchy + search engine
│   ├── deployments/, inventory/, staff/, commercial/, command/, authority/, expenses/, queue/, logging/
├── mobile/                         # Flutter mobile companion app (Dart)
├── prisma/                         # schema.prisma (24 models, 6 enums) & SQL migrations
├── public/                         # Static assets, SVG figs, feed images, PWA manifest & sw.js
├── scripts/                        # CLI scripts (bootstrap-owner, hygiene, secret scan, contrast test, ledger verify)
├── styles/tokens.css               # CSS custom properties (Midnight Glass & Pearl Workspace themes)
├── tests/                          # 50+ test files & master runner tests/run-all-tests.js
├── Dockerfile & docker-compose.yml # Multi-stage Node 20 build + PostGIS 16 + Redis 7
├── middleware.js                   # Blocks guessable /portal,/admin paths (404) & rewrites PORTAL_BASE_PATH -> /portal
└── package.json, next.config.js    # Scripts, dependencies, security headers & CSP
```

---

## 4. How to Run, Build, Test & Deploy (Verified from `package.json`, `Dockerfile`, `.github/workflows/ci.yml`)

| Action | Command | Notes / Verified Behavior |
|---|---|---|
| **Local Dev Server** | `npm run dev` | Clears `.next` and runs `next dev --webpack -p 3005` (`package.json:6`). |
| **Typecheck** | `npm run typecheck` | Runs `tsc --noEmit` (`package.json:10`). |
| **Master Test Suite** | `npm test` | Runs `node tests/run-all-tests.js` (`package.json:9`). |
| **Hygiene / Secret / Contrast Checks** | `npm run check:hygiene`, `npm run scan:secrets`, `npm run test:contrast`, `npm run verify:ledger` | Defined in `package.json:11-20`. |
| **Production Build** | `npm run build` | Runs `next build --webpack` with `output: "standalone"` (`package.json:7`, `next.config.js:5`). |
| **Start Production** | `npm start` | Runs `next start -p 3005` (`package.json:8`). |
| **Owner Bootstrap** | `npm run bootstrap:owner` | Runs `node scripts/bootstrap-owner.js` (`package.json:21`). |
| **Prisma Client Gen** | `npm run prisma:generate` | Runs `prisma generate` (`package.json:23`). |
| **Docker Deployment** | `docker compose up --build` | Starts `db` (`postgis/postgis:16-3.4-alpine`), `redis` (`redis:7-alpine`), and `web` (`node:20-alpine`, `CMD ["node", "server.js"]`) (`docker-compose.yml:4-71`, `Dockerfile:47`). |
| **CI Pipeline** | `.github/workflows/ci.yml` | Runs `npm ci`, `npm run check:hygiene`, `npm run typecheck`, `npm test`, `npm run build` on `main` and `sprint/**`. |

---

## 5. Environment Variables & Config (Names Only — Verified from `.env.example` & `lib/config/env.js`)

| Variable | Purpose | Source |
|---|---|---|
| `NODE_ENV`, `PORT` | Runtime mode (`development`/`test`/`production`) and port (`3005`) | `lib/config/env.js:8-9` |
| `OWNER_PHONE`, `OWNER_EMAIL` | Super Admin / Owner identity for OTP & bootstrap | `.env.example:9-10`, `lib/config/env.js:30-31` |
| `AUTH_SECRET` (or `JWT_SECRET` fallback) | Signing session JWTs and hashing OTPs (min 32 chars in prod) | `.env.example:14`, `lib/config/env.js:10-15,43-44` |
| `PASSWORD_PEPPER` | Server-side pepper for PIN/password hashing (min 16 chars in prod) | `lib/config/env.js:26-29` |
| `DATABASE_URL` | PostgreSQL connection URL (optional; falls back to disk store) | `.env.example:21`, `lib/config/env.js:32` |
| `DATA_DIR`, `STORAGE_DIR` | Local persistent data & encrypted upload storage directories | `.env.example:24-25`, `lib/config/env.js:20-21` |
| `STORAGE_ENCRYPTION_KEY` | AES-256-GCM master key (min 32 chars) for KYC/receipts | `.env.example:28`, `lib/config/env.js:22-25` |
| `REDIS_URL` | Redis URL for rate limiting, session revocation, distributed locks | `.env.example:31`, `lib/config/env.js:33` |
| `CRON_SECRET` | Bearer/query secret protecting `/api/cron` | `.env.example:37`, `lib/config/env.js:16-19` |
| `REMIND_DAYS`, `LOCATION_RETENTION_DAYS` | Cron reminder cadence & GPS log retention | `.env.example:40,43` |
| `NOTIFY_CHANNELS`, `WA_TOKEN`, `WA_PHONE_ID`, `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM`, `FAST2SMS_API_KEY` | WhatsApp Cloud API & SMS gateway config | `.env.example:49-61` |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Razorpay order creation, verification & webhook signature check | `.env.example:66-68`, `lib/config/env.js:34-36` |
| `NEXT_PUBLIC_SITE_URL`, `PORTAL_BASE_PATH` | Public canonical URL and secret portal rewrite path (`/p-8f3k2x9q`) | `.env.example:73,76`, `lib/config/env.js:37-38` |

---

## Phase 1 Coverage Log
Files read in Phase 1:
- `package.json`, `.env.example`, `next.config.js`, `README.md`, `Dockerfile`, `docker-compose.yml`, `.github/workflows/ci.yml`, `capacitor.config.json`, `middleware.js`, `prisma/schema.prisma`, `prisma.config.ts`, `lib/config/env.js`, `mobile/pubspec.yaml`.
