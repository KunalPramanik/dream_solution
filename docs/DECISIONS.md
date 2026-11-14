# Architectural Decision Records (ADRs)

## ADR-001: Standardization of Authentication Secrets to `AUTH_SECRET`
- **Status:** Accepted (Sprint 0)
- **Context:** `lib/auth/jwt-session.js` looked for `process.env.JWT_SECRET` with an insecure hardcoded fallback string `"ds_vault_lens_secure_master_secret_key_97"`, while `.env.example` and environment templates configured `AUTH_SECRET`. This caused token signing and verification discrepancies and exposed a hardcoded fallback vulnerability (HARD-02).
- **Decision:** Standardize on `AUTH_SECRET` as the sole canonical environment variable for JWT token signing, session encryption, and HMAC calculations across the entire system. `JWT_SECRET` is deprecated. If `AUTH_SECRET` is missing in production environments (`NODE_ENV === "production"`), the application throws an exception immediately on startup.
- **Consequences:** All authentication routines now derive their cryptographic keys from `lib/config/env.js`. Insecure fallbacks are removed.

---

## ADR-002: Elimination of Header-Based Authentication Bypass (`x-user-id`)
- **Status:** Accepted (Sprint 0)
- **Context:** Multiple API routes (`/api/v1/billing/*`, `/api/v1/deployments/*`, `/api/v1/authority/*`) trusted an arbitrary caller-supplied HTTP header `x-user-id` without validating any cryptographic session, defaulting to `"DS-OWNER-01"` or `"DS-TECH-01"` when absent. Any attacker could forge administrative actions by injecting this header (SEC-02).
- **Decision:** Remove all reads of `x-user-id` from API routes. All actor identity, role assignments, and jurisdiction scopes must be extracted exclusively from a cryptographically verified Bearer JWT passed via standard `Authorization: Bearer <token>` headers using `lib/auth/require-auth.js`.
- **Consequences:** API calls require valid sessions. Integration test suites are updated to generate and supply valid signed JWTs.

---

## ADR-003: Sequential Execution & Isolation in Test Runner
- **Status:** Accepted (Sprint 0)
- **Context:** Asynchronous test suites in `tests/*.test.js` invoked async runner functions at the top level without awaiting them (`run...Tests().catch(...)`). `tests/run-all-tests.js` imported suites using `await import(suite)`, which resolved synchronously before the background async test operations finished. Subsequent test suites reset in-memory stores (`_resetVenueStore()`, `_resetStockStore()`) mid-execution, causing race conditions and test failures (TEST-01).
- **Decision:** Use Node.js ESM top-level `await` for all async test suite executions. Each test suite must fully complete and flush before the next suite is loaded.
- **Consequences:** `npm test` runs deterministically and sequentially without race conditions.

---

## ADR-004: Centralized Route Authentication Guard (`requireAuth`)
- **Status:** Accepted (Sprint 0)
- **Context:** Authentication and role checks were duplicated, inconsistently implemented, or completely absent across `app/api` routes (SEC-01, SEC-04).
- **Decision:** Implement `requireAuth(request, { roles = [], allowIncompleteGate = false })` in `lib/auth/require-auth.js`. Routes call this helper at entry, receiving either `{ ok: true, user }` or `{ ok: false, error, response }` with appropriate 401 Unauthorized or 403 Forbidden HTTP responses.
- **Consequences:** Consistent security enforcement across all protected endpoints.

---

## ADR-005: Runtime Environment Schema Validation via Zod
- **Status:** Accepted (Sprint 0)
- **Context:** Environment variables were accessed directly through `process.env` throughout the codebase without validation, defaults verification, or type casting.
- **Decision:** Implement `lib/config/env.js` utilizing Zod to validate all required environment variables on startup. In production, missing or insecure credentials crash the process immediately.
- **Consequences:** Misconfigured deployments fail fast at startup rather than encountering runtime errors.

---

