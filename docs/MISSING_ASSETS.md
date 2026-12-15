# Missing Assets Ledger (`docs/MISSING_ASSETS.md`)

**Generated:** 2026-12-16 (Sprint 0)  
**Source:** Checked against `public/assets/cameras/` and `docs/ASSETS.md`.

## Status of Asset Source
- `docs/ASSETS.md`: **Not found** in repository.
- `public/assets/cameras/`: **Directory does not exist** (0 real camera photos, 0 `.glb` 3D models).

## Missing Real Product Assets Required From Owner
Per `AGENTS.md` (*Real cameras only*), every camera shown on the website must be a real product the business sells, supplied in `public/assets/cameras/`. Until supplied, camera showcase/detail blocks will hide cleanly rather than showing drawn or stock pictures.

| Asset Category | Expected Path Pattern | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Hero Camera Cut-out Photo(s)** | `public/assets/cameras/<slug>/hero.webp` | **MISSING** | Used for Home hero depth-tilt layers. |
| **Dome Camera Product Photos + Datasheet** | `public/assets/cameras/<slug>/*.webp` | **MISSING** | Needed for `/cameras`, `/cameras/[slug]`, and `Plan my cameras`. |
| **Bullet Camera Product Photos + Datasheet** | `public/assets/cameras/<slug>/*.webp` | **MISSING** | Needed for `/cameras`, `/cameras/[slug]`, and `Plan my cameras`. |
| **PTZ Camera Product Photos + Datasheet** | `public/assets/cameras/<slug>/*.webp` | **MISSING** | Needed for `/cameras`, `/cameras/[slug]`, and `Plan my cameras`. |
| **4G / Wi-Fi / Solar Camera Photos + Datasheet** | `public/assets/cameras/<slug>/*.webp` | **MISSING** | Needed for `/cameras` and `/cameras/[slug]`. |
| **Optional 3D `.glb` Models** | `public/assets/cameras/<slug>/model.glb` | **MISSING (Optional)** | Only shown on `/cameras/[slug]` when a `.glb` file is supplied. |
| **Real Installation / Site Work Photos** | `public/assets/projects/*.webp` | **MISSING (Optional)** | For Home/Projects showcase; omitted until supplied. |
