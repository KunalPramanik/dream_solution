# Brand & Design System (`docs/design/brand.md`)

- **Source of Truth:** `styles/tokens.css` (WCAG 2.1 AA audited via `npm run test:contrast`, 26/26 checks passing).
- **Themes:**
  - **Pearl Workspace (`[data-theme="light"]`):** Background `#EDF2F1`, Surface `#FFFFFF`, Text `#162D32` (12.76:1), Primary Operational Teal `#137B70` (5.13:1 on white text).
  - **Midnight Glass (`[data-theme="dark"]`):** Background `#060F15`, Surface `#10242E`, Text `#EEF8F9` (17.88:1), Primary Cyan Signal `#64EAD3` (11.45:1 on `#06211F`).
- **Typography:** `--font-sans` (`Inter`, Noto Sans Bengali/Devanagari fallbacks) and `--font-mono` (`JetBrains Mono`).
- **Spacing & Radii:** `--space-1` (`2px`) to `--space-11` (`64px`); `--radius-sm` (`4px`) to `--radius-full` (`9999px`).
- **Portal Spatial Layers:** Persistent `#060F15` Midnight Glass sidebar, glass cards at z-levels `0`/`10`/`40`, status-reactive accents (teal calm, amber warning, red incident).
