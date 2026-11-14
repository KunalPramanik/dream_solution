# Sprint 4 Plan: Public Website Rebuild & Frontend Optimization

**Sprint:** 4  
**Branch:** `sprint/4-public-website-rebuild`  
**Base Commit:** `b534366` (Sprint 3 release)  
**Status:** In Progress  
**Author:** Antigravity Agent  
**Date:** 2026-11-15  

---

## 1. Objectives & Scope

Sprint 4 delivers a professional, high-performance, and trustworthy marketing site for **M/S Dream Solutions** adhering to Glassdoor-style trust patterns and Stripe-style clarity per `00_MASTER_PROMPT.md`, `01_SPRINT_PLAN.md`, and `02_DESIGN_SYSTEM.md`.

Key Deliverables & Resolved Findings:
1. **Three.js Isolation & GPU Disposal (`FE-01`, `FE-02`, `FE-04`):**
   - Remove `<SceneLoader />` from `app/layout.js`. Three.js is exclusively lazy-loaded on the Home route (`/`) via `next/dynamic`.
   - Harden `components/Scene.js` with full recursive material/geometry disposal, context loss listeners, and `prefers-reduced-motion` static fallback to prevent memory and GPU leaks.
2. **PackageBuilder Split-View Refactoring (`FE-03`, `CLEAN-03`):**
   - Refactor monolithic `components/PackageBuilder.js` into modular components and `usePackageEstimate` hook with `useMemo`.
   - Implement Stripe Checkout style split-view layout (steps left, sticky price summary right with GST itemization).
3. **4-Step Booking Wizard (`UX-02`, `CLEAN-03`):**
   - Upgrade `components/BookingForm.js` to a structured 4-step wizard: Event/Site → Package → Location & Date → Advance Payment.
   - Wire input masks (`PhoneInput`), validation on blur, and Razorpay integration.
4. **Standard QR Code Engine (`HARD-07`):**
   - Replace fake `lib/qrcode.js` with production `qrcode` npm package.
   - Author automated decode verification tests using `jsqr`.
5. **Codebase Cleaning (`CLEAN-01`, `CLEAN-02`, `CLEAN-03`):**
   - Delete dead `lib/store.js` (`CLEAN-01`).
   - Delete cryptic `lib/geo.js` and create unified `lib/geo/distance.js` (`CLEAN-02`).
   - Eliminate single-letter/cryptic variables in forms and public components (`CLEAN-03`).
6. **DigiLocker / Apple Wallet Style Staff Verification (`/verify/id/[empId]`):**
   - Redesign staff pass verification with verified timestamp, masked Aadhaar, and scannable QR.
7. **Public Trust Strip & Glassdoor Patterns:**
   - Display registered proprietor Gopal Chakraborty, GSTIN, PAN, and real business metrics from company profile.
8. **Automated Verification:**
   - Authored test suite `tests/sprint4-public-website.test.js` validating QR decode, geodesic distance, package estimator, and 3D layout isolation.

---

## 2. Target Files & Touch Points

| File Path | Nature | Purpose |
|---|---|---|
| `app/layout.js` | Modify | Remove `<SceneLoader />` so Three.js is not loaded on all pages (`FE-01`). |
| `app/page.js` | Modify | Add lazy-loaded dynamic hero 3D scene on Home only. |
| `components/Scene.js` | Modify | Implement full GPU disposal, context loss handling, and reduced motion fallback (`FE-02`). |
| `lib/qrcode.js` | Rewrite | Replace pseudo-QR with real `qrcode` package (`HARD-07`). |
| `lib/geo/distance.js` | New | Clean, typed geodesic distance calculator (`CLEAN-02`). |
| `lib/geo.js` | Delete | Remove cryptic single-letter legacy file (`CLEAN-02`). |
| `lib/store.js` | Delete | Remove legacy polling store (`CLEAN-01`). |
| `lib/form-utils.js` | New | Clean form helpers (`generateUid`, `useSimpleForm`). |
| `components/RequestForms.js` | Modify | Update imports from `lib/form-utils.js`. |
| `components/packages/*` | New | Modular package estimator components and `usePackageEstimate` hook (`FE-03`). |
| `components/PackageBuilder.js` | Modify | Rewrite using split-view layout and `usePackageEstimate` (`FE-03`). |
| `components/BookingForm.js` | Modify | 4-step wizard with validation and accessible UI components (`UX-02`). |
| `app/verify/id/[empId]/page.js` | Modify | Redesign wallet-style pass with real QR code and masked PII. |
| `docs/DECISIONS.md` | Modify | Append ADR-016 and ADR-017. |
| `tests/sprint4-public-website.test.js` | New | Unit tests for QR decode, distance math, package estimator, and layout. |
| `tests/run-all-tests.js` | Modify | Add Sprint 4 test suite. |

---

## 3. Risks & Mitigations

1. **Three.js Bundle Leak to Other Routes:**
   - *Risk:* Importing Three.js directly in components loaded across multiple routes increases First Load JS.
   - *Mitigation:* `app/layout.js` contains no 3D scene; only `app/page.js` dynamically loads the hero scene.
2. **QR Code Scanning Reliability:**
   - *Risk:* Generated QR codes may fail to scan under poor field lighting or damaged screens.
   - *Mitigation:* Use ISO/IEC 18004 standard Level-M error correction (recovering up to 15% damaged data) and test decodability with `jsqr`.
3. **Form Calculation Precision:**
   - *Risk:* Estimator package calculations drifting due to float rounding.
   - *Mitigation:* All internal arithmetic is performed in integer paise before formatting as rupees.
