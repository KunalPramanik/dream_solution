# DESIGN_3D.md – "Vault Lens" Design System

**Concept:** The app feels like holding a precision security lens. Dark, deep, glassy surfaces with real depth. The signature element is a **live 3D CCTV camera** that follows your finger and glows when something is active. It's unique to a surveillance business: it feels watchful, premium and trustworthy.

## 1. Principles
1. **Depth means hierarchy.** The closer to the user (higher z), the more important.
2. **Light shows state.** Green pulse = online, amber = pending, red = alert.
3. **Motion must mean something.** No decoration that doesn't explain a change.
4. **Performance first.** 60 fps on a 2 GB Android; fall back to 2.5D if the GPU is weak.

## 2. Color Tokens
| Token | Dark (default) | Light |
|---|---|---|
| `bg.base` | `#0A0E14` | `#EEF2F7` |
| `bg.surface` | `#121823` | `#FFFFFF` |
| `bg.raised` | `#1A2332` | `#F7F9FC` |
| `accent.lens` (primary) | `#2EE6D6` | `#00A89B` |
| `accent.signal` (secondary) | `#6C7BFF` | `#4A57E0` |
| `state.online` | `#3DDC84` | `#1F9D57` |
| `state.warn` | `#FFB020` | `#C98200` |
| `state.alert` | `#FF4D5E` | `#D62839` |
| `text.primary` | `#E8EEF7` | `#0F1722` |
| `text.muted` | `#8A98AD` | `#5B6A80` |
Contrast ≥ 4.5:1 for body text.

## 3. Typography
- Display: **Space Grotesk** (600/700)
- Body/UI: **Inter** (400/500/600)
- Data/IDs/serials: **JetBrains Mono** (employee ID, serial no.)
- Scale: 12 / 14 / 16 / 20 / 24 / 32 / 44. Hindi/Bengali fallback: Noto Sans Devanagari / Noto Sans Bengali.

## 4. Spacing, Radius, Elevation
- Spacing 4-pt grid: 4, 8, 12, 16, 24, 32, 48.
- Radius: 12 (chips), 20 (cards), 28 (sheets).
- **Elevation = 3 layers of depth:** ambient shadow + key light shadow + inner top highlight (1 px, 8% white). Cards also tilt up to ±6° with device gyro/pointer.

## 5. Signature 3D Elements
| Element | Implementation | Fallback |
|---|---|---|
| **Hero Lens-Cam** on Dashboard: a glTF dome camera that rotates toward the touch point, lens glows `accent.lens` | `flutter_scene` / `model_viewer_plus` (glTF, ≤ 400 KB, Draco) | Static PNG with parallax |
| **Depth cards** (job, employee, stock) with gyro parallax and layered shadows | `Transform` with perspective `setEntry(3,2,0.001)` | Flat card with shadow |
| **Stock Cube:** 3D stacked box for each category; height = quantity | Custom painter + isometric projection | Bar chart |
| **Map Pins in 3D:** extruded pins on a tilted map (45° pitch) | Google Maps tilt / MapLibre `pitch` | 2D pins |
| **Geofence Ripple:** the lock animation as a ring expanding from the pin | Shader/`AnimationController` | Pulsing circle |
| **ID Card 3D flip** (employee card with QR) | Y-axis flip 400 ms | Fade |
| **Hierarchy Tower:** District → Block → Village → Booth shown as layered glass plates you tap down | Stacked translucent layers | Breadcrumb list |

## 6. Motion
- Durations: micro 120 ms, standard 240 ms, large 420 ms. Curve: `easeOutCubic`; spring for tilt (stiffness 180, damping 18).
- Page transition: shared-element Z-push (the card grows toward you).
- Haptics: light on select, medium on lock-in, error pattern on deny.
- **Reduced motion:** disable tilt, parallax and the hero rotation, and show static art.

