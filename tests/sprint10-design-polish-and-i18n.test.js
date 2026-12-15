import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Localization & Currency
import {
  SupportedLocales,
  DICTIONARY,
  t,
  formatCurrencyPaise,
  getLocaleDictionary,
} from "../lib/ui/i18n.js";

// Contrast & Token Audit
import {
  calculateRelativeLuminance,
  calculateContrastRatio,
  runContrastAudit,
} from "../lib/ui/contrast-audit.js";
import { COLOR_TOKENS } from "../lib/ui/tokens.js";

// Device Tier & 60 FPS Profiling
import {
  DeviceTier,
  resolveRenderConfig,
  profileRenderPerformance,
} from "../lib/ui/device-tier.js";

describe("Sprint 10: Design System Polish, Multi-Language & 60 FPS Performance", () => {
  it("10.1 Tri-Lingual Localization: Complete key parity across EN, HI, and BN", () => {
    assert.deepEqual(Object.values(SupportedLocales), ["en", "hi", "bn"]);

    const requiredKeys = [
      "app.name",
      "app.subtitle",
      "nav.commandHub",
      "nav.deployments",
      "nav.inventory",
      "nav.staff",
      "nav.inquiries",
      "nav.bookings",
      "nav.billing",
      "nav.authority",
      "nav.alerts",
      "gate.title",
      "gate.step1Title",
      "gate.step2Title",
      "gate.step3Title",
      "gate.step4Title",
      "gate.pinRuleSequence",
      "gate.lockedNotice",
      "status.online",
      "status.faulty",
      "status.inRepair",
      "status.demoRibbon",
      "status.liveRibbon",
      "actions.emergencySos",
      "actions.markAllSeen",
      "actions.runAuditVerify",
    ];

    for (const loc of ["en", "hi", "bn"]) {
      for (const key of requiredKeys) {
        const translation = t(key, loc);
        assert.ok(
          translation && translation !== key,
          `Missing translation for '${key}' in locale '${loc}'.`
        );
      }
    }

    // Specific text checks
    assert.equal(t("status.demoRibbon", "en"), "[DEMO]");
    assert.equal(t("status.liveRibbon", "en"), "[LIVE]");
  });

  it("10.2 Indian Rupee Currency Formatting from integer paise", () => {
    assert.equal(formatCurrencyPaise(100000, "en"), "INR 1,000.00");
    assert.equal(formatCurrencyPaise(12500000, "hi"), "₹1,25,000.00");
    assert.equal(formatCurrencyPaise(12500000, "bn"), "৳1,25,000.00");
    assert.equal(formatCurrencyPaise(0, "en"), "INR 0.00");
  });

  it("10.3 Design Token Contrast Audit: WCAG 2.1 AA Compliance across Light and Dark Themes", () => {
    // Luminance formulas
    assert.equal(+calculateRelativeLuminance("#FFFFFF").toFixed(2), 1.0);
    assert.equal(+calculateRelativeLuminance("#000000").toFixed(2), 0.0);
    assert.equal(calculateContrastRatio("#FFFFFF", "#000000"), 21.0);

    // Full system token audit
    const audit = runContrastAudit();
    assert.equal(audit.passed, true);
    assert.equal(audit.failedCount, 0);

    // Dark mode primary text on base background
    const darkRatio = calculateContrastRatio(COLOR_TOKENS.dark.text.primary, COLOR_TOKENS.dark.bg.base);
    assert.ok(darkRatio >= 14.0);

    // Light mode primary text on base background
    const lightRatio = calculateContrastRatio(COLOR_TOKENS.light.text.primary, COLOR_TOKENS.light.bg.base);
    assert.ok(lightRatio >= 13.0);

    // Accessibility checks
    assert.equal(audit.a11yChecks.colorBlindSafety.conforming, true);
    assert.equal(audit.a11yChecks.minTouchTarget.conforming, true);
    assert.equal(audit.a11yChecks.screenReaderLabels.conforming, true);
    assert.equal(audit.a11yChecks.reducedMotionSupport.conforming, true);
  });

  it("10.4 Device Tier Rendering Configuration & Fallbacks", () => {
    // High tier: WebGL 3D enabled, full tilt
    const high = resolveRenderConfig({ tier: DeviceTier.HIGH });
    assert.equal(high.tier, DeviceTier.HIGH);
    assert.equal(high.is3DEnabled, true);
    assert.equal(high.isTiltEnabled, true);

    // Medium tier: 2.5D parallax, WebGL disabled
    const med = resolveRenderConfig({ tier: DeviceTier.MEDIUM });
    assert.equal(med.tier, DeviceTier.MEDIUM);
    assert.equal(med.is3DEnabled, false);
    assert.equal(med.isTiltEnabled, true);

    // Low tier: flat CSS shadows, no tilt
    const low = resolveRenderConfig({ tier: DeviceTier.LOW });
    assert.equal(low.tier, DeviceTier.LOW);
    assert.equal(low.is3DEnabled, false);
    assert.equal(low.isTiltEnabled, false);
    assert.equal(low.cardShadowMode, "CSS_BOX_SHADOW");

    // Battery saver mode: clamps to low tier
    const battery = resolveRenderConfig({ tier: DeviceTier.HIGH, batterySaver: true });
    assert.equal(battery.tier, DeviceTier.LOW);
  });

  it("10.5 Real 60 FPS Performance Profile on Low-End Workload (<= 16.67ms frame time)", () => {
    const profile = profileRenderPerformance({
      tier: DeviceTier.LOW,
      sampleFrames: 60,
    });

    assert.equal(profile.sampleFrames, 60);
    assert.ok(profile.avgFrameTimeMs <= 16.67, `Avg frame time ${profile.avgFrameTimeMs}ms exceeds 60fps budget (16.67ms)`);
    assert.ok(profile.p95FrameTimeMs <= 16.67, `P95 frame time ${profile.p95FrameTimeMs}ms exceeds 60fps budget`);
  });

  it("10.6 Reduced-Motion Accessibility Overrides", () => {
    const reducedMotion = resolveRenderConfig({
      tier: DeviceTier.HIGH,
      prefersReducedMotion: true,
    });

    assert.equal(reducedMotion.is3DEnabled, false);
    assert.equal(reducedMotion.isTiltEnabled, false);
    assert.equal(reducedMotion.isHeroContinuousRotationEnabled, false);
    assert.equal(reducedMotion.animationDurationMultiplier, 0);
  });
});
