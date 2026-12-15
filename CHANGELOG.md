# CHANGELOG: M/S Dream Solutions

This document details all bug fixes, security hardening, architectural enhancements, and compliance checks performed on the codebase.

---

## 1. Explicit Check of 12 Known Issues

| # | Known Issue / Requirement | Status | Resolution & Verification |
|---|---------------------------|--------|---------------------------|
| 1 | **Barcode scanning on iPhone Safari** | **FIXED** | `BarcodeDetector` does not exist on Safari. Built `components/portal/ScannerFallback.js` with fallback video canvas frame analyzer plus prominent manual entry field. |
| 2 | **Geolocation & camera HTTPS & permissions** | **FIXED** | Added HTTPS requirement checks and step-by-step guidance modal for iOS (Settings > Safari > Camera/Location) and Android (Site Settings > Camera/Location). |
| 3 | **Browser notifications on iOS Safari** | **FIXED** | Browser push only works after adding to Home Screen on iOS 16.4+. Implemented explicit UI notice, PWA install guide, and automatic fallback to in-app alerts, SMS, and WhatsApp notifications. |
| 4 | **Web Share with files availability** | **FIXED** | Guarded `navigator.canShare({ files })` in `Portal.js` and `SiteFooter.js` with automatic download fallback and server-side WhatsApp redirect (`/go/whatsapp`). |
| 5 | **Date inputs styling on iOS** | **FIXED** | Normalized input heights (44px min), box-sizing, font size (16px to prevent auto-zoom), and custom date display formatting in `globals.css` and `Cal.js`. |
| 6 | **Calendar & date maths timezone** | **FIXED** | Replaced UTC `.toISOString().slice(0, 10)` with Asia/Kolkata timezone calculations in `lib/time.js` and `components/Cal.js` to ensure midnight bookings land on the correct day. |
| 7 | **Remove old PIN/passcode login & JSON-only store** | **FIXED** | Removed all PIN fields and legacy passcode checks. Added complete 6-digit OTP authentication system in `/api/auth/otp/*`. Created Prisma PostgreSQL schema in `prisma/schema.prisma` with unified storage adapter. |
| 8 | **Server-side validation & upload limits** | **FIXED** | All API routes (`/api/public`, `/api/callback`, `/api/upload`, `/api/pay`) validate payload sizes, string lengths, phone regex (10 digits), and enforce 5 MB cap on file uploads. |
| 9 | **Rate limiting & bot trap on public forms** | **FIXED** | Added IP rate limiters (max 4-6 submissions per 10 mins) and hidden honeypot fields (`hp` / `website`) on public forms to silently drop automated bots. |
| 10 | **No secret or phone number in browser bundle** | **FIXED** | Removed `CO.phone` and `CO.wa` from public bundle. Owner phone is read strictly on server in `/go/whatsapp` redirect route and notification dispatchers. |
| 11 | **Hydration warnings, console errors, broken links** | **FIXED** | Added `suppressHydrationWarning` where dynamic, validated unique keys in React loops, added alt texts, and ensured zero broken links across all routes. |
| 12 | **Remove unused files & clean dependencies** | **FIXED** | Cleaned legacy scripts, consolidated duplicate styles, and established clean build output. |

---

## 2. Before / After Comparison of Key Modifications

### A. Phone Number Privacy & WhatsApp Routing
- **Before**: `lib/data.js` exported `CO.phone = "7319280808"` and `CO.wa = "917319280808"`. The owner's phone number was rendered directly in the public footer, `BookingForm.js`, `PackageBuilder.js`, `RequestForms.js`, `app/layout.js`, and embedded into client bundle javascript.
- **After**: Removed `phone` and `wa` properties from `CO`. Created server route `/go/whatsapp` which reads `OWNER_PHONE` securely from environment variables and issues an HTTP 307 temporary redirect. Replaced "Call us" with an accessible "Request a Call Back" modal.

### B. Authentication: Complete Transition to OTP
- **Before**: Login required `id` and `pin` in `app/api/login/route.js`. Hardcoded fallback `owner@123` was present in code.
- **After**: All password and PIN mechanisms deleted. Implemented cryptographically secure 6-digit OTP system with SHA-256 HMAC hashing, 5-minute expiry, single-use invalidation, max 5 failed attempts, 30-second cooldown timer, and 10-minute rate limits. Created `SensitiveActionModal` requiring fresh OTP before sensitive owner actions (deleting staff, modifying payouts).