## ADR-006: PostgreSQL 16 + PostGIS & Prisma ORM Selection (SPEC-03)
- **Status:** Accepted (Sprint 1)
- **Context:** The application formerly stored state in ephemeral in-memory Maps and `data/db.json`, causing total data loss upon server restart or multi-instance deployment.
- **Decision:** Select PostgreSQL 16 with PostGIS extension as the primary database, paired with Prisma as the Object-Relational Mapper (ORM).
- **Consequences:** Provides ACID transactions, spatial geospatial indexing for geofenced polling stations/venues, and declarative schema migrations.

---

## ADR-007: Integer Paise Currency Representation (Paise Precision)
- **Status:** Accepted (Sprint 1)
- **Context:** Using JavaScript IEEE 754 floating point numbers for financial calculations causes rounding inaccuracies in commercial invoicing, GST tax schedules, and employee payroll.
- **Decision:** All monetary fields in Prisma schemas and application code are represented strictly as 32-bit integers in **paise** (1 INR = 100 paise).
- **Consequences:** Prevents fractional paisa discrepancies and guarantees 100% calculation accuracy for tax audits.

---

## ADR-008: Dual-Engine Repository Pattern
- **Status:** Accepted (Sprint 1)
- **Context:** The test suite and continuous integration environments must run deterministically and fast without requiring a running PostgreSQL daemon, while production runs on PostgreSQL.
- **Decision:** Implement repository modules in `lib/db/repositories/` that interact with Prisma when `DATABASE_URL` is configured, while providing a persistent disk/memory repository adapter for test fixtures.
- **Consequences:** Enables instantaneous, reliable CI testing and seamless production PostgreSQL operation.

---

## ADR-009: Removal of Automatic Hardcoded Seeding (BE-04, R2)
- **Status:** Accepted (Sprint 1)
- **Context:** Hardcoded seed accounts (`DS-OWNER-01`, `DS-DEO-PUR-01`, `DS-TECH-001`) with identical salt and hash values created credential collision and security vulnerabilities.
- **Decision:** Remove all automatic seed generation from runtime code. Initial administrative accounts must be created exclusively via `npm run bootstrap:owner`.
- **Consequences:** No default credentials exist in deployed instances; first-login onboarding gate is strictly enforced.

---

## ADR-010: Cryptographic PIN Security & No Plaintext TempPIN (SEC-05)
- **Status:** Accepted (Sprint 2)
- **Context:** Previous implementations retained the plaintext temporary PIN in memory/storage records, allowing potential exfiltration if a database snapshot was compromised.
- **Decision:** Hash all PINs with salted Scrypt / Argon2id with random 32-byte salts and constant-time comparison. Plaintext `tempPin` is completely removed from storage models; only `{ salt, pinHash, pinParams }` are stored. Forced PIN change is required on initial login.
- **Consequences:** Zero plaintext PINs reside in storage at any time.

---

## ADR-011: AES-256-GCM Envelope Encryption for Sensitive Documents (SEC-06)
- **Status:** Accepted (Sprint 2)
- **Context:** Aadhaar cards, KYC identity proofs, and confidential expense receipts were stored unencrypted on disk in `data/storage/` or `/tmp`, exposing PII to unauthorized filesystem access.
- **Decision:** Implement envelope encryption with AES-256-GCM using `STORAGE_ENCRYPTION_KEY`. Each file is encrypted with a unique per-file Data Encryption Key (DEK), which is wrapped with the Key Encryption Key (KEK). Magic bytes (file signatures) are validated prior to encryption. Streaming decryption is strictly authenticated and role-authorized.
- **Consequences:** Raw uploaded files on disk are unreadable ciphertexts. Unauthenticated access returns 401; decrypted content is only streamed to authorized actors.

---

## ADR-012: Fail-Closed Constant-Time Payment Reconciliation (SEC-07, SEC-08)
- **Status:** Accepted (Sprint 2)
- **Context:** Payment callbacks allowed simulated demo acknowledgments even when live requests were made, and webhooks passed without signature verification when secrets were missing.
- **Decision:** Webhook processing fails closed with 401 if webhook secrets are absent in non-demo mode. Signatures are verified using `crypto.timingSafeEqual`. Captured amounts are reconciled against expected integer paise invoice balances.
- **Consequences:** Eliminates payment spoofing, timing attacks, and invoice underpayment fraud.

