# PRD v2 (FINAL): M/S Dream Solutions Management Portal

**Platforms:** Admin/Command Web Portal + Private iOS and Android app
**Coverage:** Pan-India (West Bengal is the first live state)
**Supersedes:** PRD v1. Merges the owner's 13-module feature list, with fixes and additions (see `REVIEW_FIXES.md`).

---

## 0. Product Summary
A private, invite-only system for a CCTV business that sells, rents and installs cameras for elections, board exams, Durga Puja/Puja/Mela events, houses and factories. The owner controls staff, stock, rates, billing and authorities. Field staff and government authorities see only what their role and jurisdiction allow.

---

## 1. Authentication, First-Login Gate, RBAC

### 1.1 Login methods
| User | Login |
|---|---|
| Owner | Registered email + PIN, then **email OTP (2-step)**. Owner email comes from secure config, never hard-coded in the source |
| Technical Admin | Mobile or email + PIN + OTP |
| Field staff / Authority | 10-digit mobile + PIN **or** 6-digit OTP (SMS or WhatsApp, real gateway) |

### 1.2 MANDATORY FIRST-LOGIN GATE (new, applies to every ID type)
Any account that opens for the first time, or after an admin reset, must complete these steps in order. The dashboard stays locked until all are done:

1. **Change PIN.** The temporary PIN is rejected as the new PIN. Rules: 4–6 digits, no sequences (1234, 1111), no birth-year patterns, not the same as the phone number tail.
2. **Complete profile (full):**
   - Name, father's name, DOB, gender, photo (live camera capture)
   - **Email, then email OTP verification** (6 digits, 10-min expiry, 3 tries, 60-s resend)
   - Mobile (already verified), alternate/emergency contact
   - Address via cascading dropdowns (State → District → Sub-division → Block/Municipality → GP/Ward → Village → PIN)
   - KYC (Aadhaar masked, Voter ID, DL, PAN – see §5.5)
   - Bank/UPI (optional for temporary staff)
   - Accept the Terms, Privacy and Device-Responsibility declaration
3. **Device binding.** The device is registered and biometrics can be enabled.
4. **Dashboard opens** with a role-specific welcome tour.

Rules: the profile can be saved as a draft, but the dashboard is locked until the mandatory fields are complete. Authority and observer passes are short-lived, so they only do steps 1 and 2 (minimum fields: name, designation, mobile, email OTP).

### 1.3 PIN policy
- Temporary PIN is **random, single-use, expires in 48 h**. It is never the same default (the old "1234" is removed).
- PIN is sent in a **separate message** from the download/portal link.
- 5 wrong tries lock the account for 15 min; owner can unlock. Hashed with Argon2id.
- **PIN reset:** owner or Technical Admin can issue a new temporary PIN with one click. It forces the first-login gate again. Self-service reset via mobile/email OTP.

### 1.4 RBAC matrix
| Role | Scope |
|---|---|
| Proprietor (Owner) | Everything, including finance, rates, audit, loss reports |
| Technical Admin | Onboard staff, passes, hardware, bookings; **no** finance edits, rates or owner-only reports unless granted |
| Stock Authorised Person | Count, issue and receive stock; no rates and no finance |
| District Election Officer (DEO) | Own district only (all blocks, municipalities, booths below it) |
| Block Officer / Observer | Own block or municipality only |
| Examination Centre Superintendent | Own centre only, seal-room feeds |
| Puja / Event Organizer | Own pandal feeds and gates |
| Field Technician / Electrician | Assigned duty sites, geofenced attendance, fault updates |
Permissions (checkbox-based, owner-granted): ID creation, Live CCTV view, Fault logging, Invoice generation, Geofence override (**each override requires a reason and goes to the audit log, and the owner is alerted**).

**Enforcement:** jurisdiction isolation is enforced in the **database** (PostgreSQL Row-Level Security) as well as the API, so a DEO of one district can never read another district even if the API has a bug.

---

