# 03 — 3D ANIMATED BACKGROUND (Build Prompt + Spec)

> **UPDATE v2:** `06_PRODUCTION_MASTER_PROMPT.md` Section 3 adds scene zones, the no-overlap stacking rule, brightness/white limits, and the every-page mounting test. Where 06 and this file differ, **06 wins**.

> Give this file to any AI model or coding agent together with `00_MASTER_PROMPT.md` and `02_DESIGN_SYSTEM.md`.
> Say: **"Build the 3D background exactly as written in 03_3D_BACKGROUND.md."**
> This file adds to `00` and `02`. If anything conflicts, **this file wins for the background only**.

---

## 1. GOAL

A beautiful, calm, animated 3D background of floating CCTV cameras that appears behind **every public page**, looks premium in light and dark mode, never hurts text readability, and never slows the site down.

Brand idea: **"WE WATCH, YOU REST."** The cameras look quietly alert: they drift slowly, their lenses follow the visitor's mouse or scroll, a soft scanning beam sweeps, a tiny red REC light blinks. Nothing is loud or flashy.

---

## 2. WHAT IS WRONG IN THE CURRENT HERO (fix all of these)

Looking at the current home page:

1. Cameras overlap the headline ("WE WATCH") and the "VERIFIED PRO" tag. Text becomes hard to read.
2. Cameras have thick black outlines and flat shading. They look cheap, like cartoon icons.
3. Lighting is harsh: black lenses against a white page with no soft shadow or depth.
4. The blue glow behind "YOU REST." looks smudged.
5. All cameras are the same sharp size, so there is no depth. Nothing is blurred or faded in the distance.
6. Camera positions look random, not designed.
7. The scene is mounted on every page, including the portal (audit FE-01), and has no cleanup (FE-02).

---

## 3. TARGET LOOK

- **Soft, realistic, clean.** Ceramic white / silver bodies in light mode, gunmetal with teal rim light in dark mode. No black outlines.
- **Depth.** Near cameras are larger and sharper, far cameras are smaller, lighter, and fade into fog. This creates a "floating in space" feeling.
- **Lens detail.** Glass lens with a reflective highlight, inner ring, small iris pulse, and a tiny blinking red REC LED.
- **Scanning beam.** A faint transparent cone sweeps left and right from some cameras (low opacity, additive blend).
- **Dust points.** About 120 tiny slow particles, like data points in the air.
- **Soft contact shadow** (a blurred ellipse) under or behind near cameras, no real shadow maps.
- **Background gradient** that matches the theme tokens, with a very faint perspective grid at the bottom.
- **Text-safe zone.** The left side (where text sits) stays calm. Big cameras live on the right and in the far distance.

---

## 4. ARCHITECTURE (one scene for all public pages)

```
components/background/
  BackgroundMount.tsx      ('use client') waits for idle, checks device tier, dynamic-imports the scene
  SceneBackground.tsx      creates renderer, scene, loop, resize, theme sync, cleanup
  scene/
    createCameras.ts       dome, bullet, PTZ factories (shared geometry + materials)
    createBeam.ts          scanning cone
    createParticles.ts     dust points
    createEnvironment.ts   lighting, fog, grid
    presets.ts             per-page scene presets (Section 7)
    tween.ts               tiny tween helper for route changes
  hooks/
    useDeviceTier.ts       real FPS measurement + hardware hints
    useSceneTheme.ts       reads CSS tokens, reacts to theme change
    usePageScenePreset.ts  maps route → preset
  StaticBackdrop.tsx       CSS/SVG fallback (no WebGL)
scripts/render-backdrop-posters.mjs   build-time poster images (light + dark, WebP)
```

**Mounting rules**
- Mount ONCE in `app/(public)/layout.tsx` through `BackgroundMount`. The layout does not remount on navigation, so the canvas stays alive and only the preset changes with a smooth transition.
- `next/dynamic(..., { ssr: false })` must be used **inside a client component** (`BackgroundMount.tsx`), not in a server layout.
- The portal layout (`PORTAL_BASE_PATH`) never imports any of this. Portal uses `StaticBackdrop` only (see Section 11).

```tsx
// components/background/BackgroundMount.tsx
'use client';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { StaticBackdrop } from './StaticBackdrop';

const SceneBackground = dynamic(() => import('./SceneBackground'), { ssr: false });

export function BackgroundMount() {
  const [enable3d, setEnable3d] = useState(false);

  useEffect(() => {
    // Reduced motion is handled inside SceneBackground (renders one still frame).
    const saveData = (navigator as any).connection?.saveData === true;
    if (saveData) return;
    const start = () => setEnable3d(true);
    const id = 'requestIdleCallback' in window
      ? (window as any).requestIdleCallback(start, { timeout: 1500 })
      : window.setTimeout(start, 600);
    return () => {
      'cancelIdleCallback' in window
        ? (window as any).cancelIdleCallback(id)
        : clearTimeout(id);
    };
  }, []);

  return (
    <div aria-hidden="true" className="bg-layer">
      <StaticBackdrop />
      {enable3d && <SceneBackground />}
      <div className="bg-scrim" />
    </div>
  );
}
```

