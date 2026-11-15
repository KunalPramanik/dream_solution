# 05 — WELCOME INTRO ("Welcome to Dream Solutions")

> **UPDATE v2:** `06_PRODUCTION_MASTER_PROMPT.md` Section 4 replaces the timeline in Section 4 below: a 3D "camera assembles itself" scene first, then the welcome text, then the lens reveal (max 4.5 s, always skippable). Everything else here (cookie logic, failsafe, skip, accessibility, fallback, settings) still applies. Where 06 and this file differ, **06 wins**.

> Give this file to any AI model with `00_MASTER_PROMPT.md`, `02_DESIGN_SYSTEM.md`, `03_3D_BACKGROUND.md`, and `04_BRAND_TYPOGRAPHY_STYLE.md`.
> Say: **"Build the welcome intro exactly as written in 05_WELCOME_INTRO.md."**
> Build it in **Sprint 4**, right after the 3D background works.

---

## 1. GOAL

When a visitor opens the website, a short cinematic 3D intro plays: a CCTV camera lens opens, the words **"Welcome to Dream Solutions"** appear, the camera pulls back, and the page is revealed **through the lens**. Then the normal page is ready to use.

It must feel premium, take about 3 seconds, be skippable at any moment, and never hurt speed, accessibility, or SEO.

This is **not a popup**. It contains no install prompt, no notification request, no cookie wall, no form. (Master Prompt rule R7 stays in force.)

---

## 2. HOW IT FITS WITH THE 3D BACKGROUND

Do **not** create a second WebGL scene. The intro reuses the **same single canvas** from `03_3D_BACKGROUND.md`.

- The intro is a special **opening phase** of the background scene: the camera rig starts as a close-up on the main dome camera, then dollies back to the Home preset.
- The big dome camera seen in the close-up **stays** as the near-right camera of the Home preset. The intro flows into the background with no cut.
- When the intro ends (or is skipped), the scene is already in its normal Home state.

---

## 3. WHO SEES IT, AND HOW OFTEN

| Rule | Decision |
|---|---|
| Where | Any public page, but only **at the start of a visit** (the first page opened in the session) |
| Frequency | Default **once per browser session**. Owner can change to: `session`, `daily`, `always`, `off` (portal → Settings → Welcome intro) |
| Deep link (user lands on a page other than Home) | Play the **short version** (~1.8 s) |
| Portal and API | Never |
| Reduced motion (`prefers-reduced-motion`) | No intro at all |
| Search/preview bots (Googlebot, Bingbot, social previews) | No intro |
| JavaScript disabled | No intro; page shows normally |
| Low device tier, Save-Data, no WebGL, or scene not ready in 1.2 s | **CSS-only variant** (Section 8), never a blank wait |
| Sound | None. Never autoplay audio |

"Seen" is remembered with one small functional cookie `ds_intro=1` (no tracking, no personal data):
- `session` → session cookie (no Max-Age)
- `daily` → `Max-Age=86400`
- `always` → cookie not set
- Attributes: `Path=/; SameSite=Lax` (+ `Secure` on HTTPS)

> Do **not** read `cookies()` in the server layout. That would make every page dynamic and slow. Decide on the client with a tiny inline script before first paint (Section 5).

---

## 4. TIMELINE (default, 3200 ms)

Text comes from i18n keys + the company profile (nothing hardcoded in components).

| Time (ms) | What the visitor sees |
|---|---|
| 0–300 | Theme background (light or dark). Small REC dot turns on, centered near top |
| 300–1100 | **Close-up of the dome camera lens.** Iris rings rotate and open, glass highlight sweeps once, LED glows |
| 700–1300 | Eyebrow fades up: **"WELCOME TO"** (mono, small) |
| 1000–1700 | **"Dream Solutions"** fades up (Display 700, fluid size). One scan line sweeps under it |
| 1700–2000 | Tagline: **"We watch. You rest."** (Inter, muted) |
| 2000–2800 | **Dolly back:** camera pulls away from the lens, other cameras glide in (Home preset intro from `03`). Text fades up and out starting at 2100 |
| 2400–3200 | **Lens reveal:** a circle centered on the lens position expands and reveals the real page (header, hero, content). Scrim fades to the Home value |
| 3200 | Done. Cookie set, event `intro:done` fired, page interactive |

