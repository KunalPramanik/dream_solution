# 04 — BRAND, TYPOGRAPHY & UNIQUE STYLE GUIDE

> Give this file to any AI model with `00_MASTER_PROMPT.md`, `02_DESIGN_SYSTEM.md`, and `03_3D_BACKGROUND.md`.
> Say: **"Apply 04_BRAND_TYPOGRAPHY_STYLE.md to every public page and shared component."**
> This file **extends** `02_DESIGN_SYSTEM.md`. Where they conflict, this file wins for **fonts, brand look, glass panels, and public-page layout**. All contrast and accessibility rules in `02` still apply.

---

## 1. BRAND IDEA

**Name feeling:** *Watchful Calm.* Strong, trustworthy, modern. Not noisy, not "hacker neon".

Everything in the design comes from one story: **a camera lens and a viewfinder.**

| Brand motif | Where it appears |
|---|---|
| **Lens ring** (circle within circle) | Logo mark, loader/spinner, icon backgrounds, list bullets |
| **Viewfinder corners** (four small corner brackets) | Card hover, hero image frame, focus frame on key buttons, section labels |
| **REC dot** (small blinking red dot) | Eyebrow tags, "Live" badges, status chips |
| **Timecode label** (`00:24:18` in mono) | Small meta labels, dates, steps, footers |
| **Scan line** (thin line sweeping once) | Heading underline reveal, image load, form success |

These five motifs, used consistently and lightly, make the site look unique and not like a template.

---

## 2. FONTS

All fonts are self-hosted through `next/font` (no external request, no layout shift). Use variable fonts and only the subsets and weights listed.

| Role | Font | Weights | Notes |
|---|---|---|---|
| **Display (headings, hero, numbers)** | **Space Grotesk** | 500, 600, 700 | Technical but friendly, distinctive letter shapes |
| **Body / UI** | **Inter** | 400, 500, 600 | Very readable at small sizes |
| **Mono (tags, IDs, timecodes, code)** | **JetBrains Mono** | 400, 500 | Used for eyebrow tags and meta labels |
| **Bengali** | **Hind Siliguri** (display) + **Noto Sans Bengali** (body) | 500–700 / 400–600 | Loaded only when the language is Bengali |
| **Hindi** | **Noto Sans Devanagari** | 400–700 | Loaded only when the language is Hindi |

Rules:
- Font stack ends with `system-ui, sans-serif`. Use `font-display: swap`.
- Bengali and Hindi fonts are loaded **only** on that locale (lazy via CSS variable swap), so English users never download them.
- Never mix more than **two** families on one screen (Display + Body). Mono is only for tiny labels.
- Indic scripts: no uppercase transform, no negative letter spacing, line height +0.1, minimum 16 px body.

```ts
// app/fonts.ts
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
export const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', weight: ['500','600','700'], display: 'swap' });
export const body    = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
export const mono    = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400','500'], display: 'swap' });
```

---

## 3. TYPE SCALE (fluid)

Use `clamp()` so text scales smoothly from 360 px phones to wide desktops.

| Token | Size | Weight | Line height | Letter spacing | Use |
|---|---|---|---|---|---|
| `--text-hero` | `clamp(2.5rem, 1.2rem + 5.5vw, 5rem)` | 700 | 1.02 | -0.03em | Home hero only |
| `--text-h1` | `clamp(2rem, 1.2rem + 3vw, 3.25rem)` | 700 | 1.08 | -0.02em | Page titles |
| `--text-h2` | `clamp(1.5rem, 1.1rem + 1.6vw, 2.25rem)` | 600 | 1.15 | -0.015em | Section titles |
| `--text-h3` | `1.25rem` | 600 | 1.25 | -0.01em | Card titles |
| `--text-lead` | `clamp(1.0625rem, 1rem + 0.4vw, 1.25rem)` | 400 | 1.6 | 0 | Intro paragraphs |
| `--text-body` | `1rem` | 400 | 1.6 | 0 | Body |
| `--text-small` | `0.875rem` | 400/500 | 1.5 | 0 | Meta, table cells |
| `--text-eyebrow` | `0.75rem` | 500 (mono) | 1.2 | 0.08em, uppercase | Tags above headings |