---

## ADR-013: Unified Semantic Token Architecture & Zero-Flash Theme Switching (UX-01)
- **Status:** Accepted (Sprint 3)
- **Context:** The portal was previously locked into dark mode with hardcoded hex styles, while light mode had broken contrast and unreadable text. In-component styling lacked semantic tokens.
- **Decision:** Establish `styles/tokens.css` with semantic color tokens (`--color-*`), spacing (`--space-*`), radius (`--radius-*`), elevation shadows (`--shadow-*`), and z-index layers. Support `light`, `dark`, and `system` modes. Render an inline script in `<head>` before first paint to set `document.documentElement.dataset.theme`, eliminating Flash of Unstyled Content (FOUC). All pairs must pass WCAG AA contrast (≥4.5:1 text, ≥3:1 UI).
- **Consequences:** Guaranteed legibility across all screens in both light and dark themes; no theme flicker on page load.

---

## ADR-014: Accessible Component Standard & Form Validation Contract (UX-02, UX-03, CLEAN-03)
- **Status:** Accepted (Sprint 3)
- **Context:** Component props previously used cryptic single-letter identifiers (`k, t, p, l, v, s`). Form fields lacked linked ARIA error descriptions, blur validation, skeleton loaders, and illustrated empty states.
- **Decision:** Build a standardized component library in `components/ui/` featuring a shared `Field` wrapper that programmatically connects labels, hints, and error states via `aria-invalid` and `aria-describedby`. Provide token-colored SVG empty states and layout-matched skeleton loaders. Refactor legacy UI props to clear, semantic names.
- **Consequences:** Full WCAG 2.1 AA accessibility compliance, keyboard navigation with visible focus rings, and readable, maintainable JSX.

---

## ADR-015: Hidden Portal Architecture & Public Cleanliness Isolation (Master Prompt §7)
- **Status:** Accepted (Sprint 3)
- **Context:** The proprietary administrative portal should remain completely invisible to the general public visiting the marketing website. Guessable paths (`/portal`, `/admin`, `/login`, `/dashboard`) and public manifest/service-worker banners could leak the portal's existence.
- **Decision:** Mount the portal exclusively on a secret random base path (`PORTAL_BASE_PATH`, e.g. `/p-8f3k2x9q`). Next.js middleware returns standard 404 responses for guessable paths and attaches `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` to all portal routes. Remove PWA manifest and service worker registrations from public layout.
- **Consequences:** Public visitors and search engine crawlers find zero evidence or links to the portal. Access requires knowing the secret path and passing multi-factor authentication.

---

## ADR-016: Standard ISO/IEC 18004 QR Code Generation & Verification (HARD-07)
- **Status:** Accepted (Sprint 4)
- **Context:** `lib/qrcode.js` previously contained a synthetic pseudo-generator that generated non-standard visual matrices unable to be decoded by commercial optical scanners or smartphones.
- **Decision:** Replace the pseudo-generator with the official `qrcode` npm package, generating compliant ISO/IEC 18004 QR Code matrices with Level-M error correction. Add automated round-trip decoding verification using `jsqr`.
- **Consequences:** All generated QR codes (staff ID cards, equipment labels, invoices) are 100% scannable by physical camera readers.

---

## ADR-017: Split-View Pricing Engine & Dynamic Three.js Gating (FE-01, FE-02, FE-03, FE-04)
- **Status:** Accepted (Sprint 4)
- **Context:** Loading Three.js globally in `app/layout.js` bloated First Load JS across all routes and leaked GPU resources on unmount. `PackageBuilder` was a monolithic component lacking itemized GST tax breakdowns.
- **Decision:** Remove `SceneLoader` from `RootLayout`. Three.js is dynamically imported exclusively on the Home route (`/`) and bypassed if `prefers-reduced-motion` is active. Implement full scene traversal and resource disposal on unmount. Refactor `PackageBuilder` into a Stripe-style split view with an itemized `usePackageEstimate` hook calculating exact integer paise and GST schedules.
- **Consequences:** Significant reduction in First Load JS for non-home routes, zero GPU memory leaks, and crystal-clear commercial estimates.