**Short version (deep link, 1800 ms):** skip the close-up. 0–200 REC dot, 200–800 "Dream Solutions" only, 900–1800 lens reveal.

**Skip:** any time → content fades in over 200 ms, scene jumps to its Home state.

### Layout during the intro
- Lens close-up in the upper-middle (about 40% of viewport height). Text block below it, centered.
- Text sits on a soft **intro plate** (`--glass-bg-strong`) so contrast ≥ 4.5:1 in both themes, even over the lens.
- Mobile portrait: lens 36% height, text 24–32 px, same order.
- No overlapping elements. Nothing outside the safe area.

---

## 5. HOW TO BUILD IT

### 5.1 File structure
```
components/intro/
  IntroOverlay.tsx        ('use client') text, skip button, state machine, reveal
  introController.ts      state machine + timeline runner (no React)
  intro.css               hide/reveal/failsafe styles
  IntroFallback.tsx       CSS/SVG-only lens variant
  intro-head-script.ts    string exported for the inline <head> script
components/background/scene/intro.ts   camera dolly + lens animation inside the 3D scene
lib/settings/intro-settings.ts         reads Owner settings (cached, revalidate 300 s)
```

### 5.2 Inline head script (runs before first paint, CSP nonce or hash required)
```html
<script nonce="{nonce}">
(function () {
  try {
    var root = document.documentElement;
    var cfg = JSON.parse(root.getAttribute('data-intro-config') || '{}'); // { enabled, frequency }
    if (!cfg.enabled) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (/bot|crawl|spider|facebookexternalhit|whatsapp|preview/i.test(navigator.userAgent)) return;
    if (/(?:^|; )ds_intro=1/.test(document.cookie)) return;
    root.setAttribute('data-intro', 'playing');
    root.setAttribute('data-intro-short', location.pathname === '/' ? 'false' : 'true');
  } catch (e) {}
})();
</script>
```
`data-intro-config` is written on `<html>` by the layout from cached Owner settings (so the page stays cacheable).

### 5.3 CSS (hide, reveal, failsafe)
```css
@property --intro-r { syntax: '<percentage>'; inherits: false; initial-value: 0%; }

/* page is in the DOM (SEO, no layout shift) but hidden while the intro plays */
html[data-intro="playing"] .site-shell { opacity: 0; visibility: hidden; }
html[data-intro="revealing"] .site-shell {
  opacity: 1; visibility: visible;
  clip-path: circle(var(--intro-r) at var(--intro-cx, 50%) var(--intro-cy, 38%));
  transition: --intro-r 800ms var(--ease-emphasis);
}
html[data-intro="revealing"] { --intro-r: 100%; }
html[data-intro="playing"] .bg-scrim { opacity: 0; }
.bg-scrim { transition: opacity 600ms var(--ease-standard); }

/* FAILSAFE: even if JavaScript dies, everything becomes visible after 6 s */
html[data-intro="playing"] .site-shell { animation: intro-show 0.01s linear 6s forwards; }
html[data-intro="playing"] .intro-overlay { animation: intro-hide 0.01s linear 6s forwards; }
@keyframes intro-show { to { opacity: 1; visibility: visible; } }
@keyframes intro-hide { to { opacity: 0; visibility: hidden; } }

/* browsers without @property or clip-path animation: simple fade */
@supports not (clip-path: circle(10% at 50% 50%)) {
  html[data-intro="revealing"] .site-shell { clip-path: none; transition: opacity 400ms; }
}
```
`.site-shell` wraps header + main + footer. The canvas layer (`.bg-layer`) is **outside** it, so the 3D scene stays visible during the intro.

### 5.4 State machine
```
idle → preparing → playing → revealing → done
              ↘ skipped ↗   (any time)
              ↘ fallback (scene not ready in 1200 ms → CSS-only variant)
```
```ts
type IntroState = 'idle' | 'preparing' | 'playing' | 'revealing' | 'done' | 'skipped';
```
- `preparing`: start loading the scene chunk immediately (not on idle). Wait up to **1200 ms** for `scene.ready`. If it fails or times out → switch to `IntroFallback`.
- `playing`: run the timeline; call `scene.playIntro({ signal })`.
- `revealing`: compute the lens screen position (`Vector3.project`) and set `--intro-cx` / `--intro-cy` on `<html>`, set `data-intro="revealing"`.
- `done`/`skipped`: remove `data-intro`, remove `inert`, set cookie, dispatch `intro:done`, unmount overlay.

