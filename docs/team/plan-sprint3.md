# Sprint 3 Plan — Portal UI-to-API Wiring, Role-Based Nav & Dynamic Loading

## Completed Deliverables
1. Created `lib/api/portal-client.js` (`portalFetch`) with `credentials: "include"` and automatic `Idempotency-Key` headers on mutations.
2. Refactored all 9 disconnected `"use client"` portal modules (`AuthorityDashboard`, `LiveStreamQuadViewer`, `BillingGstManager`, `CustomerBookingsManager`, `InquiryPipelineManager`, `RateMatrixManager`, `AttendanceShiftTracker`, `ExpenseManagementHub`, `AuditAlertCenter`) to use `portalFetch("/api/v1/...")`, removing direct server `lib/` imports and hardcoded `"DS-OWNER-01"` actor IDs.
3. Replaced hardcoded `District Deployment Fleet` in `ExecutiveCommandHub.js` with live `telemetry.districtDistribution` + empty state.
4. Added role-based navigation filtering (`getVisibleNavItems`) to `PortalSidebar.js` and passed `userRole` from `PortalLayout.js`.
5. Converted all 16 portal module imports in `app/portal/page.js` to `next/dynamic` code-split chunks and updated login/gate redirect paths.