**Layer stack (CSS)**
```css
.bg-layer { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
.bg-layer canvas { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; transition: opacity 600ms var(--ease-standard); }
.bg-layer canvas[data-ready="true"] { opacity: 1; }
.bg-scrim { position: absolute; inset: 0;
  background: linear-gradient(90deg,
    color-mix(in srgb, var(--color-bg) 82%, transparent) 0%,
    color-mix(in srgb, var(--color-bg) 55%, transparent) 45%,
    color-mix(in srgb, var(--color-bg) 12%, transparent) 100%); }
@media (max-width: 767px) { .bg-scrim { background: color-mix(in srgb, var(--color-bg) 72%, transparent); } }
```
The scrim guarantees text contrast. The first paint shows `StaticBackdrop` (poster image) so there is never a blank flash; the canvas fades in over it.

---

## 5. BUILD DETAILS

### 5.1 Renderer
- Plain **three.js** (no heavy wrappers). Import only what is used (`import { WebGLRenderer, Scene, ... } from 'three'`) so tree-shaking works.
- `alpha: true`, `antialias: tier === 'high'`, `powerPreference: 'low-power'`.
- `renderer.setPixelRatio(Math.min(devicePixelRatio, tier === 'high' ? 1.75 : 1.25))`.
- Tone mapping: ACES filmic. Output color space: sRGB.
- **No shadow maps.** Use blurred contact-shadow sprites.
- Environment light: `RoomEnvironment` from `three/examples/jsm/environments/RoomEnvironment.js` through `PMREMGenerator`. No external HDR files, no network requests.

### 5.2 Camera models (procedural, shared geometry)
Build from primitives, merge static parts with `BufferGeometryUtils.mergeGeometries`, share one material set.

| Model | Parts |
|---|---|
| **Dome** | half-sphere shell, base ring, glass dome (transparent physical), inner lens block, REC LED |
| **Bullet** | rounded box body, sun-shield visor, mount arm, lens cylinder + glass disc, REC LED |
| **PTZ** | cylinder body, tilted head sphere, lens, small antenna, REC LED |

Materials: `MeshPhysicalMaterial` for body (roughness 0.35, clearcoat 0.4) and lens glass (transmission-like look using `opacity` + high `clearcoat`, no real transmission to save GPU). Beveled edges (use `RoundedBoxGeometry`) so highlights catch light.

**Budgets**
| Tier | Cameras | Particles | Triangles | Draw calls |
|---|---|---|---|---|
| high | 10 | 120 | ≤ 150k | ≤ 60 |
| mid | 6 | 60 | ≤ 60k | ≤ 40 |
| low | 0 (static backdrop only) | 0 | 0 | 0 |

### 5.3 Animation spec
| Motion | Value |
|---|---|
| Idle float | Y ± 0.12 units, period 5–9 s, random phase per camera |
| Idle yaw | ± 15°, period 10–16 s |
| Mouse look-at | Cameras turn toward pointer up to 0.35 rad, smoothed (lerp 0.06) |
| Touch devices | No pointer tracking; use scroll position to turn cameras slightly |
| Scroll parallax | Camera rig Y += scrollY × 0.0004; depth layers move at different rates |
| REC LED blink | 0.8 Hz (well below flash-safety limit), red, small emissive sprite |
| Scan beam | Cone sweeps ±25° over 6 s, opacity 0.06–0.12, additive blend |
| Iris pulse | Lens ring scale 1 → 1.04, 3 s |
| Intro | Cameras glide in from depth (Z −6 → target) with 80 ms stagger, 900 ms each, ease-out |
| Route change | Rig tweens to the new preset in 900 ms (position, rotation, camera count visible, opacity) |
| Reduced motion | No float, no sweep, no blink; render one still frame, redraw only on resize or theme change |

### 5.4 Depth and fog
- `scene.fog = new FogExp2(themeBg, 0.045)`; far cameras fade naturally.
- Three depth layers: **near** (z −1 to 0, scale 1.0, sharp), **mid** (z −3 to −2, scale 0.8), **far** (z −7 to −5, scale 0.6, 40% opacity).
- Optional depth blur illusion: reduce opacity and saturation on far layer (no post-processing pass, to stay cheap).

