# M/S Dream Solutions — Premium 3D CCTV & Infrastructure Management System

A production-grade command center and management system built with **Next.js 16 (App Router)**, **React 19**, and **Three.js**. Designed specifically for **M/S Dream Solutions** (Proprietor: Gopal Chakraborty) to orchestrate large-scale **Election Webcasting**, **Board Examination Hall Surveillance**, **Durga Puja Mega Pandal Crowd Control**, **Highway Naka Checking**, and **Factory / Rice Mill Yard CCTV Deployments** across all 23 districts of West Bengal.

---

## 1. Key Architectural Features

1. **Executive 3D Command Hub (`/portal`):**
   - **Interactive Three.js Surveillance Hub (`SurveillanceHub3D.js`):** Floating WebGL surveillance node with triple concentric radar rings, wireframe core, ambient telemetry particles, and real-time mouse-tracking parallax.
   - **3D Tilt Metric Cards (`TiltCard.js`):** High-precision perspective transforms (`rotateX/rotateY`) with dynamic specular light glare reflections on hover.
   - **Live Surveillance Analytics (`SurveillanceCharts.js`):** 24-hour network bandwidth usage (Gbps) area chart and West Bengal 23-district fleet distribution breakdown.
   - **Live Statewide Matrix Quad View (`LiveSurveillancePreviewWall.js`):** Real-time CCTV video preview feeds with live millisecond timecode, blinking `[LIVE REC]` tags, and resolution badges.

2. **F2 to F12 Physical Keyboard Action Ribbon:**
   - Dedicated keyboard shortcut listeners for keys `F2` through `F12`:
     - `[F2]`: Executive Overview
     - `[F3]`: Statewide Geo-Deployments (Booths, Schools, Pandals)
     - `[F4]`: Hardware Manifest & Live Stock Allocator
     - `[F5]`: Quick Telemetry Sync (Data refreshed without full browser reload)
     - `[F6]`: Staff & Technicians Roster (+ Two-Factor OTP Verification)
     - `[F7]`: Customer Web Inquiries & Inbound Leads
     - `[F8]`: Client Event Bookings & Contracts
     - `[F9]`: Rates, Wages & Approved CCTV Brands
     - `[F10]`: Billing, GST Invoices & Payment Ledger
     - `[F11]`: Field Technician Attendance & Geofenced GPS Logs
     - `[F12]`: Immutable Security Audit Trail & Pass Logs

3. **West Bengal 23-District Administrative Geo-Hierarchy (`lib/wbLocations.js`):**
   - Covers all 23 districts (_Purba Bardhaman, Paschim Bardhaman, Nadia, Hooghly, Kolkata, North 24 Parganas, South 24 Parganas, Howrah, Murshidabad, Birbhum, Bankura, Purulia, Paschim Medinipur, Purba Medinipur, Jhargram, Malda, Uttar Dinajpur, Dakshin Dinajpur, Jalpaiguri, Alipurduar, Cooch Behar, Darjeeling, Kalimpong_).
   - Cascading dropdowns: District ➔ Sub-Division ➔ Block/Municipality ➔ Village/Ward ➔ Predefined Polling Booths, Exam Centers, and Mega Pandals.
   - Dynamic `+ Enter Custom Venue` mode with automatic Lat/Lng and PIN population.

4. **Hardware Manifest Specification & Owner Live Stock Allocator:**
   - Automatic dropdowns directly wired into the Owner's live stock:
     - **Cameras:** CP Plus 2MP Dome, TrueView 4MP Bullet, NexusView WiFi PTZ, Solar 4G.
     - **Laptops & Terminals:** Core i5 Laptop 16GB, Operator Desktops.
     - **Monitors & Screens:** 22-inch LED Monitors, Multi-Channel Display Sets.
     - **Power & Adapters:** 12V 2A Regulated Adapters, 8-Channel Power Boxes, 600VA Line Interactive UPS.
     - **Recorders & Storage:** 8-Channel NVR, 4-Channel DVR, Surveillance HDDs (2TB, 4TB).
     - **Networking:** Airtel 4G IoT SIMs, Dual-SIM Failover Routers, CAT6 Cable Rolls (305m).
   - 1-Click Surveillance Preset Bundles:
     - `+ Election Booth Kit` (2 Domes + 2 Adapters + 1 Router)
     - `+ Exam Center Kit` (4 Domes + 1 Monitor Screen + 1 Laptop + 4 Adapters + 1 UPS)
     - `+ Mega Pandal Kit` (4 PTZ + 4 Bullets + 2 Monitors + 1 NVR + 4TB HDD + 8 Adapters)
     - `+ Highway Naka Kit` (4 Bullets + 1 Solar 4G + 1 Router + 4 Adapters)

5. **Two-Factor Employee OTP Verification (`EmpOtpVerification.js`):**
   - 6-digit email/SMS OTP dispatch via `/api/v1/auth/otp/request`.
   - HMAC-SHA256 salted verification via `/api/v1/auth/otp/verify`, with purpose namespacing, attempt limits, and single-use enforcement.
   - Green Holographic Confirmation Badge `[IDENTITY CONFIRMED · EQUIPMENT HANDOVER AUTHORIZED]` with automatic audit trail logging.