## 2. Executive Command Hub (3D)
- 3D hero banner (tilt, holographic camera, quick-jump buttons).
- KPI cards: New Bookings, Website Inquiries, Stock in Warehouse, Units Deployed, Revenue Received, Balance Due, Unseen Alerts.
- **NEW – Asset Health & Loss panel (owner-only):** see §4.6.
- Charts: 24-hour network/stream area chart (bandwidth, RTSP health, uptime); district distribution bar.
- **Quad live view:** 4 channels with telemetry HUD (bitrate, FPS, resolution, model). Demo mode uses simulated feeds, **production mode uses real RTSP → WebRTC/HLS gateway**, and a clear `[DEMO]` tag is shown in demo mode.
- Staff live GPS radar: online/offline, last heartbeat, distance from the assigned site.

---

## 3. Geo-Deployments & Jurisdiction (F3)
- Hierarchy: State → District → Sub-division/Block/Municipality → GP/Ward/Village → Booth/Venue/School → PIN.
- Scenario modules: Elections (booths, EVM strongroom, counting hall, flying-squad naka), Board Exams (question-paper vault, seal room, exam halls), Puja/Events (mega pandal, gates, VIP enclosure, barricades), plus House, Factory, Mela.
- Venue registration: district, block, municipality, village/ward, venue, booth no., PIN, lat/long (map search and pin lock), geofence radius.
- **Geofence default = 100 m** (50 m is available per venue). The check also uses GPS accuracy: if reported accuracy is worse than the radius, the app asks for a retake instead of wrongly failing the person.
- Staff assignment with auto distance validation.
- On-site fault audit statuses: Fully Operational, Signal Lost, Faulty Power Adapter, Broken Lens/Moisture, Physical Tamper Alert → instant dispatch request to the warehouse.
- Observer pass engine: 1/3/7/15/30 days or custom, signed QR/link, **one-click extension** without creating a new account.
- Authority dashboards roll up district → block → village → booth.

---

## 4. Hardware, Stock, Configuration, Loss (F4 + Warehouse)

