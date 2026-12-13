# Sprint 2 Plan — Persistence, Idempotency, Refunds & Reconciliation

## Completed Deliverables
1. Aligned `Role` enum in `prisma/schema.prisma` to include `AUTHORITY`.
2. Upgraded `lib/db/repositories/venue.repository.js` from volatile in-memory Maps to atomic disk persistence (`data/venues-store.json`, `data/checkins-store.json`) + best-effort Prisma PostgreSQL write-through via `getPrisma()`.
3. Added `lib/db/repositories/idempotency.repository.js` (`executeIdempotent`) backed by local cache + Redis.
4. Added `lib/billing/refund-service.js` (`processInvoiceRefund`) with `CreditNote` creation, invoice ledger update, and cryptographic audit logging.
5. Added `lib/inventory/reconciliation-service.js` (`reconcileStockVsScans`) that detects ledger/scan mismatches, dispatches `STOCK_MISMATCH` critical alerts, and blocks issue until resolved.
6. Added `docs/adr/001-persistence-and-idempotency.md` and `tests/sprint2-persistence-reconciliation.test.js`.
