# Motion & Spatial 3D Specification (`docs/design/motion.md`)

- **Durations & Easings (`styles/tokens.css:140-144`):**
  - `--duration-hover`: `120ms`
  - `--duration-menu`: `200ms`
  - `--duration-modal`: `300ms`
  - `--ease-standard`: `cubic-bezier(0.2, 0, 0, 1)`
- **First-Visit Intro (`components/WelcomeIntro3D.js`):**
  - Plays once per device (`localStorage`), always provides a visible `Skip` button, never blocks LCP, and collapses to a `1.5s` static fade when `prefers-reduced-motion: reduce` is active.
- **Shared WebGL Background (`components/background/SceneBackground.js`):**
  - Single fixed Three.js canvas behind content (`pointer-events: none`), DPR capped at `1.5`, pauses when tab is hidden (`visibilitychange`), falls back to `StaticBackdrop` when WebGL fails or `navigator.connection.saveData` is enabled.
- **Reduced Motion:** `styles/tokens.css:151-161` enforces `0.01ms` animation/transition durations under `@media (prefers-reduced-motion: reduce)`.