### 4.1 Categories
CCTV cameras, laptops, desktops, monitors (21.5/32/43"), adapters (12V 2A, 12V 5A multi-channel box), UPS (600VA/1kVA), PoE switches (4/8/16), routers (WiFi/4G IoT SIM), Cat6 cable (per meter), NVR/DVR (4/8/16/32 ch), HDD (1/2/4/6 TB), memory cards, RJ45, clips, tools, fire alarms, printers.

### 4.2 Camera specification (all dropdowns)
Brand, model, form (Dome/Bullet/PTZ 360/Box), megapixel (2/3/4/5/8), transmission (IP-PoE, WiFi, 4G, Analog), IR range, audio, solar, IP rating, serial, barcode/QR, purchase date, warranty.

### 4.3 NEW – Laptop and Desktop Configuration Sheet
Every laptop/desktop is a configured asset with:
| Field | Notes |
|---|---|
| Brand/Model/Serial/Asset tag | barcode and QR label |
| Form | Laptop / Desktop / All-in-One |
| CPU (model, generation) | dropdown: i3/i5/i7/i9, Ryzen |
| RAM | 4/8/16/32 GB, type |
| Storage | SSD/HDD/NVMe, size |
| GPU | integrated/dedicated |
| Display | size, resolution |
| OS and licence | Windows version, key status |
| Network | MAC, Wi-Fi/LAN |
| Installed software | VMS/NVR client, browser, AnyDesk, antivirus |
| Peripherals | charger, mouse, bag |
| Health | battery %, disk SMART, last tested date |
| Purchase, warranty, vendor | alerts before expiry |
| **Config template** | e.g. "Webcasting Laptop: i5 or higher, 16 GB RAM, SSD ≥ 256 GB, LAN port". The system shows PASS/FAIL if a unit does not meet the template before it is allocated to a job |
Handover checklist: powered on, charger, software opened, photo of the unit, signature of the receiver.

### 4.4 Manifest allocator & live status
Assign quantities, serials and barcodes to booths/schools/pandals. Status: Allocated → In Transit → Installed & Verified → Faulty → Returned to Depot. Barcode/QR scanner with manual fallback.

### 4.5 Issue/Return register
Issue to staff or third-party committees with advance, project note, scan; returns with condition; automatic available vs deployed; per-person holding balance.

### 4.6 NEW – Asset Health and Loss Tracking (owner's request)
Every asset has a **condition**: `Working`, `Not Working (faulty)`, `In Repair`, `Damaged`, `Lost`, `Stolen`, `Written Off`.
**Owner "Loss and Fault" dashboard:**
- Total counts per category: **cameras, adapters**, UPS, laptops, desktops, HDD, cards, SIMs (not working / lost / stolen / damaged / in repair).
- Value of loss (₹) at cost; month/year trend.
- Breakdown by job/venue, by district, by responsible employee, by brand/model (shows which model fails most).
- Open vs resolved; mean repair time; repeat-failure units.
- **Loss report flow:** report (photo, reason, GPS, time) → owner/admin approval → mark Lost/Written-off → optional **recovery from the employee** (amount, instalments, advance adjustment, **requires owner approval and the employee's acknowledgment**).
- Alerts when a category's failure rate crosses a threshold or when issued items are overdue.
- Export: CSV/PDF.

### 4.7 Technology breakdown HUD
Form factor counts, transmission protocol counts, district allocation (including HQ reserve).

---

## 5. Staff, ID, KYC, Compliance (F6)

### 5.1 Onboarding
Owner creates a staff record (phone + temporary PIN). The system creates the auto ID: Permanent `DS-P-YYMM-NNNN`, Temporary `DS-T-YYMM-NNNN`, Authority `DS-A-…`. Project category: Election, Board Exam, Durga Puja, Industrial, House, Mela.
### 5.2 Invite via WhatsApp/SMS
Message 1: app download link, one-time portal link (`/portal?invite=<signed-token>`, **not** a guessable empId), duty venue and validity. Message 2 (separate): temporary PIN.
### 5.3 Employee 2-factor OTP verification before hardware handover
Select staff → send OTP (SMS/WhatsApp) → verify → handover is recorded with the OTP receipt.
### 5.4 Money
Advance ledger (amount, date, reason), wages, contract total, payments, balance; temp staff active-days counter with auto-expiry; **advance recovery from payroll** (new).
### 5.5 KYC
Aadhaar/Voter ID/DL/PAN images stored encrypted; **the full Aadhaar number is never stored**, only the last 4 digits (masked) with consent; live selfie capture; the inspector can view documents with the access logged.
### 5.6 Compliance certificate generator
Generates a certificate for election webcasting or board exam monitoring with a reference number, proprietor details, venue and booth list, printable. **Wording says "Installation and Monitoring Certificate issued by Dream Solutions"**. The portal does not claim government certification (no `[ECI CERTIFIED]` tag) unless the company holds a documented authorisation. Settings let the owner add the official authorisation reference if one exists.
### 5.7 Registry & export
Filters (Active, Expired, Temporary, Officer, Permanent), search, CSV export.

---

## 6. Website Inquiries (F7)
Real-time capture from the quote calculator, booking form and call-back pop-up (with CAPTCHA and rate-limit for spam). Inspector shows name, phone, email, service, scale, dates, address, budget. Pipeline: New → Reviewed → Contacted → Quoted → Approved → Completed → Cancelled. One-click WhatsApp reply with an inquiry reference. One-click convert to GST invoice. Duplicate lead detection (new).

## 7. Customer Bookings (F8)
Booking ID, event, party, venue, rental start/end, total, advance, balance; status New → Confirmed → In Progress → Completed → Cancelled; CSV export. **New:** availability check (stock vs overlapping bookings), overdue-return penalties, delivery challan with e-signature.

## 8. Rates & Brands (F9)
Daily rent and purchase price for every item; labour (electrician per camera point), venue setup fee, Cat6 per meter. Versioned with an effective date and an audit trail; **a change appears on the website in under 60 seconds**; old quotes keep their old rate. Brand manager (CCTV, IT, fire safety, storage) with custom brands reflected in the website filters.

## 9. Billing & GST (F10)
Customer/authority invoices, multi-line items, advance, payment method (UPI/Cash/NEFT/IMPS/Razorpay), auto subtotal/received/balance.
**Added (was missing):** GSTIN of the company and client, HSN/SAC per line, CGST+SGST or IGST by place of supply, sequential non-gapped invoice numbers per financial year, credit notes, PDF with QR, e-invoice readiness (turnover threshold flag), TDS note for government clients, payment reminders, receivables ageing report.

## 10. Attendance and Geofence Logs (F11)
GPS capture on login/report; distance in metres; **INSIDE/OUTSIDE** tag accuracy-aware; actions: Duty Start, Periodic Check, Hardware Maintenance, Duty End; IST timestamps; notes; snapshots; mock-location detection; compliance CSV export for officers/observers.

## 11. Security Audit and Alerts (F12)
Tamper-evident audit trail (**hash-chained**) of logins, PIN changes, onboarding, pass events, stock, deletions, rate changes, geofence overrides, KYC views. Confirmation modals for deletion/revocation. Alert centre: unseen counter, browser/push notification, "Mark All Seen".

## 12. Layout and Navigation
- Light/Dark one-click theme.
- **Command palette (Ctrl/Cmd + K)** plus keyboard shortcuts as `Alt+2…Alt+0`. The original F-keys clash with the browser (F5 refresh, F11 full-screen, F12 dev tools, F10 menu), so F-keys are optional and only mapped when the portal is installed as a PWA.
- Zero-emoji UI, SVG icons, monospace tags.

## 13. Extra Features Added for Better Management
| # | Feature | Benefit |
|---|---|---|
| 1 | QR/barcode asset labels and label printing | fast scanning |
| 2 | Warranty and AMC tracker with expiry alerts | claim on time |
| 3 | Preventive maintenance schedule | fewer faults |
| 4 | Repair vendors, tickets and cost history | repair cost per device |
| 5 | Purchase orders and vendor ledger | stock refill control |
| 6 | Expense tracking per job (fuel, labour, travel) | true job profit |
| 7 | Job P&L and profit per customer | pricing decisions |
| 8 | Payroll (daily/monthly, overtime, advance recovery) | clean accounts |
| 9 | Offline mode for field apps | works in remote booths |
| 10 | Photo proof of install/dismantle (geo-tagged, time-stamped) | disputes |
| 11 | Customer delivery challan with e-signature | proof of handover |
| 12 | Rental overdue alerts and penalty rules | recover late returns |
| 13 | Depreciation and asset book value | owner insight |
| 14 | Automatic daily backup and restore drill | data safety |
| 15 | Multi-language (EN, HI, BN) | field staff comfort |
| 16 | Role-based dashboards and saved filters | focus |
| 17 | Global search (employee, serial, booking) | speed |
| 18 | Data import wizard (Excel) for stock and venues | fast setup |
| 19 | Emergency "SOS" button for field staff | safety |
| 20 | Weekly owner summary via WhatsApp/email | no need to log in |

## 14. Non-Functional Requirements
Security: TLS, Argon2id, short JWT + rotating refresh, RLS, encrypted KYC, MASVS L1, DPDP Act 2023 (consent, retention, deletion). Performance: p95 < 300 ms, cold start < 2.5 s, 60 fps. Availability 99.5%. Daily backups, 30-day retention. Accessibility WCAG AA. Scale 500 users.

## 15. Architecture
Flutter (iOS/Android) + Next.js admin PWA; NestJS API; PostgreSQL + PostGIS (RLS); Redis; S3-compatible storage; MSG91/Twilio SMS, WhatsApp Cloud API, email (SES/SendGrid) for OTP; FCM; MediaMTX or similar RTSP→WebRTC/HLS gateway; Google Maps with an OSM fallback; Razorpay.

## 16. Data Model Additions (v2)
`profile_completion, email_verifications, pin_history, asset_condition_events, loss_reports, recovery_plans, asset_config_specs, config_templates, handover_checklists, warranties, maintenance_plans, purchase_orders, expenses, payroll_runs, invoices (gst fields), credit_notes, audit_chain`.

## 17. Success Metrics
100% of new accounts finish the first-login gate before reaching the dashboard; 0 devices without a known holder or condition; owner can see loss/fault counts in 1 tap; rate change on the website in < 60 s; stock audit mismatch < 1%; zero cross-jurisdiction data leaks in tests.

## 18. Risks
| Risk | Mitigation |
|---|---|
| Booth data scattered across state sites | State-by-state import, verification flags |
| OTP cost/delivery failure | Fallback channel (SMS ↔ WhatsApp ↔ email) |
| False geofence failures | Accuracy-aware checks, override with audit |
| Employee dispute on loss recovery | Approval and acknowledgment flow, photos, audit |
| Legal claims on "official certified" | Neutral certificate wording, authorisation reference field |
| Real CCTV streaming load | Dedicated gateway, adaptive bitrate, tiles on demand |
