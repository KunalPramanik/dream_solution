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