6. **Multi-Tier Role-Based Access Control (RBAC):**
   - **Super Admin (Owner):** Full visibility across all 23 districts and all venues.
   - **District Officer (SDO/DM):** Scoped access strictly restricted to their assigned district.
   - **Block Officer (BDO):** Scoped access strictly restricted to their assigned block only.
   - **Field Technician:** Scoped strictly to their assigned polling booth or school hall.

---

## 2. Authentication & Initial Bootstrap

Access to the M/S Dream Solutions management portal enforces strict Multi-Factor Authentication (PIN + OTP) with initial gate verification and zero hardcoded credentials.

### Owner Bootstrap Process

For fresh environments, initialize the Owner account securely via the CLI:

```bash
# Bootstrap the initial Super Admin / Owner account
npm run bootstrap:owner
```

This interactive CLI command prompts for the Owner's registered email, phone number, and generates a one-time temporary initialization token. On first sign-in through the portal gate (`/portal/gate`), the user is forced to establish a secure custom PIN and verify email ownership before administrative dashboard access is granted.

### Role & Jurisdiction Hierarchy

- **Super Admin (Owner):** Full visibility across all 23 districts of West Bengal and global inventory.
- **District Nodal Officer (SDO/DEO):** Scoped access strictly restricted to their assigned district.
- **Block Nodal Officer (BDO):** Scoped access strictly restricted to their assigned block.
- **Senior Field Technician:** Scoped strictly to their assigned polling booth, venue, or school hall.

---

## 3. Installation & Local Development

### Prerequisites

- Node.js 22.x (matches CI; Next.js 16 requires Node 20.9+)
- npm 10+

### Setup Commands

```bash
# 1. Clone repository
git clone https://github.com/KunalPramanik/dream_solution.git
cd dream-solutions

# 2. Install dependencies (exact lockfile versions)
npm ci

# 3. Configure environment
cp .env.example .env.local
# Fill in every required server secret listed below; the app fails closed if any is missing.

# 4. Start local development server (Port 3005)
npm run dev
```

The portal will be live at `http://localhost:3005/portal`.

---

## 4. Environment Configuration (`.env.example`)

Copy `.env.example` to `.env.local` and configure deployment parameters. Server startup/build fails closed when required secrets are missing or too short (see `lib/config/env.server.js`).

```env
OWNER_PHONE=
OWNER_EMAIL=

# Required server secrets (generate with: openssl rand -hex 32)
AUTH_SECRET=
CRON_SECRET=
STORAGE_ENCRYPTION_KEY=
PASSWORD_PEPPER=
PIN_PEPPER=
FIELD_ENCRYPTION_KEY=
BLIND_INDEX_KEY=

# Storage
DATA_DIR=./data
STORAGE_DIR=./data/storage

# Optional integrations
DATABASE_URL=
REDIS_URL=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
WA_TOKEN=
WA_PHONE_ID=
FAST2SMS_API_KEY=
EMAIL_WEBHOOK_URL=
```

`TENANT_TERMS_VERSION` (default `1.0`) controls the tenant onboarding terms version enforced server-side.

---

## 5. Production Build & Deployment

```bash
# Run production build
npm run build

# Start production server
npm run start
```

### Deployment Recommendations

- **Node.js Server with Persistent Volume:** Deploy on a VPS, Railway, Render, or AWS EC2 with a persistent disk attached to `./data` so `db.json` retains all state.
- **Docker:** The `Dockerfile` uses build-time placeholder secrets only in the builder stage and requires `DOCKER_BUILD=1` for standalone output. Supply real `AUTH_SECRET`, `CRON_SECRET`, `STORAGE_ENCRYPTION_KEY`, `PASSWORD_PEPPER`, `PIN_PEPPER`, `FIELD_ENCRYPTION_KEY`, and `BLIND_INDEX_KEY` at runtime (see `docker-compose.yml`).
- **HTTPS Enforcement:** Reverse proxy behind Nginx or Cloudflare SSL (browsers mandate HTTPS for HTML5 Geolocation and camera access).
- **No production deployment is performed by the automated audit work; owner approval is required.**

---

## 6. Quality Gates

| Command                                                         | Purpose                                                                                                                                                                                      |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                                      | Runs all node:test suites in `tests/` (GST, auth/JWT/OTP/gate/CSRF, RBAC/jurisdiction/audit chain, file encryption/upload/download IDOR, Stripe/Razorpay, tenant isolation, booking ledger). |
| `npm run typecheck`                                             | `tsc --noEmit`                                                                                                                                                                               |
| `npm run lint`                                                  | ESLint 9 with Next.js, React Hooks, and jsx-a11y rules (currently 0 errors; warnings tracked in `docs/INDEPENDENT_AUDIT_REPORT.md`).                                                         |
| `npm run format:check`                                          | Prettier format verification.                                                                                                                                                                |
| `npm run test:contrast`                                         | WCAG 2.1 AA token contrast checks (26/26).                                                                                                                                                   |
| `npm run test:i18n`                                             | Translation key parity across `en`, `bn`, `hi` (83 keys).                                                                                                                                    |
| `npm run check:hygiene` / `check:public-clean` / `scan:secrets` | Repo hygiene, public-site cleanliness, and secret scanning.                                                                                                                                  |
| `npx prisma validate`                                           | Prisma schema validation.                                                                                                                                                                    |

Latest verified results and known limitations are in `docs/FUNCTIONAL_REGRESSION_REPORT.md`, `docs/INDEPENDENT_AUDIT_REPORT.md`, and `docs/REMAINING_OWNER_ACTIONS.md`.
