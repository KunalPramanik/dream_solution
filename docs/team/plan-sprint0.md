# Sprint 0 Plan — Verification, Error/API Wrapper, Env Split & CI Hardening

## Tasks
1. **S0-1 (Verifier):** Re-verify all 15 audit findings against source code and publish `docs/audit/07-verification.md`.
2. **S0-2 (Architect + Backend):** Create `lib/errors/app-error.js` (`AppError` with `code`, `status`, `safeMessage`, `details`, static constructors) and `lib/api/with-api.js` (`withApi()` wrapper with `x-request-id`, `requireAuth`, Zod validation for `body`/`query`/`params`, rate-limit hook, structured logging, zero stack-trace leaks).
3. **S0-3 (Backend):** Split `lib/config/env.js` into `lib/config/env.server.js`, `lib/config/env.client.js`, and `lib/config/env.test.js`, keeping `lib/config/env.js` as a backward-compatible re-export.
4. **S0-4 (DevOps/CI):** Harden `.github/workflows/ci.yml` to run `npm run scan:secrets` and `npm run test:contrast` alongside `check:hygiene`, `typecheck`, `npm test`, and `npm run build`.
5. **S0-5 (Tester + Reviewer):** Add unit tests for `AppError`, `withApi()`, and `env.{server,client,test}` (`tests/sprint0-foundation.test.js`), register in `tests/run-all-tests.js`, and verify `typecheck`, `test`, `build`, `check:hygiene`, `scan:secrets`, `test:contrast`.

## Acceptance Criteria & Risk
- **Acceptance:** All Sprint 0 tests + existing 39 tests pass, `tsc --noEmit` passes, `next build` passes.
- **Risk:** Low — additive foundation modules with backward-compatible `env.js` re-export.
