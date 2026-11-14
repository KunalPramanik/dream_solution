# CODING_STANDARDS.md (Advanced)

Applies to the Flutter app, the NestJS API and the Next.js admin. Enforced by CI. A PR that fails any rule can't be merged.

## 1. Repository & Git
- Monorepo: `apps/{mobile,api,admin-web}`, `packages/shared`, `infra/`, `docs/`.
- Branches: `main` (protected), `develop`, `feat/<ticket>-short-name`, `fix/…`, `hotfix/…`.
- **Conventional Commits:** `feat(stock): add issue/return ledger`.
- PR rules: 1 reviewer min (2 for auth/money/stock), squash merge, linked ticket, screenshots for UI, tests included, size < 400 lines when possible.
- Signed commits; no force-push to protected branches.

## 2. Architecture
- **Mobile:** Clean Architecture – `presentation / domain / data`. State: Riverpod (immutable state with `freezed`). Navigation: `go_router`. Offline: Drift + sync queue.
- **API:** modular NestJS – `controller → service → repository`; no business logic in controllers; DTO validation with `class-validator`; domain events for side effects.
- Dependency rule: inner layers never import outer layers. Shared types are generated from the OpenAPI spec (single source of truth).
- Feature folders, not type folders (`features/stock/…`).

## 3. Language Rules
### TypeScript
- `strict: true`, `noUncheckedIndexedAccess`, no `any` (use `unknown` + narrowing), no non-null `!` without a comment.
- ESLint (`@typescript-eslint/strict`), Prettier, import order, no default exports for services.
- Use `Result`/typed errors for expected failures; exceptions only for the unexpected.

### Dart/Flutter
- `analysis_options.yaml` with `very_good_analysis`; zero warnings.
- `const` constructors everywhere possible; widgets < 150 lines (split); no business logic in widgets.
- No `dynamic`; sealed classes for state/failure; `freezed` for models.
- Never use `BuildContext` after `await` without a mounted check.

## 4. Naming
| Thing | Convention |
|---|---|
| Files | `snake_case.dart`, `kebab-case.ts` |
| Classes | `PascalCase` |
| Vars/functions | `camelCase`, verbs for functions |
| DB | `snake_case`, plural tables, `*_id` FKs |
| Constants | `SCREAMING_SNAKE` (TS), `lowerCamel` (Dart) |
| API paths | `/v1/employees/{id}/advances` (plural nouns) |

## 5. API Standards
- REST + OpenAPI 3.1; versioned `/v1`.
- JSON, camelCase; ISO-8601 UTC timestamps; **money in integer paise**; IDs as UUID v7 (public) with human code (`DS-T-2611-0001`) separately.
- Errors: RFC 7807 `application/problem+json` with a stable `code`.
- Pagination: cursor-based. Idempotency-Key header on POST for money/stock actions.
- Rate limit: 100 req/min/user, 5 login attempts/15 min/phone+IP.
- Every endpoint declares required role and scope (decorator); default deny.

## 6. Database
- PostgreSQL + PostGIS. Migrations only through a tool (TypeORM/Prisma/Flyway), forward and **reversible**.
- Constraints in the DB (FK, CHECK, UNIQUE, NOT NULL), not only in code.
- Ledgers are **append-only** (no UPDATE/DELETE; corrections are reversing entries).
- Soft delete elsewhere (`deleted_at`). Index every FK and every filter column; `EXPLAIN` for queries > 50 ms.
- Geo: `geography(Point,4326)` + GiST index; geofence checks run server-side.
- Concurrency: row locks / `SERIALIZABLE` for stock issue and ID generation (use DB sequences per type/month).

## 7. Security (non-negotiable)
- Passwords/PIN: Argon2id (m=64MB,t=3,p=1) + per-user salt; never logged.
- JWT access 15 min, refresh 30 days rotating with reuse detection; device-bound.
- Secrets only from the secrets manager; `.env` never committed (gitleaks in CI).
- ID proofs: AES-256-GCM at rest, signed short-lived URLs, masked in UI (`XXXX-XXXX-1234`), never in logs.
- RBAC + row-scope checks in the service layer (IDOR tests mandatory for each resource).
- Input validation everywhere; parameterised queries only; file upload: type/size allowlist, antivirus scan, re-encode images.
- Mobile: certificate pinning, root/jailbreak and mock-location detection, secure storage (Keychain/Keystore), screenshot block on sensitive screens, obfuscation (`--obfuscate`).
- Headers: HSTS, CSP, `X-Content-Type-Options`, `noindex` on the portal.
- Audit log for every create/update/delete of: employees, money, stock, rates, roles.

## 8. Error Handling & Logging
- Structured JSON logs (pino), correlation ID per request, no PII, levels used correctly.
- Sentry for crashes (mobile + API); alerts on error-rate and latency.
- User-facing errors are friendly and localised; technical detail only in logs.

## 9. Testing
| Level | Tool | Target |
|---|---|---|
| Unit | Jest / `flutter_test` | ≥ 80% (≥ 95% for money, stock, auth) |
| Integration | Testcontainers (Postgres), supertest | all endpoints |
| Contract | OpenAPI schema validation | API ↔ app |
| Widget/golden | `golden_toolkit` | key screens, light/dark, 3 text scales |
| E2E | `integration_test` / Patrol | login, create employee, issue stock, create job |
| Security | OWASP ZAP, negative role tests | every release |
| Load | k6 | 500 users |
- Test names describe behaviour; no sleeping; deterministic clocks; factories not fixtures.
- Bug fix PRs must include a regression test.

