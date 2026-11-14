# SPRINT 7 PLAN: Portal Business Modules & Authority Governance

## Scope & Deliverables
1. **Inquiry Pipeline & Lead Conversion (`components/portal/InquiryPipelineManager.js`)**:
   - Kanban status stages: `NEW`, `CONTACTED`, `SURVEY_SCHEDULED`, `CONVERTED`, `CLOSED_LOST`.
   - Duplicate spam detection (24h phone/email debounce).
   - 1-click conversion from qualified lead directly into customer booking.
2. **Customer Bookings & Ledger (`components/portal/CustomerBookingsManager.js`)**:
   - Booking registry with customer name, phone, event dates, venue location, package breakdown, advance paid, and balance due.
   - Calendar availability tracker and 1-click invoice generation.
3. **Regional Rate Matrix (`components/portal/RateMatrixManager.js`)**:
   - Editable tariffs across CCTV packages, daily election surveillance, and AMC.
   - Immediate synchronization to public website estimator (<60s requirement) with historical rate snapshotting.
4. **Billing, GST & Job P&L Engine (`components/portal/BillingGstManager.js`)**:
   - Sequential, non-gapped GST invoice generation (`INV-YYMM-NNNN`) and credit notes (`CRN-YYMM-NNNN`).
   - Dynamic intra-state (CGST 9% + SGST 9%) vs inter-state (IGST 18%) tax engine using verified company GSTIN.
   - Receivables Ageing report (0-30, 31-60, 61-90, 90+ days).
   - Job P&L ledger tracking revenue, hardware allocations, and employee expenses.
5. **Cryptographic Audit & Alert Center (`components/portal/AuditAlertCenter.js`)**:
   - Real SHA-256 genesis-to-head tamper verification engine with instant tamper detection.
   - Filterable audit trail by actor ID, role, action, and entity.
   - Central alert feed supporting all 12 PRD alert categories with dismissal tracking.
6. **Authority Governance & Compliance Certificates (`components/portal/AuthorityDashboard.js`)**:
   - Scoped read-only access by district jurisdiction for DEO, Police Inspectors, and School Authorities.
   - Cryptographically stamped Compliance Certificate generator using real company profile metadata.
7. **Live Feeds & HLS Camera Quad-Viewer (`components/portal/LiveStreamQuadViewer.js`)**:
   - Camera registry from DB/env (RTSP->HLS/WebRTC).
   - 1x1, 2x2, 4x4 layout selector with timecode HUD and real ping telemetry.
   - Strict `[DEMO]` labeling on simulated streams and empty state when unconfigured (HARD-03, HARD-04).
8. **Portal Shell Wiring & Quality Gates**:
   - Wire all components into `app/portal/page.js`.
   - Comprehensive test suite in `tests/sprint7-portal-business-modules.test.js`.
   - Execute all 6 gates: hygiene, public-clean, contrast, typecheck, tests, build.
