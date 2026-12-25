# Final Design System - Crystal Optics

## Layers

`app/layout.js` imports CSS in this order:

1. `app/globals.css` — legacy/base styles and compatibility
2. `styles/crystal-optics.css` — Crystal Optics tokens usage, public shell/cards/forms/tables, portal shell/top bar/sidebar/login system
3. `styles/portal-utilities.css` — portal-scoped utility completion + field/table/feed/attendance/rate/action layout fixes, status color mappings, light-theme text fixes

## Tokens

- **Token source:** `styles/tokens.css`.
- **Light theme:** background `#F4F7F4`, surface `#FFFFFF`, surface-2 `#E8F0EA`, text `#10251B`, primary `#103B2B`, signal `#C7FF45`, secondary/warm `#F18A65`, focus ring `#103B2B`, danger `#B80B27`, danger solid `#B80B27`.
- **Dark theme:** background `#07110D`, surface `#0D1E17`, surface-2 `#103B2B`, text `#F4F8F5`, signal `#C7FF45`, warm coral `#F18A65`, primary range `#C7FF45` action / deep emerald panels, danger `#FF8A95`, danger solid `#BE123C`.
- **Semantic feedback:** `--color-success`/`--color-success-bg`, `--color-warning`/`--color-warning-bg`, `--color-danger`/`--color-danger-bg`, `--color-danger-solid` (used for solid danger buttons so label contrast stays dark-on-light safe in both themes), `--color-info`.
- **Primary action contrast:** light uses white on deep emerald; dark uses obsidian ink on signal lime. Token contrast check covers both (`npm run test:contrast`, 26/26 pairs).

## Theme System

- `lib/theme.js`: theme mode (`light` | `dark` | `system`), DOM application (`data-theme`, `data-theme-mode`), persistence (`localStorage.theme` + `ds_theme`), OS `prefers-color-scheme` subscription for Auto mode.
- `components/ThemeManager.js`: client bootstrap that applies stored/system theme and listens for changes.
- `components/ThemeSwitch.js`: shared Light/Dark/Auto segmented control used in public header/mobile drawer, portal login, and portal top bar. Accessible pressed state and visible labels.
- Verified live: public toggle light→dark→light→auto; Auto with OS dark resolves dark; live OS emulation change to light resolves light; portal top-bar toggle switches both directions and persists.

## Typography, Spacing, Radius, Motion

- Fonts: Geist / Geist Mono / Source Sans 3 / Noto Sans Bengali / Noto Sans Devanagari (existing packages).
- Public display headings use uppercase editorial styling with clamp-based sizing; portal titles use compact uppercase/tracking system with panel headers and monospace data/IDs.
- Radius: cards/panels 20px, controls/inputs `--radius-md`, pills/badges rounded. Spacing and control heights use shared tokens (`--control-compact/default/large`).
- Motion: shared reveal/transition patterns; `prefers-reduced-motion: reduce` rules in `styles/tokens.css` and `app/globals.css`. 3D route scenes stop continuous animation under reduced motion and still render a static frame.

## Portal Utilities Layer

`styles/portal-utilities.css` is scoped to `.ds-portal-root` (plus field labels) and provides/fixes:

- Missing utility classes (layout, position, aspect ratio, z-index, spacing, typography, status colors, hover states, file input styling, `divide-*`, button reset).
- Sidebar `<nav>` reset so labels don't center or truncate; measured 21 labels untruncated at 283px min item width.
- Field labels as single-row flex with inline required asterisk (`components/ui/Field.js` adds `ds-field-label`).
- Checkbox/radio row layout (`label.ds-check-label`) so Attendance's offline-mode checkbox sits inline with text.
- Table cells/hashes: Audit Chain hash cells wrap full value; table wrappers handle horizontal scroll on narrow screens without page overflow.
- Rate Matrix header actions/version cluster scoped to prevent overlap.
- Staff Roster row actions and Bookings actions/status wrap cleanly.
- Attendance form in responsive 1/2/3-column grid above a full-width ledger table (stacked layout; no clipped final column at 1440).
- Live CCTV feed semantics `.ds-feed-card`, `.ds-feed-surface`, `.ds-feed-focus`, `.ds-feed-hud-top`, `.ds-feed-hud-bottom`, `.ds-feed-venue`, `.ds-feed-timecode`, `.ds-feed-meta`; 16:9 surfaces, HUD contained, light-theme overlay contrast restored against the dark video surface.
- Light-theme solid action fills keep white label text; dark-theme solid danger buttons use `--color-danger-solid`.

## Measured Verification

- `npm run test:contrast`: 26/26 WCAG 2.1 AA token pairs pass (Light and Dark).
- Playwright audit `scripts/visual-audit.mjs`: 0 issues across public routes, 9 viewports (320×568 through 1920×1080), Light/Dark/System, portal 21 modules ×2 themes, mobile modules, and iPhone UA emulation. Layout guard counters (`sidebarTruncatedLabels`, `clippedTableCells`, `tableChildOverflow`, `fieldColumnLabels`, `feedAspectViolations`, `feedHudOverflow`, `rateHeaderOverlaps`) are all 0.
- See `docs/CURRENT_IMPLEMENTATION.md` for counts, report paths, and screenshots.

## Limitation

Token contrast checks cover token pairs; browser audit checks structural layout/overflow/named controls/landmarks and screenshots, not full WCAG conformance. Manual screen-reader, keyboard-only traversal, Lighthouse, and owner visual sign-off remain follow-ups.
