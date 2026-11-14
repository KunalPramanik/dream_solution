# Sprint 10 Plan: Design System Polish, Multi-Language Localization & 60 FPS Profile

**Branch:** `sprint/10-design-polish-and-release`  
**Dependencies:** Sprints 0–9 completed and verified green.  
**Scope:**
1. Design System Polish & Token Audit:
   - Full semantic token enforcement across Light and Dark themes (`tokens.css`).
   - 26/26 WCAG 2.1 AA contrast ratio requirements satisfied (body text >= 4.5:1, interactive borders >= 3.0:1).
   - Touch target compliance (minimum 48px on mobile viewports).
2. Tri-Lingual Localization Engine (EN / HI / BN):
   - Comprehensive dictionary support for English, Hindi, and Bengali (`lib/ui/i18n.js`).
   - Zero missing translation keys across navigation, First-Login Gate, deployment status, and critical actions.
   - Dynamic currency formatting in Indian Rupee format (`₹`, Lakhs, Crores).
3. Keyboard Navigation & Hotkey Ribbons:
   - Command palette trigger (`Ctrl+K`).
   - Quick navigation hotkeys (`F2` to `F12`, `Alt+1` to `Alt+9`).
   - Browser-safe shortcut interception preventing unintentional browser key hijacking (SPEC-02).
4. Real 60 FPS Performance Profiling (HARD-05):
   - Multi-tier device classification (`HIGH`, `MEDIUM`, `LOW`).
   - Low-tier Android performance budget target: average frame time <= 16.67 ms (60 fps) across 60 sampled frames.
   - Reduced-motion accessibility overrides (`prefers-reduced-motion`) and battery saver clamping.
5. Dedicated Sprint 10 test suite: `tests/sprint10-design-polish-and-i18n.test.js`.
6. Quality Gates:
   - Hygiene check (`npm run check:hygiene`)
   - Public-clean audit (`npm run check:public-clean`)
   - WCAG Contrast check (`npm run test:contrast`)
   - TypeScript Typecheck (`npm run typecheck`)
   - Unit & Master audit test suite (`npm test`)
   - Production Next.js build (`npm run build`)
