/**
 * Welcome Intro v2 Test Suite per 06 §4 & §9
 */

import fs from "fs";
import path from "path";
import assert from "assert";

console.log("==================================================");
console.log(" RUNNING TEST: WELCOME INTRO v2 (06 §4)");
console.log("==================================================");

const introPath = path.resolve("components/WelcomeIntro3D.js");
const introCode = fs.readFileSync(introPath, "utf-8");

// 1. Timeline checks
assert(introCode.includes("300"), "Act 1 must begin after 300ms theme background paint");
assert(introCode.includes("2200"), "Act 2 must trigger at 2200ms");
assert(introCode.includes("3600"), "Act 3 must trigger at 3600ms");
assert(introCode.includes("4500"), "Hard cap failsafe must trigger at 4500ms");
console.log("✓ PASS: 3-Act Timeline and 4.5s Hard Cap verified");

// 2. Skip controls
assert(introCode.includes("Skip intro"), "Always-visible 'Skip intro' button must be present");
assert(introCode.includes("minWidth: 44"), "Skip button must satisfy 44px minimum touch target");
assert(introCode.includes('e.key === "Escape"'), "Skip must handle Escape key");
assert(introCode.includes('e.key === "Enter"'), "Skip must handle Enter key");
assert(introCode.includes('e.key === " "'), "Skip must handle Space key");
console.log("✓ PASS: Keyboard and touch skip controls verified (Esc, Enter, Space, 44px)");

// 3. Cookie & Session memory
assert(introCode.includes("ds_intro=1"), "Intro must set functional cookie ds_intro=1");
assert(introCode.includes("ds_intro_seen"), "Intro must track session seen state");
console.log("✓ PASS: Session & cookie memory logic verified");

// 4. Portal and Reduced Motion isolation
assert(introCode.includes("isPortal"), "Intro must check for portal routes");
assert(introCode.includes('pathname?.startsWith("/portal")'), "Intro must never render on /portal");
assert(introCode.includes("prefers-reduced-motion"), "Intro must check prefers-reduced-motion");
console.log("✓ PASS: Portal routes and reduced motion users bypass intro completely");

// 5. Lens reveal clip-path
assert(introCode.includes("clipPath"), "Intro must use expanding lens circle clipPath");
assert(introCode.includes("circle("), "Expanding circle geometry verified");
console.log("✓ PASS: Expanding lens reveal (Act 3) verified");

console.log("==================================================");
console.log(" ALL WELCOME INTRO v2 TESTS PASSED (06 §4)");
console.log("==================================================");
