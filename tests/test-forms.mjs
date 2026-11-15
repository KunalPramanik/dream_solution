/**
 * Form Controls & Fields Test Suite per 06 §3.3-F & §9
 */

import fs from "fs";
import path from "path";
import assert from "assert";

console.log("==================================================");
console.log(" RUNNING TEST: FORM CONTROLS & FIELDS (06 §3.3-F)");
console.log("==================================================");

const cssPath = path.resolve("app/globals.css");
const css = fs.readFileSync(cssPath, "utf-8");

// 1. Minimum touch height & font size rule for mobile iOS zoom prevention
assert(css.includes("min-height: 44px"), "Form inputs must enforce min-height: 44px");
assert(css.includes("font-size: 16px"), "Form inputs must enforce font-size: 16px");
console.log("✓ PASS: Touch target (44px) and mobile zoom prevention (16px) enforced");

// 2. color-scheme support for native pickers and drop-downs
assert(css.includes("color-scheme: light dark"), "Form controls must declare color-scheme: light dark");
console.log("✓ PASS: Native pickers follow light/dark color-scheme");

// 3. Focus ring indicator
assert(css.includes("input:focus"), "Input focus ring must be defined");
assert(css.includes("box-shadow"), "Focus ring must have visible offset/box-shadow");
console.log("✓ PASS: Accessible focus indicators verified");

// 4. Disabled & Readonly states
assert(css.includes("input:disabled"), "Disabled input state must be defined");
assert(css.includes("input[readonly]"), "Readonly input state must be defined");
console.log("✓ PASS: Disabled and read-only states styled");

// 5. Invalid / error state
assert(css.includes('input[aria-invalid="true"]'), "Error state for aria-invalid must be defined");
console.log("✓ PASS: Accessible error styling verified");

// 6. Autofill bleach prevention
assert(css.includes("input:-webkit-autofill"), "Autofill styling must be defined to prevent bleach");
console.log("✓ PASS: Webkit autofill bleach styling verified");

console.log("==================================================");
console.log(" ALL FORM CONTROLS TESTS PASSED (06 §3.3-F)");
console.log("==================================================");
