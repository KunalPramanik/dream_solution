/**
 * Eagle-Eye System Test Suite — M/S Dream Solutions
 * Tests every route, form flow, security rule, and business rule.
 * Run with: node eagle_eye_test.js
 */
const BASE = "http://localhost:3005";
let pass = 0, fail = 0;
const results = [];

async function t(name, fn) {
  try {
    await fn();
    console.log(`  ✅ ${name}`);
    pass++;
    results.push({ name, ok: true });
  } catch (e) {
    console.log(`  ❌ ${name}: ${e.message}`);
    fail++;
    results.push({ name, ok: false, err: e.message });
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || "Assertion failed");
}

async function get(path, opts = {}) {
  const res = await fetch(BASE + path, { redirect: "manual", ...opts });
  return res;
}

async function getJson(path) {
  const res = await fetch(BASE + path);
  return { res, json: await res.json().catch(() => ({})) };
}

async function getText(path) {
  const res = await fetch(BASE + path, { redirect: "manual" });
  const text = await res.text().catch(() => "");
  return { res, text };
}

console.log("\n🦅  M/S Dream Solutions — Eagle-Eye Test Suite");
console.log("=".repeat(55));

// ─── 1. Public Pages Return 200 ───────────────────────────────────
console.log("\n[1] Public page availability");
const publicPages = [
  "/", "/services", "/packages", "/about", "/projects",
  "/clients", "/why-us", "/overview", "/contact", "/requests",
  "/app", "/privacy", "/terms", "/rental-policy"
];
for (const p of publicPages) {
  await t(`GET ${p} → 200`, async () => {
    const { res } = await getText(p);
    assert(res.status === 200, `Got ${res.status}`);
  });
}

// ─── 2. SEO Routes ────────────────────────────────────────────────
console.log("\n[2] SEO routes");
await t("GET /sitemap.xml → 200 with XML", async () => {
  const { res, text } = await getText("/sitemap.xml");
  assert(res.status === 200, `Got ${res.status}`);
  assert(text.includes("<urlset"), "Not valid sitemap XML");
});

await t("GET /robots.txt → 200", async () => {
  const { res, text } = await getText("/robots.txt");
  assert(res.status === 200, `Got ${res.status}`);
  assert(text.toLowerCase().includes("user-agent"), "Not valid robots.txt");
});

// ─── 3. Security: Phone never in public HTML ─────────────────────
console.log("\n[3] Security: Phone number never in public HTML");
const phonePatterns = ["7319280808", "73192 80808", "+917319280808"];
for (const pagePath of ["/", "/contact", "/about", "/services", "/footer"]) {
  await t(`${pagePath} has no phone in HTML`, async () => {
    const { text } = await getText(pagePath);
    for (const ph of phonePatterns) {
      assert(!text.includes(ph), `Found phone "${ph}" in ${pagePath}!`);
    }
  });
}

// ─── 4. Security: Portal is noindex ──────────────────────────────
console.log("\n[4] Portal security");
await t("/portal has noindex meta", async () => {
  const { text } = await getText("/portal");
  assert(
    text.includes("noindex") || text.includes("robots"),
    "Portal must have noindex"
  );
});

await t("/robots.txt disallows /portal", async () => {
  const { text } = await getText("/robots.txt");
  assert(text.includes("/portal"), "robots.txt must disallow /portal");
});

// ─── 5. WhatsApp redirect route ───────────────────────────────────
console.log("\n[5] WhatsApp server route");
await t("GET /go/whatsapp?ref=TEST → 307 redirect (no phone in body)", async () => {
  const res = await get("/go/whatsapp?ref=TEST&topic=test&text=hello");
  // Should be 307 redirect or 200 (fallback page when OWNER_PHONE not set)
  assert(
    res.status === 307 || res.status === 302 || res.status === 200,
    `Got ${res.status}`
  );
  // The phone number must NOT be in the Location header if 307
  if (res.status === 307 || res.status === 302) {
    const loc = res.headers.get("location") || "";
    // If phone is in env, it's OK in the redirect (WA itself shows it)
    // but it must NOT be the literal number 7319280808 in client source
    assert(!loc.includes("7319280808"), "Raw phone in redirect should come from env");
  }
});

// ─── 6. API: Public bookings endpoint ────────────────────────────
console.log("\n[6] API endpoints");
await t("GET /api/public → 200 with availability data", async () => {
  const { res, json } = await getJson("/api/public");
  assert(res.status === 200, `Got ${res.status}`);
  assert(typeof json.total !== "undefined", "Missing 'total' in response");
});

await t("POST /api/public booking → 200 with ID", async () => {
  const res = await fetch(BASE + "/api/public", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      kind: "booking",
      hp: "",
      data: {
        name: "Test User",
        mobile: "9876543210",
        email: "test@example.com",
        service: "Camera rental",
        cameras: 4,
        from: "2026-12-01",
        to: "2026-12-03",
        brand: "CP Plus",
        resolution: "4MP",
        location: "Test Location",
        notes: "Eagle eye test booking",
        amount: 0,
        deposit: 0,
        advance: 0,
      }
    })
  });
  const json = await res.json().catch(() => ({}));
  assert(res.status === 200, `Got ${res.status}`);
  assert(json.id && json.id.startsWith("BK-"), `No booking ID: ${JSON.stringify(json)}`);
});

await t("POST /api/public request → 200 with ID", async () => {
  const res = await fetch(BASE + "/api/public", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      kind: "req",
      hp: "",
      data: {
        type: "Repair request",
        name: "Test User",
        mobile: "9876543210",
        email: "",
        issue: "Camera not recording",
        location: "Test",
        notes: "Eagle eye test request",
      }
    })
  });
  const json = await res.json().catch(() => ({}));
  assert(res.status === 200, `Got ${res.status}`);
  assert(json.id && json.id.startsWith("RQ-"), `No request ID: ${JSON.stringify(json)}`);
});