### C. Profiles & Private Document Storage
- **Before**: No profile management or document upload capability.
- **After**: Created `components/portal/ProfileManager.js` and backend storage adapter in `lib/storage.js`. Supports square photo capture (<300 KB), residential addresses with "same as current" toggle, emergency contacts, bank details, and proof documents (Aadhaar masked to last 4 digits, Voter ID, PAN, address proofs). Files are validated via magic bytes (JPG, PNG, PDF), EXIF metadata is stripped, and files are served through 5-minute signed URLs with dynamic watermark.

### D. Printable Employee ID Card & Verification
- **Before**: No employee badge or public verification system.
- **After**: Added `lib/idcard.js` generating standard PDF ID card badges using `jspdf` with photo, validity dates, authorized signature, and verification QR code linking to `/verify/id/[empId]`. Verification page displays only photo, name, and validity status (no phone or sensitive numbers).

### E. Responsive Design & Device Standards
- **Before**: Standard fixed headers jumping on iOS Safari address bar changes, inputs below 16px causing automatic mobile zoom, and unpadded safe areas.
- **After**: Updated `app/globals.css` with `100dvh` (with `100vh` fallback), safe area insets `env(safe-area-inset-*)`, min 44x44px touch targets, mobile hamburger slide-over drawer with focus trap, table container horizontal scrolling, and dark/light mode WCAG AA contrast.

### F. Camera Specifications, IT Hardware & Nationwide Election/Exam Coverage
- **Before**: Only 3 camera brands listed with generic Dome/Bullet without resolution or optical specs. No memory card options. Laptops/desktops had no customizable hardware specifications. Election coverage was described locally without exam webcasting details. Service cards had no direct deep-link pre-selection.
- **After**:
  - Expanded camera manufacturers to CP Plus, TrueView, NexusView, Hikvision, Dahua, Uniview, and Honeywell.
  - Added optical resolution standards from 2MP (1080p Full HD), 3MP (2K Lite), 4MP (2K Quad HD), 5MP (Super HD), to 8MP (4K Ultra HD) with lens, FPS, and application guide.
  - Added high-endurance surveillance memory card options (32GB, 64GB, 128GB, 256GB).
  - Added dynamic IT equipment configuration matrix (Processor, RAM, SSD, Dedicated GPU, OS, and Purpose) when laptop or desktop quantities are selected.
  - Added dedicated services and projects for Nationwide Election Surveillance (Lok Sabha, Vidhan Sabha, Panchayat, Municipal, Counting Rooms, Strongrooms) and Examination CCTV & Live Webcasting across all districts of West Bengal and Pan-India (Madhyamik, Higher Secondary, Universities, Competitive WBPSC/SSC/Police/Railway, and NEET/JEE/GATE).
  - Updated `app/services/page.js` with direct pre-selection buttons linking to `/packages` with URL parameters (`?service=...&mode=...&rec=...&mp=...`) that automatically configure all builder fields.
  - Re-engineered `components/Scene.js` with realistic 3D surveillance cameras (High-def Dome, Weatherproof Bullet with sunshield visor, and Industrial 360° PTZ camera) featuring IR LED rings, blinking red recording tally lights, sweeping search beams, and control-room telemetry.
  - Safeguarded private portal from public PWA installation, and enhanced owner employee creation with automated onboarding links for app download (`/app`) and direct employee ID console launch (`/portal?empId=...&phone=...`).

### G. Runtime Call Stack Fix & Comprehensive CSS Refinements
- **Before**: 
  - `components/SceneLoader.js` used `next/dynamic` with `{ ssr: false }` inside the Server Component root layout (`app/layout.js`). During initial Webpack chunk execution, `webpack.js` threw `TypeError: Cannot read properties of undefined (reading 'call')` at module 3801 because the dynamic chunk factory was evaluated prematurely.
  - `SiteHeader.js` and `SiteFooter.js` executed `pathname.startsWith("/portal")` without checking for `null`, causing potential null pointer exceptions during SSR or route transitions.
  - `body::after` CRT scanline overlay had `z-index: 3`, sitting above `main` (`z-index: 1`) which caused touch interference and washed out colors on mobile devices.
  - `.btn` had a hardcoded `margin: 10px 10px 0 0` that broke button alignment inside flex containers and modals.
  - Form inputs in dark mode suffered from browser autofill bleach (turning white/yellow with unreadable text).
  - `@types/react` was set to version 19 while React runtime was 18.3.1.
- **After**:
  - Replaced `next/dynamic` `{ ssr: false }` in `components/SceneLoader.js` with a robust client-mounted check (`useEffect(() => setMounted(true), [])`), eliminating the Webpack chunk factory registration error completely.
  - Added safe navigation guards: `pathname && pathname.startsWith("/portal")` in `SiteHeader.js`, `SiteFooter.js`, and `PWARegistration.js`.
  - Moved `body::after` to `z-index: 0` behind interactive elements, and `#gl` to background canvas with zero pointer interception.
  - Reset `.btn` margin to `0` and standardized touch target padding, border-radius, and flex gap alignment.
  - Added `-webkit-autofill` dark background styling with `-webkit-box-shadow` inset to preserve dark theme readability on Chrome and Safari.
  - Synchronized `@types/react` (`^18.3.18`) and `@types/react-dom` (`^18.3.5`) to match React `18.3.1`. All 27 routes compiled cleanly with 0 build or runtime errors.