Scene API (add to `03` scene controller):
```ts
interface IntroCapableScene {
  ready: Promise<void>;
  playIntro(opts: { signal: AbortSignal; short: boolean }): Promise<{ lensScreen: { x: number; y: number } }>;
  skipIntro(): void;     // jump rig to Home preset instantly
}
```

### 5.5 Skip and input handling
- A visible **"Skip intro"** button (top-right, i18n text, `--color-text` on glass, 44 px target) is focused automatically when the overlay appears.
- Skip also by: `Esc`, `Enter`, `Space`, or tap/click anywhere after 500 ms.
- While playing, `.site-shell` is `inert` so keyboard focus cannot wander into hidden content. Remove `inert` at the end.
- Never lock scroll longer than the intro; remove scroll lock on done/skip.

### 5.6 Accessibility
- Overlay: `role="dialog"` is **not** used (not a modal popup). Use `aria-hidden="true"` on decorative parts and a visually hidden `role="status"` line: "Welcome to Dream Solutions. Loading the site."
- Text meets AA on the intro plate in light and dark.
- No flashing above 3 flashes per second; REC dot blinks at 0.8 Hz.
- Reduced motion: no intro (Section 3).
- Focus after done: leave focus where it is (start of page); do not steal it.

### 5.7 Performance and SEO
- Real page HTML is in the initial response; the intro only hides it visually. Crawlers and screen readers get full content.
- Zero layout shift (CLS = 0): the overlay is `position: fixed`; the page layout is not changed.
- Intro code ≤ 6 KB gzip (excluding the shared scene chunk). No extra network requests except the scene chunk already planned in `03`.
- Intro must not delay interactivity beyond its own length; skip makes it instant.
- Lighthouse mobile must still reach Performance ≥ 85 with the intro playing (test both first visit and repeat visit).

---

## 6. 3D DETAILS (inside the scene)

- **Hero dome camera** (same model as `03`), larger, placed at the origin for the close-up. Camera FOV 26–28° during close-up, easing to the Home FOV.
- **Lens:** 3 concentric iris rings (thin torus/cylinders) rotate in opposite directions and scale open 1 → 1.18 over 800 ms. Glass has a moving highlight (a thin emissive plane sweeping across once).
- **Lighting:** soft key light from upper-left, rim light using `--scene-rim`, environment from `RoomEnvironment`. No harsh black outlines.
- **Dolly:** `easeInOutCubic`, from `position (0, 0.1, 1.4)` to the Home preset camera position over 800 ms; simultaneously the other cameras run their glide-in (staggered 80 ms).
- **Beam:** one scan beam sweeps once during the dolly.
- **Theme:** colors from the same `--scene-*` tokens, so light and dark both look right.
- **Handoff:** after dolly, the hero dome stays and joins the normal idle animations.

---

## 7. OWNER SETTINGS (portal → Settings → Welcome intro)

| Setting | Options | Default |
|---|---|---|
| Enabled | on / off | on |
| Frequency | session / daily / always | session |
| Show tagline | on / off | on |
| Preview | "Play intro now" button (does not set the cookie) | — |

Stored in the DB (`system_settings`), read through `lib/settings/intro-settings.ts` with a 300 s cache. All text comes from i18n keys:

| Key | English | Hindi | Bengali |
|---|---|---|---|
| `intro.eyebrow` | Welcome to | में आपका स्वागत है | স্বাগতম |
| `intro.tagline` | We watch. You rest. | हम देखते हैं, आप निश्चिंत रहिए। | আমরা নজর রাখি, আপনি নিশ্চিন্তে থাকুন। |
| `intro.skip` | Skip intro | इंट्रो छोड़ें | ইন্ট্রো বাদ দিন |
| `intro.status` | Welcome to {company}. Loading the site. | {company} में आपका स्वागत है। साइट लोड हो रही है। | {company}-এ স্বাগতম। সাইট লোড হচ্ছে। |