Rules:
- Headings use **Display**, everything else **Body**.
- Max line length 68 characters for paragraphs (`max-width: 68ch`).
- Use `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs.
- All-caps only for the eyebrow tag and very short button labels. Long headings stay in sentence/title case (the current all-caps hero is heavy; use title case for the hero too, see Section 5).
- Numbers (prices, KPIs) use Display with `font-variant-numeric: tabular-nums`.

---

## 4. EXTRA TOKENS (add to `styles/tokens.css`)

```css
:root {
  /* fonts */
  --font-display: var(--font-display-loaded), system-ui, sans-serif;
  --font-body: var(--font-body-loaded), system-ui, sans-serif;
  --font-mono: var(--font-mono-loaded), ui-monospace, monospace;

  /* brand gradient (large text and decorative use only, both ends pass 3:1) */
  --brand-gradient: linear-gradient(95deg, #0B5FD1 0%, #0A7C74 100%);

  /* glass */
  --glass-bg: rgba(255, 255, 255, 0.78);
  --glass-bg-strong: rgba(255, 255, 255, 0.90);
  --glass-border: rgba(15, 23, 42, 0.12);
  --glass-blur: 14px;
  --glass-shadow: 0 8px 32px rgba(15, 23, 42, 0.10);

  /* viewfinder */
  --vf-size: 14px;
  --vf-thickness: 2px;
  --vf-color: var(--color-primary);

  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-emphasis: cubic-bezier(0.16, 1, 0.3, 1);
}

:root[data-theme="dark"] {
  --brand-gradient: linear-gradient(95deg, #5B9DFF 0%, #2EE6D6 100%);
  --glass-bg: rgba(18, 24, 38, 0.78);
  --glass-bg-strong: rgba(18, 24, 38, 0.90);
  --glass-border: rgba(232, 237, 245, 0.14);
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.45);
  --vf-color: var(--color-accent);
}
```

---

## 5. HEADLINE STYLE (fix for the current hero)

Current problems: all-caps, very heavy, blurry glow behind "YOU REST.", tag overlapping.

New hero treatment:
```
[● REC]  WEST BENGAL & PAN-INDIA SURVEILLANCE        ← eyebrow: mono, small, REC dot, in normal flow (no overlap)

We watch.                                             ← Display 700, color: var(--color-text)
You rest.                                             ← same size, gradient text (crisp, no glow)

High-definition CCTV rental and permanent security... ← lead paragraph, max 52ch
[ Get instant estimate → ] [ Book site visit ] [ Explore services ]
```

```css
.hero-title { font-family: var(--font-display); font-size: var(--text-hero); line-height: 1.02;
  letter-spacing: -0.03em; font-weight: 700; text-wrap: balance; }
.hero-title .accent {
  background: var(--brand-gradient);
  -webkit-background-clip: text; background-clip: text;
  color: transparent;                 /* fallback below */
}
@supports not (background-clip: text) { .hero-title .accent { color: var(--color-primary); } }
```
- No `text-shadow` glow, no blurred halo. Crispness = professional.
- After the hero text appears, a thin **scan line** (2 px, brand gradient) sweeps under "You rest." once (600 ms), then stays as a static underline.
- Eyebrow:
```css
.eyebrow { font-family: var(--font-mono); font-size: var(--text-eyebrow); letter-spacing: .08em;
  text-transform: uppercase; color: var(--color-text-muted);
  display: inline-flex; align-items: center; gap: 8px; }
.eyebrow::before { content: ""; width: 8px; height: 8px; border-radius: 50%;
  background: var(--scene-led); animation: rec-blink 1.25s steps(1) infinite; }
@keyframes rec-blink { 50% { opacity: .25; } }
@media (prefers-reduced-motion: reduce) { .eyebrow::before { animation: none; } }
```

---

## 6. SIGNATURE COMPONENT STYLES

### 6.1 Glass panel (holds long text, forms, tables over the 3D background)
```css
.glass { background: var(--glass-bg); border: 1px solid var(--glass-border);
  border-radius: 16px; box-shadow: var(--glass-shadow);
  backdrop-filter: blur(var(--glass-blur)) saturate(1.2); }
@supports not (backdrop-filter: blur(1px)) { .glass { background: var(--color-surface); } }
.glass--strong { background: var(--glass-bg-strong); }   /* forms, tables, legal text */
```
Rule: **any block with more than 2 lines of text or any form field must sit on a `.glass` or `.glass--strong` surface**, never directly on the moving scene. Contrast is tested against the worst-case background.

### 6.2 Viewfinder corners (card hover, hero media, featured items)
```css
.viewfinder { position: relative; }
.viewfinder::before, .viewfinder::after {
  content: ""; position: absolute; width: var(--vf-size); height: var(--vf-size);
  border: var(--vf-thickness) solid var(--vf-color); opacity: 0;
  transition: opacity 200ms var(--ease-standard), transform 200ms var(--ease-standard); }
.viewfinder::before { top: 10px; left: 10px; border-right: 0; border-bottom: 0; transform: translate(4px,4px); }
.viewfinder::after  { bottom: 10px; right: 10px; border-left: 0; border-top: 0; transform: translate(-4px,-4px); }
.viewfinder:hover::before, .viewfinder:hover::after,
.viewfinder:focus-within::before, .viewfinder:focus-within::after { opacity: 1; transform: none; }
```
(Add the other two corners with extra pseudo elements or a small wrapper span.)

### 6.3 Buttons
| Variant | Look |
|---|---|
| **Primary** | Solid `--color-primary`, text `--color-on-primary`, radius 10 px, height 44–48, label Inter 600 14–15 px, 0.02em spacing. Hover: slightly lighter + 1 px lift. Focus: 2 px ring + offset. |
| **Secondary** | Glass background, 1 px `--color-border-strong`, text `--color-text`. Hover: viewfinder corners appear. |
| **Ghost** | No border, text `--color-primary`, underline scan line on hover. |
| **Danger** | Solid `--color-danger` with `--color-on-danger`. |
Arrow icons slide 3 px on hover. Labels are short; uppercase only for two-word-or-less labels. No glow shadows.

### 6.4 Cards
- Glass (`.glass`) with 16 px radius, 20–24 px padding.
- Icon sits inside a **lens ring** (40 px circle, 1.5 px border, inner dot ring in brand gradient).
- Hover: lift 2 px + viewfinder corners. No color flood.
- Card title Display 600, body Inter, link row at bottom with arrow.

### 6.5 Badges and tags
- Status badge: tinted background token + icon + text (never color alone).
- "Verified" badge: check-in-shield icon, success token, sits **in the text flow**, never positioned over other content.
- "Live" badge: REC dot + "LIVE" in mono.

### 6.6 Section header pattern
```
01 / SERVICES            ← mono eyebrow with number and timecode feeling
Security for every place ← H2 (Display)
One short supporting sentence.  ← lead paragraph, max 52ch
```
Numbered eyebrows (`01`, `02`, …) give each page a consistent editorial rhythm.

### 6.7 Forms
- Labels above fields (Inter 500 14 px), 44 px field height, radius 10, 1 px `--color-border`, focus ring 2 px.
- Form container is `.glass--strong`.
- Success state ends with a scan-line sweep and a green check inside a lens ring.

### 6.8 Loader
Lens-ring spinner: two concentric rings, inner ring rotates slowly, center dot pulses. Skeletons use token surfaces (no color pops). Reduced motion → static ring.

### 6.9 Navigation
- Header: transparent over the scene at top, turns `.glass--strong` after 24 px scroll. Height 64 px (56 px mobile).
- Logo: lens-ring mark + wordmark in Display 700.
- Mobile: full-height sheet menu with large links, theme toggle, language switch, and primary CTA at the bottom. **No portal or app links** (see Master Prompt §7).
- Footer: glass panel, 4 columns (company profile from DB, services, company, contact), timecode-style copyright line.

---

## 7. PAGE LAYOUT RECIPES (every public page uses the same background)

Every public page = **3D layer → scrim → content**, defined once in `(public)/layout.tsx`. Pages choose a recipe and a scene preset (see `03_3D_BACKGROUND.md` §7).

| Page | Layout recipe | Glass level | Headline style |
|---|---|---|---|
| **Home** | Hero (text left 55%, scene right) → trust strip → services grid → how it works (3 steps with timecode labels) → packages teaser → FAQ → CTA band | Cards glass, hero text on scrim only | Hero style (Section 5) |
| **Services** | Page header → alternating service rows (text + viewfinder image) | Glass cards | H1 + eyebrow |
| **Packages** | Header → split builder (steps left, sticky summary right) | `.glass--strong` everywhere | H1 simple |
| **Booking** | Centered 720 px wizard with stepper | `.glass--strong` | H1 simple |
| **Projects / Trust** | Real numbers strip → project cards → real testimonials (hidden if none) | Glass cards | H1 + eyebrow |
| **About** | Story block + proprietor card (from company profile) + registration facts | Glass cards | H1 + lead |
| **Contact** | Two columns: form (`.glass--strong`) + contact card | Strong | H1 simple |
| **Verify ID** | Single wallet-style pass card, centered | Strong | Pass layout |
| **Privacy / Terms** | One 760 px reading column | `.glass--strong` full column | H1 plain |
| **404** | Centered message, special scene preset | Glass | Display with playful line |

Common rules:
- Section vertical rhythm: 96 px desktop / 64 px mobile between sections.
- Content max width 1200 px; reading column 68ch.
- Hero keeps text in the left 55%; right 45% is for the scene (desktop). On mobile, text first, scene behind with stronger scrim.
- Each section label uses the numbered eyebrow.

---

## 8. MOTION STYLE

| Pattern | Spec |
|---|---|
| Reveal on scroll | Fade + translateY 12 px, 400 ms `--ease-emphasis`, 60 ms stagger, once per element (IntersectionObserver) |
| Hover | 120–200 ms, `--ease-standard` |
| Page change | 200 ms cross-fade of content; canvas persists and tweens (03 §4) |
| Scan line | One sweep 600 ms on headline reveal and form success |
| Numbers | Count up once when visible (800 ms), real values only |
| Forbidden | Parallax text, bouncing, infinite wiggle, anything that moves faster than 3 flashes per second |

All motion is disabled or reduced under `prefers-reduced-motion`.

---

## 9. ICONS, IMAGES, ILLUSTRATION

- Icon set: **Lucide**, stroke 1.75 px, rounded caps, size 20/24 px, `currentColor`.
- Custom brand icons (lens ring, REC dot, viewfinder) are inline SVG using `currentColor` so they work in both themes.
- Photos: only real project photos (from the DB/media library), shown in rounded frames with viewfinder corners; each has meaningful `alt`. No stock photos pretending to be clients.
- Illustrations/empty states: inline SVG in token colors only.

---

## 10. LANGUAGE (EN / HI / BN) STYLE RULES

- Language switch in header; choice saved. `html lang` updated.
- Bengali/Hindi headings use the Indic display font, normal case, letter spacing 0, line height 1.3 headings / 1.7 body.
- Hero is allowed two lines in every language; test that no line overflows at 360 px.
- Mono eyebrow stays Latin digits and short English or transliterated labels; do not force uppercase on Indic text.
- Numbers use Indian grouping (₹1,23,456) via the shared formatter.

---

## 11. TASKS

1. Add fonts (`app/fonts.ts`), load Indic fonts only for their locale.
2. Add the extra tokens (Section 4) and the `--scene-*` tokens from `03`.
3. Build `.glass`, `.viewfinder`, `.eyebrow`, `LensSpinner`, `RecDot`, `ScanLine`, `SectionHeader` components.
4. Restyle Button, Card, Badge, Input, Header, Footer to Section 6.
5. Rebuild Home hero to Section 5 (no overlaps, no glow, gradient accent line).
6. Apply page recipes (Section 7) to every public page; wire scene presets.
7. Add reveal-on-scroll hook with reduced-motion handling.
8. Add brand icons and logo (SVG, light + dark).
9. Test everything (Section 12).

---

## 12. ACCEPTANCE CHECKLIST

- [ ] Only Space Grotesk, Inter, JetBrains Mono (+ Indic fonts per locale); no external font requests
- [ ] Hero has no overlap, no glow, headline readable at 360, 768, 1440 px
- [ ] All text passes contrast on glass and on scrim in light **and** dark (automated)
- [ ] Every public page shows the same 3D background layer with its own preset
- [ ] Every card, button, tag, loader uses the five brand motifs consistently
- [ ] No raw hex colors in components; only tokens
- [ ] Glass fallback works when `backdrop-filter` is unsupported
- [ ] Reduced-motion users see no blinking, sweeping, or reveal animation
- [ ] Bengali and Hindi pages look correct (no clipped glyphs, correct fonts, no forced uppercase)
- [ ] Public crawl check still passes: no portal link, no install prompt, no app-store link
- [ ] Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 95

---

## 13. FORBIDDEN

- Neon glows, blurry text shadows, animated gradients on text
- Text directly on the moving scene without scrim or glass
- Overlapping tags/badges on other content
- More than two font families in one view
- All-caps long headings
- Fake stats, fake testimonials, stock "client" photos
- Any popup on public pages
