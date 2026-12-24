# Responsive Verification Report

**Date:** 2026-12-25
**Branch:** `redesign/full-recovery`

## Code-Level Evidence

- `components/3d/HeroCameraScene.js` uses `repeat(auto-fit, minmax(min(100%, 340px), 1fr))` for the main two-column hero (`line ~307`) and `repeat(auto-fit, minmax(180px, 1fr))` for the capability bar (`line ~497`), allowing cards/columns to stack on narrow screens.
- Typography and spacing use `clamp(...)` values (for example hero font size `clamp(48px, 8vw, 118px)` in the same component).
- Reduced-motion CSS exists in `styles/tokens.css` and `app/globals.css`.

## Automated Checks

- `npm run test:contrast`: 26/26 token-pair contrast checks pass for light/dark themes.
- `npm run check:public-clean`: 193 public files audited; no portal links/install prompts/store badges.
- `npm run build`: production build succeeds.

## Not Verified (Blocked)

- Live multi-viewport rendering at 320px, 375px, 768px, 1024px, 1440px, 1600px.
- Horizontal-overflow checks on real devices, touch-target measurements in rendered UI, and 3D/WebGL behavior on low-end/mobile devices.
- Screenshot capture and Lighthouse: Playwright is not installed and no browser automation tool is available in this environment.

Manual/CI browser verification is required before production approval; see `docs/REMAINING_OWNER_ACTIONS.md`.
