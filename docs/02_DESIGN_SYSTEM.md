# 02 — DESIGN SYSTEM (UI / UX)

Used by every sprint, web and mobile. Goal: **professional, calm, high-visibility, works in light and dark, nothing hard to read.**

---

## 1. PRINCIPLES

1. **Visibility first.** If text is hard to read in either theme, it is a bug. Minimum WCAG AA everywhere.
2. **One system.** Public site, portal, and mobile app share the same tokens. Only layout density differs.
3. **Semantic tokens only.** Components never use raw hex. They use `--color-*` tokens.
4. **Content over decoration.** Neon glow, heavy gradients, and constant motion are removed. Accent color is used sparingly.
5. **Every state designed.** Default, hover, focus, active, disabled, loading, empty, error, success.
6. **Fast.** No heavy effects on portal. 3D only on the public hero, lazy and optional.
7. **Same meaning, same look.** A status always has the same color + icon + text (never color alone).

---

## 2. WHICH STYLE FOR WHICH PART (decision table)

| Area | Style reference | Why |
|---|---|---|
| Public home, services, trust | **Glassdoor-like** (search bar up front, clean cards, verified badges, clear CTA, real testimonials) + **Stripe-like** clarity | Builds trust, easy scanning |
| Package estimator | **Stripe checkout** split view (steps left, sticky price summary right) | Live price, less confusion |
| Booking | **Calendly / Airbnb** step wizard | Low effort, clear progress |
| Portal shell | **Linear** (sidebar, command palette, keyboard first, tight density) | Speed for daily operators |
| Command Hub / dashboards | **Vercel / Datadog** KPI cards + sparklines + calm charts | Quick reading, honest data |
| Data tables | **GitHub / Notion** tables (sticky header, saved filters, row actions) | Lots of records |
| Inventory + scanner | **Shopify POS / Zebra** scan sheet (full-screen camera, big result card, one-tap actions) | Fast field work |
| Expenses | **Expensify / Ramp** (camera first, bill beside form, status timeline) | Quick claims, easy approval |
| Live camera wall | **EagleEye / Datadog** grid (1×1, 2×2, 4×4, timecode HUD, focus drawer) | Monitoring |
| Staff ID / verify page | **Apple Wallet / DigiLocker** pass card | Trust at a glance |
| Gate / onboarding | **Stripe onboarding** stepper with progress and resume | Reduces drop-off |
| Alerts / audit | **PagerDuty** style severity list | Clear priority |
| Mobile app | **Material 3 + iOS-native feel** with same tokens, bottom nav, large touch targets | Native comfort |

---

## 3. COLOR TOKENS

Define on `:root` (light) and override under `[data-theme="dark"]`. Mode values: `light`, `dark`, `system` (default: system). Set `data-theme` with an inline script **before first paint** to avoid flash.

### 3.1 Light theme

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#F7F8FA` | App background |
| `--color-surface` | `#FFFFFF` | Cards, panels |
| `--color-surface-2` | `#EEF1F5` | Table header, subtle blocks |
| `--color-surface-raised` | `#FFFFFF` + shadow | Popovers, modals |
| `--color-border` | `#CBD2DC` | Dividers, input borders (≥3:1 vs bg) |
| `--color-border-strong` | `#8792A2` | Focus-adjacent, active borders |
| `--color-text` | `#0F172A` | Main text |
| `--color-text-muted` | `#475569` | Secondary text |
| `--color-text-disabled` | `#6B7686` | Disabled labels (decorative use only) |
| `--color-primary` | `#0B5FD1` | Buttons, links |
| `--color-primary-hover` | `#0A4FB0` | Hover |
| `--color-on-primary` | `#FFFFFF` | Text on primary |
| `--color-accent` | `#0A7C74` | Highlights, secondary actions (teal) |
| `--color-success` | `#0F7B3F` | Success text/icons |
| `--color-success-bg` | `#E3F5EA` | Success badge background |
| `--color-warning` | `#8A5300` | Warning text/icons |
| `--color-warning-bg` | `#FFF1D6` | Warning badge background |
| `--color-danger` | `#C0262D` | Error text/icons |
| `--color-danger-bg` | `#FDE8E9` | Error badge background |
| `--color-info` | `#0B5FD1` | Info |
| `--color-focus-ring` | `#0B5FD1` (2 px + 2 px offset) | Keyboard focus |

### 3.2 Dark theme

| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#0B0F17` | App background |
| `--color-surface` | `#121826` | Cards |
| `--color-surface-2` | `#1A2233` | Table header, subtle blocks |
| `--color-surface-raised` | `#1F2940` | Popovers, modals |
| `--color-border` | `#3A4560` | Dividers, input borders |
| `--color-border-strong` | `#6C7A97` | Active borders |
| `--color-text` | `#E8EDF5` | Main text |
| `--color-text-muted` | `#A3AEC2` | Secondary text |
| `--color-text-disabled` | `#7E8AA3` | Disabled labels |
| `--color-primary` | `#5B9DFF` | Buttons, links |
| `--color-primary-hover` | `#7DB1FF` | Hover |
| `--color-on-primary` | `#06101F` | Text on primary (dark text on light blue) |
| `--color-accent` | `#2EE6D6` | Highlights (use small: icons, chips, charts) |
| `--color-success` | `#4ADE80` | Success |
| `--color-success-bg` | `#0F2A1B` | Success badge bg |
| `--color-warning` | `#FBBF24` | Warning |
| `--color-warning-bg` | `#33270A` | Warning badge bg |
| `--color-danger` | `#FF7B7B` | Error |
| `--color-danger-bg` | `#3A1517` | Error badge bg |
| `--color-info` | `#5B9DFF` | Info |
| `--color-focus-ring` | `#7DB1FF` | Focus |

> These values were chosen to meet AA. They are a starting point, not an excuse: `npm run test:contrast` must calculate every text/background and UI-border pair in both themes and **fail the build** below 4.5:1 (text) or 3:1 (large text, icons, borders). If a pair fails, adjust the token, never the test.

### 3.3 Chart palette (color-blind safe, works on both themes)
Series 1–6, with different line styles/markers as well so color is not the only cue:
- Light: `#0B5FD1`, `#C2570C`, `#0A7C74`, `#7A3EC2`, `#B3261E`, `#5B6472`
- Dark: `#5B9DFF`, `#FF9F4A`, `#2EE6D6`, `#B794F6`, `#FF7B7B`, `#A3AEC2`

### 3.4 Status mapping (always color + icon + label)
| Status | Color | Icon |
|---|---|---|
| Success / Approved / Paid | success | check-circle |
| Pending / Submitted | warning | clock |
| Rejected / Failed / Critical | danger | x-circle |
| Info / Draft | info | info |
| Neutral / Inactive | text-muted | minus-circle |

---

## 4. TYPOGRAPHY

- Fonts (self-hosted via `next/font`, no external request): **Inter** (Latin), **Noto Sans Bengali**, **Noto Sans Devanagari**; monospace **JetBrains Mono** only for codes/IDs.
- Font stack ends with `system-ui, sans-serif` (real fallback). Use `font-display: swap`.
- Scale (rem, base 16 px): `12, 14, 16, 18, 20, 24, 30, 36, 48`.
- Body: 16 px (14 px allowed in dense tables). Line height 1.5 body, 1.25 headings.
- Weights: 400 body, 500 labels, 600 headings, 700 only for key numbers.
- Never use text below 12 px. Bengali and Hindi text gets +1 px line height.
- Numbers in tables: tabular figures (`font-variant-numeric: tabular-nums`), right-aligned; money formatted as `₹1,23,456.00` (Indian grouping) by ONE shared formatter.

---

## 5. SPACING, SHAPE, ELEVATION, MOTION

- Spacing scale (px): `2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64`. Use tokens `--space-1…--space-11`.
- Radius: `4` (inputs inner), `8` (buttons, inputs), `12` (cards), `16` (modals), `999` (pills).
- Elevation: light uses soft shadows; dark uses lighter surface + 1 px border (no heavy shadows).
  - `--shadow-1`: cards, `--shadow-2`: popovers, `--shadow-3`: modals.
- Motion: durations `120 ms` (hover), `200 ms` (menus), `300 ms` (drawers/modals). Easing `cubic-bezier(0.2, 0, 0, 1)`.
- Respect `prefers-reduced-motion`: disable parallax, 3D rotation, and large transitions.
- Z-index tokens: base 0, sticky 10, drawer 30, modal 40, toast 50, tooltip 60.

---

## 6. LAYOUT & RESPONSIVE

- Breakpoints: `360` (mobile min), `640`, `768`, `1024`, `1280`, `1536`.
- Public site: max content width 1200 px; 12-column grid; 16 px gutters (mobile), 24 px (desktop).
- Portal: left sidebar 248 px (collapses to 64 px icons, becomes drawer under 768 px); top bar 56 px; content max 1440 px; page padding 16/24 px.
- Touch targets ≥ 44×44 px (mobile), ≥ 32 px height (dense desktop tables).
- No horizontal page scroll at 360 px. Wide tables scroll inside their own container with sticky first column.
- Safe-area insets respected on phones.

---

## 7. COMPONENT RULES

