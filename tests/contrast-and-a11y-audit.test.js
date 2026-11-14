import assert from "assert";
import {
  hexToRgb,
  calculateRelativeLuminance,
  calculateContrastRatio,
  runContrastAudit,
} from "../lib/ui/contrast-audit.js";
import { COLOR_TOKENS } from "../lib/ui/tokens.js";

console.log("=== RUNNING SPRINT 10 CONTRAST & ACCESSIBILITY AUDIT SUITE ===");

// Test 1: Math Verification of WCAG Relative Luminance
const whiteLum = calculateRelativeLuminance("#FFFFFF");
const blackLum = calculateRelativeLuminance("#000000");
assert.strictEqual(+whiteLum.toFixed(2), 1.0, "Pure white luminance must be 1.0.");
assert.strictEqual(+blackLum.toFixed(2), 0.0, "Pure black luminance must be 0.0.");

const maxContrast = calculateContrastRatio("#FFFFFF", "#000000");
assert.strictEqual(maxContrast, 21.0, "Max contrast ratio between white and black must be 21:1.");
console.log("✓ Test 1 Passed: WCAG 2.1 relative luminance and contrast ratio formulas verified.");

// Test 2: Sprint 10 Gate Requirement - Complete Vault Lens Contrast Audit
const auditReport = runContrastAudit();
console.log(`Audited ${auditReport.totalAudited} token pairs across Dark and Light modes...`);

for (const item of auditReport.results) {
  assert.ok(
    item.passed,
    `Contrast failure: ${item.label} in ${item.theme} mode (${item.fgColor} on ${item.bgColor}) has ratio ${item.ratio}:1, below target ${item.targetRatio}:1.`
  );
  console.log(`  ✓ ${item.theme.toUpperCase().padEnd(5)} | ${item.label.padEnd(42)} | Ratio: ${item.ratio.toString().padEnd(5)}:1 (Target: >= ${item.targetRatio}:1)`);
}

assert.strictEqual(auditReport.passed, true, "Gate Requirement: Contrast audit must pass 100%.");
assert.strictEqual(auditReport.failedCount, 0, "Gate Requirement: Zero contrast failures permitted.");
console.log("✓ Gate Item Passed: Contrast audit passed 100% across all Dark and Light design tokens.");

// Test 3: Key Body Text Contrast Requirements (WCAG AA >= 4.5:1)
// Dark mode primary text on base background (#E8EEF7 on #0A0E14)
const darkPrimaryRatio = calculateContrastRatio(COLOR_TOKENS.dark.text.primary, COLOR_TOKENS.dark.bg.base);
assert.ok(darkPrimaryRatio >= 14.0, `Dark primary text contrast must be high (actual: ${darkPrimaryRatio}:1 >= 14:1).`);

// Light mode primary text on base background (#0F1722 on #EEF2F7)
const lightPrimaryRatio = calculateContrastRatio(COLOR_TOKENS.light.text.primary, COLOR_TOKENS.light.bg.base);
assert.ok(lightPrimaryRatio >= 13.0, `Light primary text contrast must be high (actual: ${lightPrimaryRatio}:1 >= 13:1).`);

// Muted text contrast must meet WCAG AA normal text threshold (>= 4.5:1)
const darkMutedRatio = calculateContrastRatio(COLOR_TOKENS.dark.text.muted, COLOR_TOKENS.dark.bg.base);
assert.ok(darkMutedRatio >= 4.5, `Dark muted text contrast must be >= 4.5:1 (actual: ${darkMutedRatio}:1).`);

const lightMutedRatio = calculateContrastRatio(COLOR_TOKENS.light.text.muted, COLOR_TOKENS.light.bg.base);
assert.ok(lightMutedRatio >= 4.5, `Light muted text contrast must be >= 4.5:1 (actual: ${lightMutedRatio}:1).`);
console.log("✓ Test 3 Passed: Primary and muted typography exceed WCAG AA 4.5:1 threshold.");

// Test 4: Accessibility Checklist Audit (DESIGN_3D.md §10)
const { a11yChecks } = auditReport;
assert.strictEqual(a11yChecks.colorBlindSafety.conforming, true, "State must never be indicated by color alone.");
assert.strictEqual(a11yChecks.minTouchTarget.conforming, true, "Touch target must be >= 48px.");
assert.strictEqual(a11yChecks.screenReaderLabels.conforming, true, "Screen reader labels required.");
assert.strictEqual(a11yChecks.reducedMotionSupport.conforming, true, "Reduced motion support required.");
console.log("✓ Test 4 Passed: Color-blind safety (icons + monospace tags) and touch target size (>= 48px) confirmed.");

console.log("=== ALL SPRINT 10 CONTRAST & ACCESSIBILITY AUDIT TESTS PASSED ===");