The company name (`{company}`) comes from the company profile in the database. For Hindi and Bengali the eyebrow is placed after the name in the layout (word order differs), so the component must use a template with `{company}` and not glue strings together.

---

## 8. FALLBACK (CSS/SVG only) — must look good too

Used when: low tier, Save-Data, no WebGL, scene not ready within 1200 ms, or context lost.

- Inline SVG lens: concentric rings with `stroke` from tokens; rings rotate and open using CSS transforms (no JS animation loop).
- Same text, same timeline (shorter: 2200 ms total), same lens-circle reveal.
- After the intro, the site shows `StaticBackdrop` from `03` §8.

---

## 9. MOBILE APP SPLASH (Flutter, Sprint 8)

- Native splash screen (`flutter_native_splash`) with the lens-ring mark on the theme background (light and dark).
- After launch, a **1.2–1.5 s** branded animation: lens rings open → wordmark "Dream Solutions" fades in → app opens. Use Flutter animations or one Lottie/Rive file ≤ 150 KB.
- Plays on **cold start only**, never when resuming from background. Skippable by tap. Respects the system "remove animations" setting.
- No 3D in the app.

---

## 10. TASKS

1. Add intro settings to DB, portal Settings page, and the cached reader.
2. Add i18n keys (Section 7) for EN/HI/BN.
3. Add the inline head script and `data-intro-config` attribute in `(public)/layout.tsx` (with CSP nonce).
4. Wrap header/main/footer in `.site-shell`; keep `.bg-layer` outside it.
5. Write `intro.css` (Section 5.3) including the failsafe.
6. Build `introController.ts` (state machine, timeline, cookie helper) with unit tests using fake timers.
7. Add `playIntro` / `skipIntro` / `ready` to the scene controller; build lens + dolly (Section 6).
8. Build `IntroOverlay` (text, plate, skip button, `inert`, status line).
9. Build `IntroFallback` and wire the 1200 ms readiness rule.
10. Add the short (deep link) timeline.
11. Add Owner "Play intro now" preview.
12. Add Playwright tests (Section 11). Fix until green.
13. Write `docs/reports/INTRO_REPORT.md` with measured numbers (code size, Lighthouse with and without intro, memory after unmount).

---

## 11. ACCEPTANCE TESTS

- [ ] First visit in a session plays the intro; a second page or reload in the same session does not
- [ ] `daily` repeats after 24 h; `always` plays every time; `off` never plays
- [ ] Skip works with click, tap, `Esc`, `Enter`, `Space`, and the Skip button
- [ ] `prefers-reduced-motion` → no intro
- [ ] JavaScript disabled → page visible immediately, no overlay
- [ ] Googlebot/Bingbot user agents → no intro, full content in HTML
- [ ] Failsafe: if JS is blocked after the attribute is set, content becomes visible at 6 s
- [ ] Scene not ready within 1200 ms → CSS fallback plays, no blank wait
- [ ] Deep link (`/services`) plays the short version
- [ ] Light and dark both look correct; text on the intro plate passes AA
- [ ] English, Hindi, Bengali strings render correctly with no overflow at 360 px
- [ ] CLS = 0; no layout jump at reveal
- [ ] Focus is not trapped; keyboard Tab cannot reach hidden content while playing
- [ ] Lighthouse mobile Performance ≥ 85 on first visit with intro
- [ ] After intro, canvas continues as the normal background (no second canvas, no flash)
- [ ] Memory: no leaked listeners, tweens, or GPU objects after done/skip
- [ ] Portal pages never run the intro and never load its code (bundle check)
- [ ] No popup, install prompt, or notification request appears at any time
- [ ] `lint`, `typecheck`, `test`, `build`, hygiene checks all pass

---

## 12. FORBIDDEN

- Autoplay sound or music
- Intro longer than 3.5 s, or not skippable
- Blocking the page when WebGL or JS fails
- Using `cookies()` in the server layout (kills caching)
- A second WebGL context
- Hardcoded company name or text in components
- Playing on the portal, API pages, or on every page navigation
- Any popup, install banner, or permission request inside the intro