### 5.5 Theme sync
Read colors from CSS tokens at runtime so the scene always matches the site.

```ts
// hooks/useSceneTheme.ts (core idea)
export function readSceneColors() {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string) => css.getPropertyValue(name).trim();
  return {
    bg: read('--color-bg'),
    body: read('--scene-body'),        // camera body color token
    lens: read('--scene-lens'),
    rim: read('--scene-rim'),          // dark: teal rim, light: soft blue
    beam: read('--scene-beam'),
    led: read('--scene-led'),
    fogDensity: Number(read('--scene-fog-density')) || 0.045,
  };
}
// Watch for <html data-theme> changes with MutationObserver and tween colors over 300 ms.
```

Add these tokens to both themes (in `styles/tokens.css`):

| Token | Light | Dark |
|---|---|---|
| `--scene-body` | `#E9EEF5` | `#2A3345` |
| `--scene-lens` | `#0E1522` | `#05080F` |
| `--scene-rim` | `#9CC2FF` | `#2EE6D6` |
| `--scene-beam` | `#5B9DFF` | `#2EE6D6` |
| `--scene-led` | `#E5303A` | `#FF5A63` |
| `--scene-fog-density` | `0.040` | `0.050` |

### 5.6 Device tier (real measurement, no fake benchmark)
- Start with hints: `navigator.hardwareConcurrency`, `deviceMemory`, screen size, `saveData`.
- Run a **3-second real measurement** with `requestAnimationFrame` delta times at start.
- Runtime guard: if average FPS < 45 for 3 s, step down one tier (fewer cameras → lower DPR → static). Never step back up in the same session.
- Store the final tier in `sessionStorage` (try/catch) to skip re-measuring.

### 5.7 Pause and save battery
- Pause the loop when `document.hidden`.
- Pause when the canvas is not visible (IntersectionObserver on a sentinel) or the window is blurred for > 5 s.
- Cap to 30 FPS on mid tier, 60 FPS on high tier.
- Handle `webglcontextlost` (prevent default, stop loop, show static backdrop) and `webglcontextrestored` (rebuild).

### 5.8 Cleanup (must be perfect — fixes audit FE-02)
```ts
export function disposeScene(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  scene.traverse((obj: any) => {
    if (obj.geometry) obj.geometry.dispose();
    const materials = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    materials.forEach((m: any) => {
      Object.values(m).forEach((v: any) => v?.isTexture && v.dispose());
      m.dispose();
    });
  });
  renderer.renderLists.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
  renderer.domElement.remove();
}
```
Also remove all event listeners, observers, tweens, and cancel `requestAnimationFrame` on unmount.

---

## 6. TEXT SAFETY (non-negotiable)

1. **Safe zone.** On desktop, no camera body may enter the left 52% of the viewport on pages with a hero. Beams may cross it only at ≤ 6% opacity.
2. **Scrim** (Section 4) always sits between canvas and content.
3. **Glass panels** (see `04_BRAND_TYPOGRAPHY_STYLE.md`) hold long text, forms, and tables, so reading never happens directly on the moving scene.
4. **Automated test.** A Playwright test loads each public page in light and dark, takes a screenshot, samples the pixels behind every text block (using bounding boxes), and checks contrast ≥ 4.5:1 (≥ 3:1 for large text). Test fails the build if any block fails.
5. No overlapping UI elements (the current "VERIFIED PRO" tag overlapping the camera is a bug).

---

## 7. SCENE PRESET PER PAGE

All pages use the same scene. Only the preset changes (density, position, opacity, mood). Presets live in `presets.ts` as typed config (this is design config, not business data).

| Page | Density | Placement | Mood / notes |
|---|---|---|---|
| **Home** | High (10) | Big dome near-right, bullet mid-right, PTZ far, others scattered right; beams on 2 | Full drama. Intro glide-in |
| **Services** | Medium (6) | Cameras line up along the right edge, one model per service (dome, bullet, PTZ) | Calm, organized |
| **Packages / Estimator** | Low (3) | Small, far, low opacity | Forms and prices must be easy to read |
| **Booking** | Low (3) | Top-right corner only | Focus on steps |
| **Projects / Trust** | Medium (5) | Right side, slow | Confident |
| **About** | Medium (5) | One near dome slowly turning toward the text block | Human, warm |
| **Contact** | Low (3) | Far layer only | Simple |
| **Staff verify page** | Minimal (1) | One small dome top-right | Wallet-pass card is the hero |
| **Privacy / Terms** | Minimal (2) | Far layer, 30% opacity | Pure reading |
| **404** | Special | One camera pointed away with beam sweeping empty space, REC LED off | Playful "Nothing to watch here" |

