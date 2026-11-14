import assert from "assert";
import {
  SupportedLocales,
  DICTIONARY,
  t,
  formatCurrencyPaise,
  getLocaleDictionary,
} from "../lib/ui/i18n.js";

console.log("=== RUNNING SPRINT 10 TRI-LINGUAL LOCALISATION (EN/HI/BN) SUITE ===");

// Test 1: Supported Locales List
assert.deepStrictEqual(Object.values(SupportedLocales), ["en", "hi", "bn"]);
console.log("✓ Test 1 Passed: Supported locales verified (en, hi, bn).");

// Test 2: Dictionary Completeness Check across all 3 languages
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
      `Missing translation for key '${key}' in locale '${loc}'.`
    );
  }
}
console.log("✓ Test 2 Passed: All required UI navigation, gate stepper, and status keys translated across EN, HI, and BN.");

// Test 3: Specific language translations validation
// English
assert.strictEqual(t("app.name", "en"), "Dream Solutions Ops");
assert.strictEqual(t("status.demoRibbon", "en"), "[DEMO]");
assert.strictEqual(t("actions.emergencySos", "en"), "EMERGENCY SOS");

// Hindi
assert.strictEqual(t("app.name", "hi"), "ड्रीम सॉल्यूशंस ऑप्स");
assert.strictEqual(t("nav.commandHub", "hi"), "कमांड हब");
assert.strictEqual(t("actions.emergencySos", "hi"), "आपातकालीन एसओएस");

// Bengali
assert.strictEqual(t("app.name", "bn"), "ড্রিম সলিউশনস অপস");
assert.strictEqual(t("nav.commandHub", "bn"), "কমান্ড হাব");
assert.strictEqual(t("actions.emergencySos", "bn"), "জরুরী এসওএস");
assert.strictEqual(t("gate.step1Title", "bn"), "১. পিন পরিবর্তন করুন");
console.log("✓ Test 3 Passed: High-fidelity Hindi (Devanagari) and Bengali (Bangla) translations verified.");

// Test 4: Graceful English Fallback for undefined key
const fallbackResult = t("nonexistent.nested.key", "hi");
assert.strictEqual(fallbackResult, "nonexistent.nested.key", "Missing key returns key path gracefully.");

// Test 5: Indian Currency Grouping in Paise Format
// 15000000 paise = 1,50,000.00 rupees
const formattedEn = formatCurrencyPaise(15000000, "en");
assert.strictEqual(formattedEn, "INR 1,50,000.00");

const formattedHi = formatCurrencyPaise(15000000, "hi");
assert.strictEqual(formattedHi, "₹1,50,000.00");

const formattedBn = formatCurrencyPaise(15000000, "bn");
assert.strictEqual(formattedBn, "৳1,50,000.00");

// Odd paise rounding
const oddPaise = formatCurrencyPaise(5900075, "hi");
assert.strictEqual(oddPaise, "₹59,000.75");
console.log("✓ Test 5 Passed: Indian numbering system (Lakh/Crore) currency grouping verified in integer paise.");

// Test 6: getLocaleDictionary API function
const enDict = getLocaleDictionary("en");
assert.strictEqual(enDict.locale, "en");
assert.ok(enDict.dictionary.app !== undefined);

const bnDict = getLocaleDictionary("bn");
assert.strictEqual(bnDict.locale, "bn");
assert.ok(bnDict.dictionary.gate !== undefined);
console.log("✓ Test 6 Passed: getLocaleDictionary returned complete locale bundle.");

console.log("=== ALL SPRINT 10 TRI-LINGUAL LOCALISATION TESTS PASSED ===");
