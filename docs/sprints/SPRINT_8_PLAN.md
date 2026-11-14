# Sprint 8 Plan: Mobile App Core & Commercial Billing Engine

**Branch:** `sprint/8-mobile-and-billing-engine`  
**Dependencies:** Sprints 0–7 completed and verified green.  
**Scope:**
1. Mobile Architecture:
   - Feature-first modular Flutter / Native container project structure under `/mobile`.
   - Riverpod state management, go_router routing, dio HTTP client with interceptors (JWT auth refresh, exponential backoff retry, UUID idempotency headers).
   - Design tokens mirror from `02_DESIGN_SYSTEM.md` (`tokens.dart`).
   - PIN authentication, forced temporary PIN change, biometric unlock (local_auth), secure storage (`flutter_secure_storage`), screenshot blocking on sensitive screens (`FLAG_SECURE`).
   - Offline SQLite Outbox engine (`drift`), background sync worker, and idempotent batch sync with `/api/v1/deployments/sync`.
   - Camera-first expense capture with odometer claim validation, duplicate hashing, and advance recovery ledger.
2. Commercial Billing & Job P&L Hardening:
   - 20 hand-calculated GST cases (Intrastate 9%+9%, Interstate 18%, TDS 2% on govt > ₹2.5L, RCM, advance adjustments).
   - Non-gapped sequential invoicing under high concurrency (100 parallel calls with 0 gaps).
   - Hardware vendor repair tickets, maintenance cost accumulation, and real-time Job P&L gross profit calculation.
   - Staff payroll calculation with automated outstanding advance recovery from ledger.
3. Quality Gates:
   - Codebase hygiene check (`npm run check:hygiene`)
   - Public-site cleanliness audit (`npm run check:public-clean`)
   - WCAG 2.1 AA Contrast audit (`npm run test:contrast`)
   - TypeScript Typecheck (`npm run typecheck`)
   - Unit & Master audit test suite (`npm test`)
   - Production Next.js build (`npm run build`)
