# SPRINT 6 PLAN: Staff Roster, First-Login Gate, Attendance, and Expense Module

## Scope & Objectives
1. **First-Login Gate (`components/portal/FirstLoginGate.js` & API integration)**:
   - Enforce mandatory step sequence per PRD v2 §1.2 & CODING_STANDARDS.md §17:
     `TEMP_PIN -> PIN_CHANGED -> PROFILE_DRAFT -> EMAIL_VERIFIED -> PROFILE_COMPLETE -> ACTIVE`.
   - Camera selfie capture with face-in-frame guidance.
   - KYC document capture (Aadhaar masked `XXXX-XXXX-XXXX`, Voter ID, Driving Licence, PAN).
   - Bank/UPI details validation (IFSC/UPI pattern matching).
   - Encryption at rest via `lib/storage.js` and audit trail logging.
2. **Staff Roster & KYC Management (`components/portal/StaffRosterManager.js`)**:
   - Staff listing with status, jurisdiction, role, and category filters.
   - New staff registration modal (temporary/permanent/authority).
   - Masked KYC inspection with mandatory audit logging and reason prompt.
   - Dynamic ID card / pass generation with cryptographically signed Level-M QR tokens.
   - Deactivation and validity extension controls.
3. **Attendance & Shift Geofence Engine (`components/portal/AttendanceShiftTracker.js`)**:
   - GPS geofenced check-in / check-out with accuracy bounds and mock-location detection.
   - Shift events: START, PERIODIC_HEARTBEAT, MAINTENANCE, END.
   - Offline batch sync engine with clientEventId deduplication (idempotency).
   - Daily/monthly summary table with late/absent rule flagging and RFC-4180 CSV export.
4. **Employee Expense Engine (`lib/expenses/` & `components/portal/ExpenseManagementHub.js`)**:
   - Schema & Policies: 12 standard categories with configurable per-claim and per-day caps.
   - Petrol claims: Odometer start/end validation (`odometerEnd > odometerStart`), mileage calculation, and fuel rate verification.
   - Duplicate detection via composite hash (file hash + vendor + date + amount).
   - Approval workflow: Employee Submit -> Supervisor/DO Approval -> Owner Final Approval -> Paid & Payroll Settlement.
   - Advance Ledger integration: Balance tracking and automatic settlement against advances.
   - Owner Analytics: Spend by employee, category, job, month; top spenders; bill gallery; CSV/PDF export.
5. **Runtime Cleanliness**:
   - Replace any remaining `Math.random` instances in `lib/` with cryptographically secure random bytes/UUIDs.
6. **Portal Navigation Wiring**:
   - Integrate `staff`, `attendance`, `expenses`, and `gate` into `app/portal/page.js`.
7. **Verification & Testing**:
   - Authored `tests/sprint6-staff-attendance-expenses.test.js`.
   - Run gates: hygiene, public-clean, contrast, typecheck, tests, build.
