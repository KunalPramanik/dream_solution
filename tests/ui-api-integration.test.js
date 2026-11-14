import assert from "assert";
import { GET as getTokens } from "../app/api/v1/ui/tokens/route.js";
import { GET as getI18n } from "../app/api/v1/ui/i18n/route.js";
import { GET as getPerfProfile } from "../app/api/v1/ui/perf-profile/route.js";

console.log("=== RUNNING SPRINT 10 UI API INTEGRATION SUITE ===");

// 1. GET /api/v1/ui/tokens
const tokensRes = await getTokens();
assert.strictEqual(tokensRes.status, 200);
const tokensData = await tokensRes.json();
assert.strictEqual(tokensData.success, true);
assert.strictEqual(tokensData.accessibility.contrastAuditPassed, true);
assert.strictEqual(tokensData.accessibility.wcagComplianceLevel, "WCAG 2.1 AA");
assert.ok(tokensData.tokens.colors.dark.accent.lens === "#2EE6D6");
console.log("✓ API Test 1: GET /api/v1/ui/tokens returned tokens with passed WCAG AA contrast audit.");

// 2. GET /api/v1/ui/i18n
const i18nHiReq = new Request("http://localhost/api/v1/ui/i18n?lang=hi");
const i18nHiRes = await getI18n(i18nHiReq);
assert.strictEqual(i18nHiRes.status, 200);
const i18nHiData = await i18nHiRes.json();
assert.strictEqual(i18nHiData.locale, "hi");
assert.strictEqual(i18nHiData.dictionary.app.name, "ड्रीम सॉल्यूशंस ऑप्स");

const i18nBnReq = new Request("http://localhost/api/v1/ui/i18n?lang=bn");
const i18nBnRes = await getI18n(i18nBnReq);
assert.strictEqual(i18nBnRes.status, 200);
const i18nBnData = await i18nBnRes.json();
assert.strictEqual(i18nBnData.locale, "bn");
assert.strictEqual(i18nBnData.dictionary.app.name, "ড্রিম সলিউশনস অপস");
console.log("✓ API Test 2: GET /api/v1/ui/i18n returned Hindi and Bengali translation bundles.");

// 3. GET /api/v1/ui/perf-profile
const perfLowReq = new Request("http://localhost/api/v1/ui/perf-profile?tier=low");
const perfLowRes = await getPerfProfile(perfLowReq);
assert.strictEqual(perfLowRes.status, 200);
const perfLowData = await perfLowRes.json();
assert.strictEqual(perfLowData.tier, "LOW");
assert.strictEqual(perfLowData.is60FpsAchieved, true);
assert.ok(perfLowData.p95FrameTimeMs <= 16.67);
assert.strictEqual(perfLowData.passedGate, true);
console.log("✓ API Test 3: GET /api/v1/ui/perf-profile verified 60 fps budget on low-end Android.");

console.log("=== ALL SPRINT 10 UI API INTEGRATION TESTS PASSED ===");