## 7. Key Screens (wireframe notes)
1. **Splash:** lens iris opens (1.2 s) → login.
2. **Login:** glass panel, OTP / PIN toggle, 6-dot PIN pad with depth keys.
3. **Owner Dashboard:** Lens-Cam hero (tilted), KPI depth cards (jobs, devices out, advances due), live map strip.
4. **Employees:** list as stacked cards; tap → ID card flip; tabs: Profile, Money, Work, Docs.
5. **Job Create:** search place → map pitches → pin drops with ripple → "Locked" stamp.
6. **Stock:** category cubes; filters sheet (brand, MP, status); issue/return flow with QR scan.
7. **Rates:** editable table with version timeline; "Publish to website" confirm.
8. **Authority Dashboard:** hierarchy tower and booth grid (green/amber/red dots).
9. **Repairs:** kanban (Sent → In repair → Ready → Returned).

## 8. Components (Flutter widget names)
`VaultButton, VaultCard3D, LensHero, PinPad, GeoDropdown (cascading), StatusDot, StockCube, IdCardFlip, MapLockPin, RateEditor, TimelineChip, EmptyState, SkeletonShimmer`

## 9. Performance Budget
- GPU frame ≤ 8 ms; 3D asset total ≤ 1.5 MB; textures ≤ 1024 px, compressed (ASTC/ETC2).
- Auto quality: detect device tier at launch → High (3D), Medium (parallax only), Low (flat).
- Lazy-load the 3D hero after first paint.

## 10. Accessibility
- Every 3D element has a semantic label and a non-3D alternative.
- Min touch target 48 dp; dynamic text up to 200%.
- State is never shown by color alone (add icon/text).

## 11. Brand
Name: **Dream Solution Ops**. Logo: lens iris forming a "D". Icon: teal iris on a deep navy rounded square.

## 12. Acceptance (Sprint 9)
- [ ] All tokens in code, none hard-coded
- [ ] Device-tier fallback verified on 3 phones (low, mid, high)
- [ ] Reduced-motion mode works
- [ ] Contrast audit passed
- [ ] 60 fps profile attached

---

# v2 ADDENDUM (FINAL)

## A. First-Login Gate Screens (all roles)
Stepper with 4 depth plates that lift as each step completes: **1 Change PIN → 2 Profile → 3 Verify Email → 4 Device**. The dashboard behind is blurred and locked until done.
- **PIN step:** 6-dot depth pad; live rule checklist (not sequence, not temp PIN) with state icons.
- **Profile step:** sections as collapsible glass cards with a completion ring (0–100%); photo capture frame with an iris-open animation; draft auto-save indicator.
- **Email OTP step:** 6 separate boxes, auto-advance, paste support, resend countdown, and a clear error shake.
- Success: lens "locks" animation, then the 3D hero drops in.

## B. Asset Health and Loss Panel (Owner dashboard)
- **Health Cube Wall:** one cube per category (Camera, Adapter, UPS, Laptop, Desktop, HDD, SIM…). Each cube is split into stacked slabs: Working (green), Not Working (amber), In Repair (blue), Lost/Stolen (red). Height = quantity. Tap → drill into the list.
- Big numbers under the wall: `Cameras lost`, `Adapters not working`, `Loss value ₹`.
- Trend sparkline and "worst models" ranking.
- Colour is never the only signal: each slab has an icon and a count label.

## C. Laptop/Desktop Configuration Card
Flip card: front = photo, tag, holder, condition; back = spec sheet (CPU, RAM, storage, OS, software, MAC) with a PASS/FAIL badge against the config template and a battery/disk health bar.

## D. Command Hub updates
- `[DEMO]` ribbon across simulated feeds; none in production mode.
- Quad view tiles tilt on hover and expand with a Z-push.
- Replace F-key hints with a **Ctrl/Cmd+K command palette** glass overlay and `Alt+N` badges.
- Monospace tags remain (`[ONLINE]`, `[FAULT]`, `[LOST]`); the `[ECI CERTIFIED]` tag is removed.

## E. Additional Components
`GateStepper, PinRuleChecklist, OtpBoxes, ProfileRing, HealthCubeWall, LossValueTile, ConfigCard, PassFailBadge, CommandPalette, DemoRibbon, ChallanSignPad`

## F. Acceptance additions
- [ ] Gate stepper is unskippable by back button and deep link
- [ ] Health Cube Wall readable by colour-blind users (icons + labels)
- [ ] Command palette keyboard-accessible, screen-reader labelled
