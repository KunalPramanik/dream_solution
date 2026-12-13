# ADR-001: Unified Persistence, Idempotency & Reconciliation

- **Status:** Accepted (Sprint 2)
- **Context:** Audit Phase 2 identified three disconnected persistence layers (`prisma/schema.prisma`, `data/*-store.json`, `data/db.json`) plus pure in-memory Maps in `venue.repository.js`.
- **Decision:**
  1. Align `prisma/schema.prisma` enums (`Role` includes `AUTHORITY`).
  2. Upgrade `venue.repository.js` to atomic disk persistence + async write-through to `getPrisma()` when `DATABASE_URL` is configured.
  3. Introduce `lib/db/repositories/idempotency.repository.js` (`executeIdempotent`) for all money/booking mutations.
  4. Introduce `lib/billing/refund-service.js` and `lib/inventory/reconciliation-service.js` with audit-chain logging and critical alert dispatch.
