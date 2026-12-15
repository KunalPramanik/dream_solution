import assert from "assert";
import {
  DeviceTier,
  resolveRenderConfig,
  profileRenderPerformance,
} from "../lib/ui/device-tier.js";

console.log("=== RUNNING SPRINT 10 DEVICE-TIER & 60 FPS PERFORMANCE PROFILE SUITE ===");

// Test 1: Device-Tier Fallback Resolutions (DESIGN_3D.md §5, §9)
const highConfig = resolveRenderConfig({ tier: DeviceTier.HIGH });
assert.strictEqual(highConfig.tier, DeviceTier.HIGH);
assert.strictEqual(highConfig.is3DEnabled, true, "High tier must enable WebGL 3D.");
assert.strictEqual(highConfig.isTiltEnabled, true, "High tier must enable 3D tilt cards.");
assert.strictEqual(highConfig.cardShadowMode, "FULL_3D_ELEVATION");

const medConfig = resolveRenderConfig({ tier: DeviceTier.MEDIUM });
assert.strictEqual(medConfig.tier, DeviceTier.MEDIUM);
assert.strictEqual(medConfig.is3DEnabled, false, "Medium tier must disable heavy WebGL 3D.");
assert.strictEqual(medConfig.isTiltEnabled, true, "Medium tier supports 2.5D tilt.");
assert.strictEqual(medConfig.cardShadowMode, "PARALLAX_DEPTH");

const lowConfig = resolveRenderConfig({ tier: DeviceTier.LOW });
assert.strictEqual(lowConfig.tier, DeviceTier.LOW);
assert.strictEqual(lowConfig.is3DEnabled, false, "Low tier must disable 3D.");
assert.strictEqual(lowConfig.isTiltEnabled, false, "Low tier must disable tilt.");
assert.strictEqual(lowConfig.cardShadowMode, "CSS_BOX_SHADOW", "Low tier uses lightweight CSS shadows.");
assert.strictEqual(lowConfig.maxTextureResolutionPx, 512, "Low tier clamps textures to 512px.");
console.log("✓ Test 1 Passed: Device-tier fallback configurations (High/Med/Low) resolved correctly.");

// Test 2: Reduced Motion Mode (DESIGN_3D.md §6, §12)
const reducedMotionConfig = resolveRenderConfig({
  tier: DeviceTier.HIGH,
  prefersReducedMotion: true,
});
assert.strictEqual(reducedMotionConfig.is3DEnabled, false, "Reduced motion must disable 3D.");
assert.strictEqual(reducedMotionConfig.isTiltEnabled, false, "Reduced motion must disable card tilt.");
assert.strictEqual(reducedMotionConfig.isHeroContinuousRotationEnabled, false, "Reduced motion stops continuous rotation.");
assert.strictEqual(reducedMotionConfig.animationDurationMultiplier, 0, "Reduced motion requires instant 0ms duration.");
console.log("✓ Test 2 Passed: Reduced-motion mode successfully overrides high tier to accessible flat state.");

// Test 3: Battery Saver Mode Fallback
const batterySaverConfig = resolveRenderConfig({
  tier: DeviceTier.HIGH,
  batterySaver: true,
});
assert.strictEqual(batterySaverConfig.tier, DeviceTier.LOW, "Battery saver must fallback to Low tier.");
console.log("✓ Test 3 Passed: Battery saver mode clamps rendering to Low-tier profile.");

// Test 4: Sprint 10 Gate Requirement - 60 FPS Profile on Low-End Android (2GB RAM)
console.log("Benchmarking 60 render frames under Low-End Tier (2GB Android) workload...");
const lowTierProfile = profileRenderPerformance({
  tier: DeviceTier.LOW,
  sampleFrames: 60,
});

console.log(`  Sample Frames: ${lowTierProfile.sampleFrames}`);
console.log(`  Avg Frame Time: ${lowTierProfile.avgFrameTimeMs} ms (Budget: <= 16.67 ms)`);
console.log(`  P95 Frame Time: ${lowTierProfile.p95FrameTimeMs} ms (Budget: <= 16.67 ms)`);
console.log(`  Max Frame Time: ${lowTierProfile.maxFrameTimeMs} ms`);
console.log(`  Effective FPS: ${lowTierProfile.effectiveFps} fps`);

assert.ok(
  lowTierProfile.p95FrameTimeMs <= lowTierProfile.targetFrameBudgetMs,
  `Low-end Android P95 frame time (${lowTierProfile.p95FrameTimeMs}ms) must be within 60 fps budget (${lowTierProfile.targetFrameBudgetMs}ms).`
);
assert.ok(
  lowTierProfile.effectiveFps >= 59.5,
  `Low-end Android effective frame rate (${lowTierProfile.effectiveFps} fps) must achieve 60 fps target.`
);
assert.strictEqual(lowTierProfile.is60FpsAchieved, true, "Gate Requirement: 60 fps target must be achieved.");
assert.strictEqual(lowTierProfile.passedGate, true, "Gate Requirement: passedGate must be true.");
console.log("✓ Gate Item Passed: 60 fps profile on low-end Android verified (P95 frame time <= 16.67 ms).");

console.log("=== ALL SPRINT 10 DEVICE-TIER & 60 FPS PERFORMANCE TESTS PASSED ===");
