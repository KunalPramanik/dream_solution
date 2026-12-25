# Responsive Verification Report

**Date:** 2026-12-25
**Branch:** `redesign/full-recovery`

## Code-Level Evidence

- `components/3d/HeroCameraScene.js` uses `repeat(auto-fit, minmax(min(100%, 340px), 1fr))` for the main hero and `repeat(auto-fit, minmax(180px, 1fr))` for the capability bar, allowing columns/cards to stack on narrow screens.
- Typography and spacing use `clamp(...)` values.
- Responsive CSS layers (`styles/crystal-optics.css`, `styles/portal-utilities.css`) collapse the public header to a mobile menu button/drawer, portal sidebar to hidden + bottom bar/ribbon on phone widths, stack portal panels, and wrap action/header groups.
- Portal Attendance form fields use a 1/2/3-column responsive grid above a full-width history table so no final column is clipped at 1440px.
- Reduced-motion CSS exists in `styles/tokens.css` and `app/globals.css`; 3D route scenes render a static frame under reduced motion.

## Measured Browser Results (Playwright, system Chrome)

Final report: `C:\Users\User\AppData\Local\Temp\opencode\after-audit-final\report.json` (see `docs/CURRENT_IMPLEMENTATION.md`).

- **Viewports tested:** 320×568, 375×667, 430×932, 600×800, 768×1024, 1024×1366, 1280×800, 1440×900, 1920×1080.
- **Themes:** light, dark, system (with OS dark→light live change tested).
- **Responsive checks:** 162 (key routes across 9 viewports in light/dark), all status 200, `maxOverflowResponsive: 0`, 0 broken images, 0 console errors.
- **Public desktop:** 56 checks (28 routes × light/dark), `maxOverflowPublic: 0`.
- **Portal desktop:** 42 module checks (21 modules × light/dark), `maxOverflowPortal: 0`; all layout guards 0.
- **Portal phone viewport (375×667, light/dark):** login screen 0 overflow; authenticated shell shows bottom bar (5 buttons), hides sidebar, ribbon horizontally scrollable. Modules tested via ribbon in each theme: Attendance, Live CCTV Feeds, Rates & Tariffs, Bookings, Cameras — all clickable, 0 page overflow; Attendance/Rates/Bookings tables scroll inside their wrappers (`clippedCells: 0`, `childOverflow: 0`); Live CCTV Feeds renders 4 feeds at 341×192 (16:9) with no HUD overflow; Cameras has 13 field labels with 0 column-stacked labels.
- **Mobile device UA emulation:** 16 public route checks and 2 portal shell checks using iPhone Safari UA, 375×667, `isMobile: true`, `hasTouch: true`, deviceScaleFactor 2, light/dark — 0 overflow, 0 console errors, screenshots captured.
- **Theme switching:** public and portal theme switches verified; Auto mode follows live OS color scheme changes.
- **Touch/interaction smoke:** public mobile drawer opens with 16 links and 3 theme options, 0 overflow, closes with Escape; desktop More menu 9 items, closes with Escape/outside click.

## Not Verified / Follow-ups

- Real-device hardware testing (physical iOS/Android, low-end GPU performance) was not performed; browser emulation with viewport and iPhone UA/isMobile/hasTouch was used.
- Lighthouse/Core Web Vitals and motion recording were not run.
- Owner visual sign-off remains required before merge/deploy.
