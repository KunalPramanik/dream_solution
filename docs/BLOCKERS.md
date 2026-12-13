# Remaining Blockers & External Runtime Dependencies (`docs/BLOCKERS.md`)

1. **Live PostgreSQL / PostGIS Runtime (`DATABASE_URL`):** `prisma/schema.prisma` and `venue.repository.js` Prisma write-through are implemented, but no live PostgreSQL instance is running in this local workspace to execute `npx prisma migrate deploy` or live DB integration tests.
2. **Flutter SDK Runtime (`mobile/`):** Dart/Flutter fixes (`mobile/lib/core/api_client.dart`, `mobile/lib/core/offline_outbox.dart`) were applied and verified by inspection; `flutter test` / `flutter analyze` were not executed (no Flutter SDK verification run in this environment).
3. **Playwright / Lighthouse Live Browser E2E:** Headless browser E2E (`tests/test-visual.mjs`, `tests/test-forms.mjs`) and Lighthouse runs against a live `next start` server were not executed in this environment.
4. **Live RTSP-to-HLS/WebRTC Media Server:** `LiveStreamQuadViewer.js` and `/api/v1/authority/streams` serve `[DEMO]` stream metadata until a live media gateway URL is configured.