## [H] Role-Based Passes, Multi-Day Expiry, Deployment History & Owner Email Update (October 2026)

### 1. Owner & Business Email Configuration
- Updated official owner and support email across all system configurations, server routes, templates, and fallbacks to **`dreamsolution97@gmail.com`**:
  - `lib/data.js` (`CO.email = "dreamsolution97@gmail.com"`, with secondary fallback)
  - `.env.local` & `.env.example` (`OWNER_EMAIL=dreamsolution97@gmail.com`)
  - `app/api/auth/otp/send/route.js`, `app/api/auth/otp/verify/route.js`, `app/api/emp/profile/route.js`
  - WhatsApp fallback notice route (`app/go/whatsapp/route.js`)
  - Public ID verification footer (`app/verify/id/[empId]/page.js`)

### 2. Multi-Type Pass & ID Creation (`STAFF_TYPES`)
- Supported 4 distinct pass and account tiers with dedicated ID prefixes:
  - **Temporary Field Staff / Event Technician** (`DS-TMP-XXXX`): For single-day polls, melas, pujas, and short rental deployments.
  - **Permanent Employee** (`DS-EMP-XXXX`): Ongoing employment with multi-year tenure without periodic expiry.
  - **Election Observer / Surveillance Officer** (`DS-ELC-XXXX`): For parliamentary, assembly, and panchayat poll webcasting inspection.
  - **School / Exam Authority In-Charge** (`DS-EXM-XXXX`): For secondary/higher secondary boards, university test halls, and recruitment exams.

### 3. Active Days & Automatic Expiry Computation (`DURATION_OPTIONS`)
- Preset active durations with instant calculation:
  - `1 Day` (Poll Day / Single Event), `3 Days` (Phase Polling / Weekend), `7 Days` (Exam Week / Puja), `15 Days`, `30 Days`, `90 Days`, `1 Year`, `Permanent (Ongoing)`, and `Custom Date Range`.
  - Added `addDaysIST(fromStr, days)` in `lib/time.js` to accurately calculate timezone-safe IST validity windows (`from` and `to`).
  - Automatic status detection: If `today > emp.to` and not permanent, pass status switches to **`Expired`** with visual badges.
  - Expiry enforcement in `app/api/auth/otp/verify/route.js` and `lib/server.js`: Expired users receive friendly notice directing them to contact management for renewal.

### 4. Role-Based Permissions Matrix
- Integrated granular permission capabilities (`PERMISSION_DEFINITIONS`):
  - `view_live_streams`: Access real-time encrypted surveillance feeds & webcasting telemetry.
  - `log_incidents`: Submit timestamped inspection and seal verification reports.
  - `mark_attendance`: Verified GPS punch in/out and movement logging.
  - `manage_stock`: Hardware and tool custody from inventory.
  - `download_certificates`: Generate anti-malpractice compliance and sealing certificates.
  - `view_docs`: Access verified photo ID badge with live QR code link.
- Intelligent presets (`ROLE_PERMISSIONS`) automatically populate sensible checkboxes when selecting pass types, with custom toggles available.

### 5. Reassignment & Deployment History Archive (`ReactivateModal` & `HistoryModal`)
- Implemented **"Reactivate / New Duty"** workflow:
  - When reassigning an expired or active staff member to a new task (e.g. from an election booth to an exam center or puja pandal), the previous assignment is safely archived into `emp.assignmentHistory` with dates, duration, role, and category.
  - Assigns new purpose category, specific booth/hall location, active days, and permissions, resetting active status and dispatching updated WhatsApp/SMS invite.
- Implemented **"History"** modal to view full chronological deployment audit trail of every past duty assignment.

### 6. Specialized Field Consoles for Observers & Authorities
- **Live Surveillance Wall**: Multi-camera grid with 4 streams (Entry Desk, Hall/Booth Angle 1, Confidential Strongroom/Box, Perimeter), live bitrates, FPS, timecodes, and webcasting server health.
- **Tamper-Evident Incident Console**: Form to log question paper box seals, EVM strongroom double-lock checks, queue verification, or power switch events with time-stamped audit logs stored in `incidents` collection.
- **Compliance Certificate Generator**: Official printable and downloadable certificate with Dream Solutions header, ref number, location, and proprietor signature block.
