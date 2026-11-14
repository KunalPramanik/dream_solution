# Mobile Distribution Guide & User Operations Manual
**M/S Dream Solutions Management Portal** (v2.0.0 Production Release)

---

## Part 1: Mobile Private Distribution Guide

The Dream Solutions portal is delivered as an offline-first PWA for web browsers, and packaged as private native mobile apps for Android and iOS using Capacitor.

### 1. Android Private Distribution (APK / AAB)

#### A. Architecture & Prerequisites
- Framework: Capacitor 6 + Next.js PWA container
- Android SDK: API Level 34 (Android 14) minimum target API 24 (Android 7.0)
- Offline Storage: Local IndexedDB / SQLite with idempotent sync batch processor

#### B. Production Keystore Generation
```bash
keytool -genkey -v -keystore dreamsolutions-release.keystore \
  -alias dreamsolutions -keyalg RSA -keysize 2048 -validity 10000 \
  -dname "CN=M/S Dream Solutions, OU=Surveillance Operations, O=Dream Solutions, L=Burdwan, ST=West Bengal, C=IN"
```

#### C. Build and Sign Commands
```bash
# 1. Export static Next.js production bundle
npm run build

# 2. Sync web assets into Android project
npx cap sync android

# 3. Compile signed Release APK / App Bundle (AAB)
cd android
./gradlew bundleRelease
./gradlew assembleRelease
```

#### D. Private Distribution Channels
- **Direct Enterprise APK Download**: Hosted via secure private portal endpoint (`/app/download/android?token=<signed-token>`).
- **Google Play Internal App Sharing**: For invited technician testers.
- **MDM / Enterprise Provisioning**: Zero-touch deployment for dedicated surveillance tablets.

---

### 2. iOS Private Distribution (TestFlight & Custom App)

#### A. Architecture & Prerequisites
- Target: iOS 16.0+ (iPhone and iPad)
- Capabilities: Camera (KYC & QR barcode scanner), Location (Geofenced attendance), Push Notifications (FCM / APNs)

#### B. Distribution Channels
- **Apple TestFlight**: Up to 10,000 external field testers via private invite links.
- **Apple Business Manager (Custom Apps)**: Private enterprise distribution directly to Dream Solutions managed Apple IDs without public App Store indexing.

---

## Part 2: Operations & User Manual

### 1. Proprietor & Admin Workflow

#### A. Staff Onboarding & WhatsApp Invites
1. Navigate to **Staff & Passes** (`Alt+5`).
2. Click **New Staff Member** (`Alt+N`).
3. Enter Name, Mobile Number, Role (`technician`, `stock_manager`, `deo`, etc.), and Duty Venue.
4. System automatically issues two separate WhatsApp messages:
   - **Message 1**: Portal download link with single-use signed token (`/portal?invite=<token>`).
   - **Message 2**: Random 6-digit CSPRNG Temporary PIN.

#### B. First-Login Security Gate
Every user (Proprietor, Admin, Technician, Authority) is subject to the server-enforced 4-step security gate:
1. **Change PIN**: Temporary PIN is rejected. Must be 4–6 digits, non-sequential, non-repetitive, and not match birth year or phone tail.
2. **Complete Profile**: Personal details, cascading address dropdowns (State → District → Sub-division → Block → Village → PIN), and KYC document capture (Aadhaar is masked to `XXXX-XXXX-NNNN`).
3. **Verify Email**: 6-digit CSPRNG OTP sent to registered email with 10-minute expiry and 3-try lockout.
4. **Device Binding**: Mobile hardware signature bound to account.

#### C. Executive Command Hub & Quad View
1. Navigate to **Command Hub** (`Alt+2`).
2. Monitor real-time KPIs: Active Bookings, Website Inquiries, Stock in Warehouse, Units Deployed, Revenue Collected, and Unseen Alerts.
3. View **Quad CCTV Feeds**: 4-channel real-time grid. Simulated feeds clearly display the `[DEMO]` ribbon; production feeds stream real RTSP/WebRTC feeds.
4. Inspect **Staff Live GPS Radar**: Track active technician locations, distance from assigned venues, inside/outside geofence status, and emergency SOS alerts.

#### D. Technical Compliance Certificates
1. Navigate to **Authority & Compliance** (`Alt+9`).
2. Click **Generate Compliance Certificate**.
3. Select Venue, commissioned camera points, and webcasting operators.
4. System generates official **Installation and Monitoring Certificate issued by Dream Solutions** with a unique sequential ID (`CERT-YYMM-NNNN`), cryptographic SHA-256 signature, and printable HTML/PDF. Note: Neutral wording is strictly enforced (zero unauthorized claims).

#### E. GST Invoicing & Payments
1. Navigate to **Billing & GST** (`Alt+8`).
2. Convert approved Bookings or Inquiries into GST invoices with non-gapped sequential numbering (`DS/26-27/NNNN`).
3. Differentiates Intrastate (CGST 9% + SGST 9%) vs Interstate (IGST 18%), applies Section 51 TDS (2%) on government contracts exceeding ₹2.5 lakh, handles Reverse Charge Mechanism (RCM), and exports Receivables Ageing reports.
4. Record multi-channel payments (UPI, Cash, NEFT, IMPS, Razorpay) with dynamic UPI QR intent URLs.

---

### 2. Field Technician Workflow

#### A. Daily Attendance & Geofenced Check-In
1. Open mobile app on-site at assigned venue.
2. App captures GPS coordinates and accuracy rating.
3. If inside venue geofence (default 100m radius), attendance is logged as `[INSIDE]`.
4. If GPS accuracy is insufficient (e.g. indoors under tin roof), app prompts for a high-accuracy retake.
5. If outside geofence, technician may submit an **Override Request** with a mandatory reason (≥10 characters), which alerts the owner and records to the audit log.

#### B. Hardware Fault Reporting & Instant Dispatch
1. If a camera, power adapter, or cable fails on-site:
2. Open **Fault Logging** (`Alt+Shift+F`).
3. Scan asset barcode or enter serial number.
4. Select condition (`Signal Lost`, `Faulty Power Adapter`, `Broken Lens/Moisture`, `Physical Tamper`).
5. Attach photo proof and notes.
6. Submitting immediately shifts asset condition in depot to `FAULTY` and triggers an **Instant Dispatch Request** (`DSP-YYMM-NNNN`) to warehouse staff.

#### C. Emergency "SOS" Button
1. In high-risk field emergencies (barricade collapse, electrical surge, physical interference):
2. Press the red **EMERGENCY SOS** button in the app header.
3. Transmits exact GPS coordinates and venue context to the central control room and proprietor dashboard with `CRITICAL` priority.

#### D. Works Offline Then Syncs
1. In remote polling stations or rural pandals with intermittent network coverage:
2. All shifts, periodic check-ins, and maintenance notes are stored in local offline queue.
3. When network connectivity is restored, the mobile client executes an idempotent batch sync (`POST /api/v1/deployments/sync`) reconciling all queued events in chronological order without duplication.
