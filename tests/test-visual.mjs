/**
 * Visual Test Suite per 06 §3.3 & §9
 * Verifies stacking order, scene zones, safe zones, and luminance rules.
 */

import fs from "fs";
import path from "path";
import assert from "assert";

console.log("==================================================");
console.log(" RUNNING TEST: VISUAL & STACKING (06 §3)");
console.log("==================================================");

// 1. Stacking order rule test in globals.css
const cssPath = path.resolve("app/globals.css");
const css = fs.readFileSync(cssPath, "utf-8");

assert(css.includes(".bg-layer"), "globals.css must define .bg-layer");
assert(css.includes("z-index: -1"), ".bg-layer must have z-index: -1");
assert(css.includes("pointer-events: none"), ".bg-layer must have pointer-events: none");
assert(css.includes(".site-shell"), "globals.css must define .site-shell");
assert(css.includes("isolation: isolate"), ".site-shell must have isolation: isolate");
assert(css.includes("z-index: 1"), ".site-shell must have z-index: 1");
console.log("✓ PASS: Hard Stacking Rule (.bg-layer z-index: -1, .site-shell z-index: 1)");

// 2. Layout nesting verification
const layoutPath = path.resolve("app/layout.js");
const layoutCode = fs.readFileSync(layoutPath, "utf-8");
assert(layoutCode.includes("BackgroundMount"), "Root layout must mount BackgroundMount");
assert(layoutCode.includes('<div className="site-shell">'), "Root layout must wrap content in site-shell");
console.log("✓ PASS: Root layout correctly isolates background and shell");

// 3. Materials and Glare Control in SceneBackground.js
const sceneBgPath = path.resolve("components/background/SceneBackground.js");
const sceneBgCode = fs.readFileSync(sceneBgPath, "utf-8");
assert(sceneBgCode.includes("0xcbd3df"), "Light mode camera body must use soft grey-blue (#CBD3DF)");
assert(sceneBgCode.includes("0x2a3345"), "Dark mode camera body must use gunmetal (#2A3345)");
assert(sceneBgCode.includes("0x2a3547"), "Light mode lens must use slate (#2A3547)");
assert(sceneBgCode.includes("0x0a0f1a"), "Dark mode lens must use deep dark slate (#0A0F1A)");
assert(sceneBgCode.includes("toneMappingExposure = 0.85"), "Exposure must be capped at 0.85 to prevent glare");
console.log("✓ PASS: Materials & Glare Control verified (no harsh white bodies or pure black blobs)");

// 4. Scene Zones Verification in app/page.js
const homePath = path.resolve("app/page.js");
const homeCode = fs.readFileSync(homePath, "utf-8");
assert(homeCode.includes('data-scene="showcase"'), "Hero must declare data-scene='showcase'");
assert(homeCode.includes('data-scene="ambient"'), "Content sections must declare data-scene='ambient'");
assert(homeCode.includes('data-scene="quiet"'), "Forms/FAQ must declare data-scene='quiet'");
assert(homeCode.includes("data-scene-avoid"), "Text panels must declare data-scene-avoid");
assert(homeCode.includes("glass--strong"), "Content blocks must sit on .glass--strong panels");
console.log("✓ PASS: Scene Zones & Safe Zone avoidance verified");

console.log("==================================================");
console.log(" ALL VISUAL TESTS PASSED (06 §3)");
console.log("==================================================");