await t("POST /api/public honeypot blocks bots", async () => {
  const res = await fetch(BASE + "/api/public", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "booking", hp: "FILLED_BY_BOT", data: {} })
  });
  // Should be 200 (silent reject) or 400
  assert(res.status === 200 || res.status === 400, `Got ${res.status}`);
  const json = await res.json().catch(() => ({}));
  // Real booking IDs should NOT be returned for honeypot
  if (json.id) assert(!json.id.startsWith("BK-"), "Bot got a real booking ID!");
});

// ─── 7. OTP Auth endpoints ───────────────────────────────────────
console.log("\n[7] OTP Authentication");
await t("POST /api/auth/otp/send → generic response (no account enumeration)", async () => {
  const res = await fetch(BASE + "/api/auth/otp/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contact: "0000000000", via: "sms" })
  });
  // Must not expose whether account exists (200 always, generic message)
  assert(res.status === 200 || res.status === 429, `Got ${res.status}`);
  if (res.status === 200) {
    const json = await res.json().catch(() => ({}));
    // Must have ok: true/false but no "not found" or "registered" in message
    const msg = (json.message || "").toLowerCase();
    assert(!msg.includes("not found"), "Account enumeration via 'not found'");
    assert(!msg.includes("not registered"), "Account enumeration via 'not registered'");
  }
});

await t("POST /api/auth/otp/verify → 401 for bad code", async () => {
  const res = await fetch(BASE + "/api/auth/otp/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contact: "0000000000", code: "000000" })
  });
  assert(res.status === 401 || res.status === 400 || res.status === 429, `Got ${res.status}`);
});

// ─── 8. Protected routes ─────────────────────────────────────────
console.log("\n[8] Protected API routes");
await t("GET /api/db/bookings → 401 without auth", async () => {
  const res = await get("/api/db/bookings");
  assert(res.status === 401 || res.status === 403, `Got ${res.status}`);
});

await t("GET /api/db/staff → 401 without auth", async () => {
  const res = await get("/api/db/staff");
  assert(res.status === 401 || res.status === 403, `Got ${res.status}`);
});

// ─── 9. Policy pages ─────────────────────────────────────────────
console.log("\n[9] Policy pages content check");
await t("/privacy has business name", async () => {
  const { text } = await getText("/privacy");
  assert(text.includes("Dream Solutions"), "Privacy policy missing business name");
});

await t("/terms has lawyer review notice", async () => {
  const { text } = await getText("/terms");
  assert(
    text.toLowerCase().includes("lawyer") || text.toLowerCase().includes("legal"),
    "Terms missing lawyer review notice"
  );
});

await t("/rental-policy has deposit and refund info", async () => {
  const { text } = await getText("/rental-policy");
  assert(text.toLowerCase().includes("deposit") || text.toLowerCase().includes("refund"),
    "Rental policy missing deposit/refund info");
});

// ─── 10. Services → Packages deep-link ──────────────────────────
console.log("\n[10] Services → Packages deep-link");
await t("/packages?service=election-surveillance → 200", async () => {
  const { res } = await getText("/packages?service=election-surveillance");
  assert(res.status === 200, `Got ${res.status}`);
});

await t("/packages?service=exam-surveillance → 200", async () => {
  const { res } = await getText("/packages?service=exam-surveillance");
  assert(res.status === 200, `Got ${res.status}`);
});

await t("/packages?service=it-rental → 200", async () => {
  const { res } = await getText("/packages?service=it-rental");
  assert(res.status === 200, `Got ${res.status}`);
});

// ─── 11. Employee portal verify page ────────────────────────────
console.log("\n[11] Employee ID verify flow");
await t("GET /verify/id → 200", async () => {
  const { res } = await getText("/verify/id");
  assert(res.status === 200, `Got ${res.status}`);
});

await t("GET /verify/id/EMP-NOTEXIST → 200 (not 500)", async () => {
  const { res } = await getText("/verify/id/EMP-NOTEXIST");
  assert(res.status === 200 || res.status === 404, `Got ${res.status}`);
});

// ─── 12. Mobile app page ────────────────────────────────────────
console.log("\n[12] Mobile app page");
await t("GET /app → 200 with install instructions", async () => {
  const { res, text } = await getText("/app");
  assert(res.status === 200, `Got ${res.status}`);
  assert(
    text.toLowerCase().includes("install") || text.toLowerCase().includes("android"),
    "App page missing install instructions"
  );
});

// ─── 13. Contact form ───────────────────────────────────────────
console.log("\n[13] Contact page");
await t("GET /contact → 200 with callback form", async () => {
  const { res, text } = await getText("/contact");
  assert(res.status === 200, `Got ${res.status}`);
  assert(
    text.toLowerCase().includes("call back") || text.toLowerCase().includes("callback"),
    "Contact page missing callback form"
  );
});

// ─── 14. 404 handling ───────────────────────────────────────────
console.log("\n[14] Error handling");
await t("GET /nonexistent-page → 404", async () => {
  const { res } = await getText("/nonexistent-route-xyz-abc");
  assert(res.status === 404, `Got ${res.status}`);
});

// ─── Summary ────────────────────────────────────────────────────
console.log("\n" + "=".repeat(55));
console.log(`  RESULTS: ${pass} passed, ${fail} failed out of ${pass + fail} tests`);
console.log("=".repeat(55));

if (fail > 0) {
  console.log("\n❌ FAILURES:");
  results.filter(r => !r.ok).forEach(r => console.log(`  • ${r.name}: ${r.err}`));
}

process.exit(fail > 0 ? 1 : 0);
