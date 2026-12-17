import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj || {})) {
    const next = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, next));
    } else {
      keys.push(next);
    }
  }
  return keys;
}

const root = process.cwd();
const enJson = JSON.parse(fs.readFileSync(path.join(root, "locales", "en.json"), "utf8"));
const enKeys = flattenKeys(enJson);

let failures = 0;
for (const lang of ["bn", "hi"]) {
  const filePath = path.join(root, "locales", `${lang}.json`);
  assert.ok(fs.existsSync(filePath), `Missing locale file: locales/${lang}.json`);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const keys = new Set(flattenKeys(data));
  const missing = enKeys.filter((k) => !keys.has(k));
  if (missing.length > 0) {
    console.error(`FAIL locales/${lang}.json missing keys:`, missing);
    failures += missing.length;
  } else {
    console.log(`PASS locales/${lang}.json has all ${enKeys.length} keys.`);
  }
}

if (failures > 0) {
  process.exit(1);
}
console.log(`i18n check passed: ${enKeys.length} keys verified across en, bn, hi.`);
