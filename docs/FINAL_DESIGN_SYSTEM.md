# Final Design System - Crystal Optics

- **Token source:** `styles/tokens.css` (imported/used via `app/globals.css`).
- **Light theme tokens:** background `#F4F7F4`, surface `#FFFFFF`, surface-2 `#E8F0EA`, text `#10251B`, primary `#103B2B`, signal `#C7FF45`, secondary/warm `#F18A65`, focus ring `#103B2B`.
- **Dark theme tokens:** background `#07110D`, surface `#0D1E17`, surface-2 `#103B2B`, text light `#F4F8F5` range, signal `#C7FF45`, warm coral `#F18A65`, deep emerald primary range.
- **Semantic feedback:** `--color-success`/`--color-success-bg`, `--color-warning`/`--color-warning-bg`, `--color-danger`/`--color-danger-bg`, `--color-info`.
- **Typography:** Geist / Geist Mono / Source Sans 3 / Noto Sans Bengali / Noto Sans Devanagari font packages; older design notes mention a 700 max weight cap for portal components.
- **Motion:** shared easing curve and reveal/transitions; `@media (prefers-reduced-motion: reduce)` rules in `styles/tokens.css` and `app/globals.css`.
- **Contrast verification:** `npm run test:contrast` passes 26/26 WCAG 2.1 AA token pair checks for both light and dark themes (verified 2026-12-25).
- **Limitation:** contrast checks cover token pairs, not every rendered component/state or live browser usage; manual visual and screen-reader testing remains an owner action.