## 10. Performance
- Mobile: lists use `ListView.builder`, images cached and resized, avoid rebuilds (`select`, `const`), isolates for heavy parsing, startup < 2.5 s, APK/IPA < 40 MB.
- API: p95 < 300 ms; N+1 queries are forbidden; caching with Redis and explicit invalidation (rate publish).
- Large imports (geo data) run in batch jobs, not requests.

## 11. Offline & Sync
- Local-first writes → outbox queue → retry with exponential backoff, idempotency keys.
- Conflict policy documented per entity; ledgers merge by append.
- Clock skew: server time is authoritative; attendance stores device time and server time.

## 12. Internationalisation & Accessibility
- All strings via ARB/i18n files (EN/HI/BN); no hard-coded text; plural/gender-safe.
- Semantics labels, 48 dp targets, dynamic text, contrast tests.

## 13. Documentation
- ADR (`docs/adr/NNN-title.md`) for every architectural decision.
- README per app: setup in ≤ 5 commands. OpenAPI published. Runbook for deploy/rollback/restore.
- Public functions have doc comments explaining *why*, not just *what*.

## 14. CI/CD
Pipeline: `lint → typecheck → unit → integration → build → SAST (CodeQL) → dependency audit → secrets scan → container scan → deploy stage → E2E → manual approval → prod`.
- Semantic versioning; changelog auto-generated; feature flags for unfinished work.
- Blue/green deploy, DB migration before app, one-click rollback.
- Mobile: Fastlane; Android signed AAB/APK; iOS TestFlight/Custom App.

## 15. Definition of Ready / Done
**Ready:** acceptance criteria, design, data model and API contract exist.
**Done:** code reviewed, tests + coverage, security checklist, a11y checked, docs/ADR updated, migrations reversible, tested on one low-end Android and one iPhone, demo accepted by the owner.

## 16. Pre-Merge Checklist
- [ ] No `any`/`dynamic`, no commented-out code, no TODO without a ticket
- [ ] Role and scope check added and negative-tested
- [ ] Migration reversible, indexes added
- [ ] Strings localised
- [ ] No secrets, no PII in logs
- [ ] Money in paise, ledger append-only
- [ ] Works offline where the PRD says so

---

# v2 ADDENDUM (FINAL)

## 17. First-Login Gate (code rule)
- The account state is a server-side state machine: `TEMP_PIN → PIN_CHANGED → PROFILE_DRAFT → EMAIL_VERIFIED → PROFILE_COMPLETE → ACTIVE`.
- A global guard rejects every non-gate route with `403 GATE_INCOMPLETE` unless state is `ACTIVE`. The client UI lock is for UX only, never for security.
- Unit test every transition and every illegal jump.

## 18. Credentials and Secrets
- **No credential, default PIN, email, API key or phone number in source, docs, tests or seed files.** Seeds read from the secrets manager; the CI grep gate fails on `1234`, `1997` and similar patterns.
- Temporary PINs: CSPRNG-generated, single-use, 48 h expiry, never logged, sent in a separate message from the link.
- PIN policy implemented in one shared module (no sequences, history of the last 3, not equal to the phone tail).

## 19. OTP
- 6 digits from a CSPRNG, hash-stored, 10-min expiry, max 3 attempts, resend after 60 s, per-phone/email/IP rate limits, constant-time compare, single use.
- Provider adapter interface with SMS, WhatsApp and email implementations and automatic fallback; no real provider calls in unit tests.

## 20. Row-Level Security
- PostgreSQL RLS policies on every jurisdiction-scoped table; the app sets `SET LOCAL app.user_id / app.scope` per request in a transaction.
- Automated tests connect as each role and assert cross-district/block reads return 0 rows and writes fail.

## 21. Money, GST and Ledgers
- Integer paise only; tax computed in a pure, unit-tested module (CGST/SGST/IGST, rounding rules documented).
- Invoice numbers from a per-financial-year DB sequence in the same transaction as the invoice (no gaps on success paths, and gaps are logged on rollback and reviewed).
- Loss recovery and advance recovery are ledger entries with approval and employee acknowledgment, never direct balance edits.

## 22. Asset Condition and Audit
- Asset condition changes are **events** (append-only) with actor, reason, photo, GPS and time; the current condition is a projection.
- Audit log is hash-chained (`hash = H(prev_hash + payload)`); a nightly job verifies the chain and alerts on a break.
- KYC views are logged. The full Aadhaar number is never persisted.

## 23. Geofence
- Distance uses PostGIS `ST_DistanceSphere`. The result stores the reported GPS accuracy; if `accuracy > radius` the check returns `RETRY`, not `OUTSIDE`.
- Overrides require a reason and create an owner alert.

## 24. Streaming
- RTSP is never exposed to clients. Use a gateway to WebRTC/HLS with short-lived signed URLs scoped to the user's jurisdiction. Simulated feeds exist only behind a `DEMO_MODE` flag and display the `[DEMO]` ribbon.

## 25. Keyboard Shortcuts (web)
- Do not bind F5, F10, F11, F12. Use the command palette and `Alt+<n>`. Every shortcut has a visible alternative.

## 26. Extra Pre-Merge Checks
- [ ] No hard-coded credentials or default PINs
- [ ] New route guarded by the gate guard, role and scope
- [ ] RLS policy + negative test for any new scoped table
- [ ] Asset state change goes through the event API
- [ ] Money in paise; GST module used
- [ ] OTP/PIN flows have rate limits and tests
