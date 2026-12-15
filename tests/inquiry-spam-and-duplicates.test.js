import assert from "assert";
import {
  captureWebsiteInquiry,
  generateWhatsAppReply,
  updateInquiryStatus,
  InquiryStatus,
  _resetInquiryStore,
} from "../lib/commercial/inquiry-pipeline.js";

console.log("=== RUNNING INQUIRY SPAM PROTECTION & DUPLICATE TESTS ===");

_resetInquiryStore();
const spammerIp = "192.168.1.105";

// 1. Submit 3 inquiries within rate limit -> All succeed
for (let i = 1; i <= 3; i++) {
  const inq = captureWebsiteInquiry({
    name: `Client ${i}`,
    phone: `983200110${i}`,
    service: "Durga Puja Pandal CCTV Surveillance",
    captchaToken: "valid_captcha_token",
    clientIp: spammerIp,
  });
  assert.ok(inq.id.startsWith("INQ-"));
}
console.log("✓ Initial 3 inquiries within window accepted.");

// 2. GATE ITEM VERIFICATION: 4th rapid inquiry from same IP is BLOCKED!
let spamBlocked = false;
try {
  captureWebsiteInquiry({
    name: "Spam Bot",
    phone: "9832009999",
    service: "Durga Puja Pandal CCTV Surveillance",
    captchaToken: "valid_captcha_token",
    clientIp: spammerIp,
  });
} catch (err) {
  if (err.status === 429 && err.code === "RATE_LIMIT_EXCEEDED") {
    spamBlocked = true;
  }
}
assert.strictEqual(spamBlocked, true, "Gate Requirement: Spam inquiry exceeding 3 per 10m must be blocked with 429");
console.log("✓ Gate Item Passed: Automated spam test blocked with HTTP 429 RATE_LIMIT_EXCEEDED.");

// 3. CAPTCHA Verification Test
let captchaBlocked = false;
try {
  captureWebsiteInquiry({
    name: "Invalid Client",
    phone: "9832005555",
    service: "Warehouse Security",
    captchaToken: "invalid_token",
    clientIp: "10.0.0.1",
  });
} catch (err) {
  if (err.status === 400 && err.code === "CAPTCHA_FAILED") {
    captchaBlocked = true;
  }
}
assert.strictEqual(captchaBlocked, true, "Invalid CAPTCHA token must reject with 400");
console.log("✓ Invalid CAPTCHA attempt successfully intercepted and blocked.");

// 4. Duplicate Lead Detection Test
const clientIp2 = "10.0.0.2";
const primaryInquiry = captureWebsiteInquiry({
  name: "Alok Mukherjee",
  phone: "9832998877",
  service: "Board Exam Webcasting",
  clientIp: clientIp2,
});
assert.strictEqual(primaryInquiry.isDuplicate, false);

// Submits second inquiry with exact same phone & service
const duplicateInquiry = captureWebsiteInquiry({
  name: "Alok Mukherjee",
  phone: "9832998877",
  service: "Board Exam Webcasting",
  clientIp: "10.0.0.3", // Even from different IP, phone+service identifies duplicate!
});
assert.strictEqual(duplicateInquiry.isDuplicate, true);
assert.strictEqual(duplicateInquiry.duplicateOf, primaryInquiry.id);
console.log(`✓ Duplicate lead correctly identified within 24h window (Linked to ${primaryInquiry.id}).`);

// 5. Pipeline State Transition & WhatsApp Quick-Reply
updateInquiryStatus(primaryInquiry.id, InquiryStatus.CONTACTED);
const wa = generateWhatsAppReply(primaryInquiry.id);
assert.ok(wa.encodedUrl.includes("wa.me"));
assert.ok(wa.messageText.includes(primaryInquiry.id));
console.log("✓ WhatsApp quick-reply link generated with inquiry reference code.");

console.log("=== ALL INQUIRY SPAM & DUPLICATE TESTS PASSED ===\n");