Preset type:
```ts
export type ScenePreset = {
  cameraCount: number;
  layout: Array<{ model: 'dome'|'bullet'|'ptz'; depth: 'near'|'mid'|'far'; x: number; y: number; scale: number; beam?: boolean }>;
  particleCount: number;
  opacity: number;        // whole scene
  parallaxStrength: number;
  fogDensityMultiplier: number;
};
```
Layout coordinates are normalized to the viewport so the safe zone rule holds on any screen size. On mobile, reduce count by half and move cameras to the top and bottom edges.

---

## 8. STATIC FALLBACK (must look good too)

- `StaticBackdrop`: layered CSS gradients + one pre-rendered WebP poster of the scene per theme (`/backdrop/home-light.webp`, `/backdrop/home-dark.webp`, ~60 KB each), shown instantly before WebGL starts and permanently on low tier, no-WebGL, Save-Data, or context loss.
- Posters are generated at build time by `scripts/render-backdrop-posters.mjs` (headless render of the same scene), not hand-made.
- Use `next/image` or CSS `background-image` with `image-set` (AVIF/WebP).

---

## 9. PERFORMANCE RULES

- The three.js chunk loads **after** first paint and idle. It must not appear in the initial JS of any route (verify with bundle analyzer).
- LCP element must be the hero text or image, never the canvas.
- Total scene chunk ≤ 180 KB gzip (three tree-shaken + scene code).
- No texture files larger than 256×256 (generated procedurally where possible: contact shadow, LED glow, beam gradient via `CanvasTexture`).
- Memory check: after unmount, `renderer.info.memory.geometries` and `.textures` must be 0 (test).
- Lighthouse (mobile, public pages): Performance ≥ 85 with the scene enabled.

---

## 10. ACCESSIBILITY AND SAFETY

- Canvas wrapper has `aria-hidden="true"`, no focusable elements, `pointer-events: none`.
- Respect `prefers-reduced-motion` (still frame only).
- No flashing faster than 3 times per second; no full-screen flashes.
- Never block scrolling or capture touch gestures.
- Provide no on/off popup; the Owner can disable the 3D background site-wide from the portal Settings (stored in DB, read at render).

---

## 11. PORTAL AND MOBILE APP

- **Portal:** never WebGL (battery and focus). Use `StaticBackdrop` in "quiet" mode: token background + very faint grid + a soft corner gradient. Same brand feeling, zero GPU cost. Wrap the backdrop in the portal layout, not in the public layout.
- **Mobile app:** no 3D. Splash and login use a static branded gradient with a lens-ring motif. Optional Lottie/Rive intro under 150 KB if needed.

---

## 12. TASKS (do in this order)

1. Add `--scene-*` tokens to both themes.
2. Create `StaticBackdrop` + poster render script; verify first paint.
3. Build camera factories with shared geometry/materials; unit-test that triangle and draw-call budgets hold.
4. Build renderer, environment, fog, particles, beams.
5. Implement animation spec (Section 5.3) and reduced-motion still frame.
6. Implement device tier with real FPS measurement and runtime downgrade.
7. Implement presets and route tween (`usePageScenePreset`).
8. Implement theme sync with MutationObserver.
9. Implement pause/visibility/context-loss handling and full dispose.
10. Mount once in public layout via `BackgroundMount`; remove old `Scene.js`, `SceneLoader.js`, and the root-layout mount.
11. Write tests (Section 13). Fix until green.
12. Write `docs/reports/BACKGROUND_REPORT.md` with measured numbers (bundle size, FPS on a mid phone profile, memory after unmount).

---

## 13. ACCEPTANCE TESTS

- [ ] Home in light and dark: no camera overlaps headline, tag, or buttons (screenshot test on 1440, 1024, 768, 390 widths).
- [ ] Text contrast over the scene passes on every public page in both themes.
- [ ] Switching theme updates scene colors within 300 ms without reload.
- [ ] Navigating between pages keeps the same canvas (no flash) and tweens to the new preset.
- [ ] Reduced motion shows one still frame and no animation.
- [ ] Low tier / Save-Data / no WebGL shows the static backdrop and the site is fully usable.
- [ ] Tab hidden → loop stops (verified by frame counter).
- [ ] Unmount → geometries, textures, and listeners at zero.
- [ ] Portal pages contain no `<canvas>` and no three.js chunk request.
- [ ] Bundle analyzer: three.js absent from initial JS of all routes.
- [ ] `npm run lint`, `typecheck`, `test`, `build` all pass; no `console.log`, no hex colors in components.