| Component | Rules |
|---|---|
| **Button** | Variants: primary, secondary, ghost, danger. Sizes: sm 32, md 40, lg 48. Loading state keeps width, shows spinner + `aria-busy`. One primary per view area. |
| **Input / Field** | Visible label always (no placeholder-only). Hint + error text below. Error uses icon + text + `aria-invalid` + `aria-describedby`. Validate on blur, re-validate on change after first error. |
| **Phone / Money / Date** | Masked, with correct mobile keyboard (`inputmode`). Money entered in ₹, stored in paise. Date pickers block invalid dates. |
| **Select / Combobox** | Keyboard searchable, async load for big lists. |
| **Table** | Sticky header, sortable columns, row hover, selection, bulk actions bar, column visibility, density toggle, export, skeleton rows, empty state with action. Virtualize beyond 100 rows. |
| **Card** | Surface + border + 12 px radius. No glow. |
| **KPI card** | Label, big number, delta chip (color + arrow + text), sparkline from real data, link to detail. Shows "No data yet" if empty, never fake numbers. |
| **Modal / Drawer** | Focus trap, ESC closes, return focus, scroll lock. Drawer for detail/forms on desktop; full-screen sheet on mobile. |
| **Toast** | Top-right desktop, bottom mobile; success 4 s, error stays until closed; `role="status"` / `role="alert"`. |
| **Skeleton** | Matches final layout; shimmer disabled under reduced motion. |
| **Empty state** | Token-colored inline SVG, one sentence, one action ("No deployments yet — Create deployment"). |
| **Error state** | What happened, what to do, retry button, support code. |
| **Badge** | Status mapping in 3.4. |
| **Stepper** | Shows step count, current, completed; resumable; keyboard accessible. |
| **Command palette** | `Ctrl/Cmd+K`, fuzzy search of pages and actions, recent items, shortcut hints. |
| **Scanner sheet** | Full-screen camera, framing guide, torch, switch camera, manual entry, result card with primary action, success haptic/beep. |
| **Bill viewer** | Zoom/pan, rotate, page thumbnails, side-by-side with form. |

---

## 8. ACCESSIBILITY CHECKLIST (every screen)

- [ ] Contrast AA in **both** themes (test enforced)
- [ ] Visible focus ring on every interactive element
- [ ] Full keyboard operation; logical tab order; skip-to-content link
- [ ] Semantic HTML (landmarks, headings in order, real buttons/links)
- [ ] Form labels, errors, and hints linked by ARIA
- [ ] Icons never alone: add text or `aria-label`
- [ ] Color never the only signal
- [ ] Zoom to 200% with no loss; text resize works
- [ ] Reduced motion respected
- [ ] Language attribute set (`en`, `hi`, `bn`); correct fonts load per language
- [ ] Camera and scanner flows have text alternatives and non-camera fallback
- [ ] Mobile: TalkBack and VoiceOver labels on all controls

---

## 9. THEME IMPLEMENTATION (reference)

```html
<!-- in <head>, inline, before paint -->
<script>
  try {
    var saved = localStorage.getItem('theme') || 'system';
    var dark = saved === 'dark' ||
      (saved === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {}
</script>
```

```css
:root { --color-bg:#F7F8FA; --color-surface:#FFFFFF; --color-text:#0F172A; /* ...all tokens */ }
:root[data-theme="dark"] { --color-bg:#0B0F17; --color-surface:#121826; --color-text:#E8EDF5; /* ... */ }
body { background: var(--color-bg); color: var(--color-text); }
```

Rules:
- In the portal, theme choice is also saved on the user profile and synced across devices.
- Images/illustrations use token colors (inline SVG with `currentColor`) so they work in both themes.
- Photos/videos get no filter. Logos need a light and a dark variant.
- Never use `!important` for theme overrides.

---

## 10. PER-SCREEN UX NOTES

**Public**
- Header: logo, Services, Packages, Projects, About, Contact, theme toggle, language switch, primary CTA "Get Estimate". **No portal link, no app links.**
- Hero: one sentence value, two CTAs, trust strip (real numbers only), optional lazy 3D on strong devices, static image otherwise.
- Footer: company profile data from DB (name, address, GSTIN, phone, email), policy links.
- Contact and callback: inline validation, success message, spam protection (honeypot + rate limit).

**Portal**
- Default landing: Command Hub. Skeleton while loading. Empty states guide first setup (register venue, add assets, add staff).
- Tables are the main pattern; detail opens in a right drawer to keep context.
- Destructive actions need confirm dialog with typed reason; all logged.
- Sensitive data (Aadhaar, bank) masked; "Reveal" requires role and is audit-logged.
- Show last-sync time and data freshness on live screens.

**Expenses**
- Employee flow in 3 taps: Camera → confirm amount/category → Submit.
- Approver sees bill left, details right, policy flags on top (over limit, duplicate suspected, missing odometer).
- Owner dashboard answers: "Who spent how much, on what, which job, which bills?" in one screen with filters.

**Live feeds**
- Grid layout switch, per-tile status dot (online/offline), timecode, click to focus, never autoplay audio, pause on tab hide to save bandwidth.

**Mobile app**
- Bottom navigation (Home, Scan, Expenses, Attendance, More). Scan is the center action.
- Big touch targets, one-hand reach, haptics on scan success, offline banner with pending-sync count.
- Same token colors as web in light/dark; follows system theme by default.

---

## 11. FORBIDDEN (design)

- Raw hex values or inline color styles in components
- Dark-only or light-only screens
- Placeholder-only labels
- Text over images without a scrim that meets contrast
- Neon glows, animated gradients, parallax on portal
- Auto-playing video/audio with sound
- Pop-ups of any kind on the public site (install, notification, app download, newsletter)
- Fake numbers, fake charts, fake testimonials
