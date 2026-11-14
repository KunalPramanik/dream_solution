# Codebase Audit Baseline & Release Readiness Assessment (Supersedes Legacy Sprint 11 Report)

**Date of Audit Baseline:** November 2026  
**Proprietor:** Gopal Chakraborty (`M/S Dream Solutions`, West Bengal, India)  
**Status:** **AUDIT BASELINE IDENTIFIED — REBUILD IN PROGRESS**  
**Findings Count:** 45 Identified Deficiencies Across 9 Categories  

> [!WARNING]
> **Historical Accuracy Correction (TEST-05):**  
> Previous versions of this document prematurely claimed "100% GREEN - RELEASE READY" status. A rigorous full-stack audit revealed 45 architectural, security, and performance deficiencies across the repository. This document replaces those legacy claims with an evidence-based audit baseline and tracks the remediation roadmap across Sprints 0 through 10.

---

## 1. Executive Summary of Audit Findings

The comprehensive codebase audit conducted prior to architectural rebuild identified critical vulnerabilities and architectural flaws that precluded production release:

1. **Broken Test Runner (TEST-01):** 10 test suites ran async test runners without top-level `await`, causing race conditions and state corruption during sequential execution.
2. **Data Persistence Gaps (BE-02):** The backend relied heavily on module-scoped JavaScript `Map` instances (`users`, `stockLedger`, `venues`, `invoices`, `staffStore`, `auditChain`), causing immediate data loss on process restart.
3. **Severe Authentication & Authorization Deficits (SEC-01, SEC-02, SEC-04):**
   - The backup endpoint (`/api/v1/admin/backup`) had zero authentication on GET and POST.
   - Core API endpoints trusted an unvalidated, spoofable `x-user-id` header without cryptographic token validation.
   - Asset inventory returned all warehouse hardware to unauthenticated visitors by defaulting to `Roles.TECHNICIAN`.
4. **Hardcoded Credentials & Secret Mismatches (HARD-01, HARD-02):**
   - `README.md` published default PINs (`1997`, `1234`, `5678`), phone numbers, and session keys.
   - `lib/auth/jwt-session.js` fell back to a hardcoded string `"ds_vault_lens_secure_master_secret_key_97"`.
5. **Missing Mobile Application (SPEC-01):**
   - No Flutter codebase existed for the mobile app despite PRD and user manual specifications.
6. **Design System & Contrast Inconsistencies (UX-01, UX-02, UX-03):**
   - Over 100 raw inline hex codes bypassed tokens; light mode contrast was severely deficient.

---

## 2. Audit Matrix by Category

| Category | Finding IDs | Severity Profile | Status in Sprint 0 |
|---|---|---|---|
| **Spec Mismatch** | SPEC-01 to SPEC-08 | Critical (1), High (5), Med (2) | Scheduled for Sprints 1, 3, 5, 6, 8, 9 |
| **Hardcoded Data** | HARD-01 to HARD-08 | Critical (2), High (4), Med (2) | **HARD-01, HARD-02 Resolved in Sprint 0**; remainder in Sprints 1, 3, 4 |
| **Security & Auth** | SEC-01 to SEC-08 | Critical (4), High (3), Med (1) | **SEC-01, SEC-02, SEC-03, SEC-04 Resolved in Sprint 0**; remainder in Sprint 2 |
| **Backend Quality** | BE-01 to BE-05 | Critical (2), High (2), Med (1) | Scheduled for Sprint 1 (PostgreSQL + Prisma) |
| **Frontend Perf** | FE-01 to FE-05 | High (3), Med (2) | Scheduled for Sprints 3 & 4 |
| **Code Cleaning** | CLEAN-01 to CLEAN-04 | High (1), Med (2), Low (1) | **CLEAN-04 Resolved in Sprint 0**; remainder in Sprints 1 & 3 |
| **UX / UI Audit** | UX-01 to UX-04 | High (3), Med (1) | Scheduled for Sprint 3 (Design System) |
| **Testing & CI/CD** | TEST-01 to TEST-05 | Critical (1), High (2), Med (2) | **TEST-01, TEST-02, TEST-03, TEST-05 Resolved in Sprint 0**; TEST-04 in Sprint 3 |

---

## 3. Remediation Roadmap

The codebase is undergoing systematic reconstruction across 11 discrete sprints:

- **Sprint 0 — Stabilize & Lock Down (CURRENT):** Eliminate secrets, fix test concurrency, lock down unprotected routes, establish CI/CD and hygiene gates.
- **Sprint 1 — Data Layer:** PostgreSQL 16 + PostGIS + Prisma, replace in-memory Map stores with ACID repositories, RLS policies, transactional invoice sequences.
- **Sprint 2 — Auth & Security Hardening:** Argon2id PIN hashing, Owner 2-step OTP, encrypted file storage (AES-256-GCM), secure Razorpay webhook verification.
- **Sprint 3 — Design System & App Shell:** Complete tokenization (`styles/tokens.css`), light/dark modes, reusable UI library, i18n, hidden portal shell.
- **Sprint 4 — Public Website Rebuild:** Modern trust-driven marketing site, lazy-loaded Three.js hero, split-view package estimator.
- **Sprint 5 — Portal Core + Scanner:** Command Hub, action ribbon, inventory depot, deployment tracking, camera barcode scanning.
- **Sprint 6 — Staff, Gate, Attendance, Expenses:** KYC validation, geofenced GPS check-in with spoof detection, expense reporting.
- **Sprint 7 — Portal Business Modules:** Inquiries pipeline, booking engine, commercial rate matrix, GST invoice generation, job P&L.
- **Sprint 8 — Mobile App (Flutter) Core:** Mobile architecture, login, camera scanner, offline shift tracking, SQLite sync.
- **Sprint 9 — Mobile Complete + Private Distribution:** Push alerts, offline geofencing, encrypted storage, signed release builds.
- **Sprint 10 — QA, Performance, Release:** Full E2E testing, WCAG 2.1 AA accessibility verification, final production sign-off.
