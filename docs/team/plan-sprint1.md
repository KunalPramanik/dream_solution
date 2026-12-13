# Sprint 1 Plan — Security Criticals & Failure Scenarios

## Tasks
1. **S1-1 (Backend + Security):** Replace unauthenticated `GET` & manual `verifyToken()` with `requireAuth(roles)` across `staff/{roster,kyc,ledger,extend,handover-otp}`, `inventory/{dashboard,loss-report,movement}`, and `commercial/{bookings,brands,rates}`.
2. **S1-2 (Backend):** Fix `generateSignedDocUrl` in `lib/storage.js:137` to return `/api/v1/storage/file/<fileId>?token=...` and migrate `app/api/upload/route.js` from legacy `session()` to `requireAuth()`.
3. **S1-3 (Backend + Security):** Fetch authoritative payment amount & status from Razorpay API in `app/api/pay/verify/route.js` instead of trusting client `amount`/`amountPaise`.
4. **S1-4 (Frontend):** Fix React Rules of Hooks violation in `components/SiteHeader.js` and `await params` in `app/verify/id/[empId]/page.js`.
5. **S1-5 (Tester + Security Auditor):** Add `tests/sprint1-security-audit.test.js` and sign off the 20-point checklist in `docs/security/report.md`.
