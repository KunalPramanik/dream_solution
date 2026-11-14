# Sprint 9 Plan: Command Hub Telemetry & Alert Escalation

**Branch:** `sprint/9-command-hub-and-alerts`  
**Dependencies:** Sprints 0–8 completed and verified green.  
**Scope:**
1. Executive Command Hub & Real-time Telemetry:
   - Dynamic KPI aggregations (Active Bookings, Units Deployed, Stock in Warehouse, Revenue, Unseen Alerts, Pending Expenses).
   - Real 24-hour health pings telemetry (packet loss, ping latency, bandwidth kbps) — ZERO synthetic formulas (`Math.sin` and `Math.random` strictly banned in runtime metrics).
   - Staff GPS live radar map tracking field technicians, proximity to assigned venues, and inside/outside geofence status.
   - Live stream Quad Viewer (1x1, 2x2, 4x4) with running timecode HUD and mandatory `[DEMO]` tag on simulated feeds.
2. 12 PRD Alert Types Escalation Engine:
   - `GEOFENCE_OVERRIDE`, `GPS_SPOOF`, `ON_SITE_FAULT`, `INSTANT_DISPATCH`, `LOSS_THRESHOLD_EXCEEDED`, `RENTAL_OVERDUE`, `PASS_EXPIRING`, `SECURITY_TAMPER`, `EMERGENCY_SOS`, `RECEIVABLE_OVERDUE`, `STOCK_DEPLETION`, `SECURITY_VIOLATION`.
   - Browser push notification payloads and unseen alert counter.
3. Backup & Disaster Recovery Drill:
   - Encrypted, SHA-256 sealed full system snapshot generation.
   - Tamper-detection rejecting corrupted backup archives.
   - 100% data restoration drill restoring venues, stock ledger, staff roster, and audit hash chain.
4. Dedicated Sprint 9 test suite `tests/sprint9-command-hub-and-alerts.test.js`.
5. Quality Gates:
   - Hygiene check (`npm run check:hygiene`)
   - Public-clean audit (`npm run check:public-clean`)
   - WCAG Contrast check (`npm run test:contrast`)
   - TypeScript Typecheck (`npm run typecheck`)
   - Unit & Master audit test suite (`npm test`)
   - Production Next.js build (`npm run build`)
