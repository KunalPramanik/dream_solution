# Sprint 3 Plan: Design System & App Shell

**Sprint:** 3  
**Branch:** `sprint/3-design-system-app-shell`  
**Base Commit:** `76a0bdf` (Sprint 2 release)  
**Status:** In Progress  
**Author:** Antigravity Agent  
**Date:** 2026-11-15  

---

## 1. Objectives & Scope

Sprint 3 establishes the unified design system and application shell for **M/S Dream Solutions** based on `02_DESIGN_SYSTEM.md`, resolving audit findings `UX-01`, `UX-02`, `UX-03`, `SPEC-08`, `CLEAN-03`, and `TEST-04`.

Key Deliverables:
1. **Design Tokens (`styles/tokens.css`):**
   - Full semantic token specification for light and dark themes on `:root` and `[data-theme="dark"]`.
   - Typography, spacing scale (`--space-1` to `--space-11`), radius (`--radius-sm` to `--radius-full`), elevation shadows, z-index scale, and motion tokens.
   - Zero-flash inline theme initializer script in `<head>` before first paint.
2. **Contrast Verification Engine (`scripts/test-contrast.mjs` & `npm run test:contrast`):**
   - Automated relative luminance and WCAG AA contrast calculation for all text/background and border/UI pairs in both light and dark modes.
3. **Comprehensive Accessible Component Library (`components/ui/`):**
   - 20+ accessible UI components: Button, IconButton, Input, Textarea, Select, Combobox, Checkbox, Radio, Switch, DatePicker, PhoneInput, MoneyInput, FileDrop, Badge, Chip, Card, Table, Tabs, Modal, Drawer, Toast, Tooltip, Skeleton, EmptyState, ErrorState, Pagination, Breadcrumb, Stepper, Avatar, Stat/KpiCard, Sparkline, CommandPalette.
   - Shared `Field` wrapper enforcing label, hint, error, `aria-invalid`, `aria-describedby`, and blur validation (`UX-02`).
   - Skeletons and token-colored SVG empty/error states (`UX-03`).
   - Refactor `components/UI.js` to eliminate single-letter props (`CLEAN-03`).
4. **i18n Localization Engine (`lib/i18n/`):**
   - `I18nProvider` context, `useTranslation` hook, and translations for English, Bengali (বাংলা), and Hindi (हिन्दी) (`SPEC-08`).
5. **Hidden Portal Shell & Next.js Middleware (`middleware.js`):**
   - Secret random slug `PORTAL_BASE_PATH` (default `/p-8f3k2x9q`).
   - Guessable routes (`/portal`, `/admin`, `/login`, `/dashboard`) return 404.
   - Secret slug requests receive `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet`.
   - Linear-style responsive portal shell: collapsible sidebar (248px -> 64px), top bar, theme/language switcher, command palette trigger (`Ctrl+K`), and F2-F12 keyboard ribbon.
6. **Public Cleanliness Audit (`scripts/check-public-clean.mjs`):**
   - Crawls public pages and verifies zero portal traces, install prompts, service worker registrations, or store badges on public views.
7. **Component Documentation (`docs/components.md`):**
   - Complete Storybook-style reference cataloging props, variants, and accessibility behavior.

---

## 2. Target Files & Touch Points

| File Path | Nature | Purpose |
|---|---|---|
| `styles/tokens.css` | New | Complete semantic tokens for light/dark, space, radius, shadow, z-index. |
| `app/globals.css` | Modify | Import `styles/tokens.css`, bind legacy variables to semantic tokens. |
| `app/layout.js` | Modify | Add zero-flash theme `<script>`, remove public PWA registration & manifest link. |
| `middleware.js` | New | Enforce secret `PORTAL_BASE_PATH`, 404 on guessable paths, noindex headers. |
| `lib/config/env.js` | Modify | Add `PORTAL_BASE_PATH` configuration with fallback. |
| `components/ui/*` | New | 20+ production UI components in `components/ui/`. |
| `components/UI.js` | Modify | Refactor single-letter props (`CLEAN-03`) to descriptive names with backward compatibility. |
| `lib/i18n/*` | New | `I18nProvider.jsx`, `useTranslation`, locales (`en.json`, `bn.json`, `hi.json`). |
| `components/portal/*` | New | `PortalLayout.jsx`, `PortalSidebar.jsx`, `PortalTopBar.jsx`, `PortalNavRibbon.jsx`. |
| `app/[portalPath]/...` or rewrite | New/Modify | Route handler for secret portal slug. |
| `scripts/test-contrast.mjs` | New | Contrast testing tool computing WCAG AA ratios for all token pairs. |
| `scripts/check-public-clean.mjs` | New | Public page crawler verifying zero portal leaks or install prompts. |
| `docs/components.md` | New | Storybook-style component documentation. |
| `tests/sprint3-design-system.test.js` | New | Unit & integration tests for tokens, contrast, components, i18n, and portal shell. |
| `tests/run-all-tests.js` | Modify | Add Sprint 3 test suite with top-level await. |
| `package.json` | Modify | Add `test:contrast` and `check:public-clean` scripts. |

---

## 3. Risks & Mitigations

1. **Theme Flash (FOUC):**
   - *Risk:* Rendering in default theme before reading localStorage causes visible white/black flicker.
   - *Mitigation:* Inline script placed in `<head>` before paint directly sets `document.documentElement.dataset.theme`.
2. **Breakage of Existing Public Pages:**
   - *Risk:* Changing global CSS variables could distort existing pages.
   - *Mitigation:* Map legacy CSS variables (`--bg`, `--fg`, `--card`, `--line`, etc.) directly to semantic tokens (`var(--color-bg)`, `var(--color-text)`, etc.).
3. **Portal Route Secrecy Leak:**
   - *Risk:* Secret portal path exposed in client bundles or public links.
   - *Mitigation:* Secret slug is validated on the server in middleware; public navigation links and sitemaps are crawled and asserted clean by `check-public-clean.mjs`.
4. **Contrast Failures on Complex Pairings:**
   - *Risk:* Token adjustments breaking AA contrast in one theme while fixing another.
   - *Mitigation:* `scripts/test-contrast.mjs` calculates mathematical luminance and ratio (4.5:1 text, 3:1 UI) on both light and dark themes simultaneously before passing.
