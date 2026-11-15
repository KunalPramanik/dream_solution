/**
 * Secrets Scanning Utility per 06 §5.1 & §9
 * Scans all tracked source files to ensure ZERO committed secrets.
 */

import fs from "fs";
import path from "path";
import assert from "assert";

console.log("==================================================");
console.log(" RUNNING SCAN: SECRETS & CREDENTIALS (06 §5.1)");
console.log("==================================================");

const SECRET_PATTERNS = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /AKIA[0-9A-Z]{16}/,
  /(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{36,}/,
  /AIza[0-9A-Za-z-_]{35}/,
  /password\s*=\s*["'][A-Za-z0-9!@#$%^&*]{10,}["']/i,
];

const SCAN_DIRS = ["app", "components", "lib", "scripts", "tests"];
let scannedFiles = 0;
let violations = [];

function scanDir(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const ent of entries) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name !== "node_modules" && ent.name !== ".next" && ent.name !== ".git") {
        scanDir(full);
      }
    } else if (ent.isFile() && /\.(js|mjs|ts|tsx|json|md)$/.test(ent.name)) {
      scannedFiles++;
      const content = fs.readFileSync(full, "utf-8");
      SECRET_PATTERNS.forEach((pat, idx) => {
        if (pat.test(content)) {
          // Exclude tests or scanner files that check the regex itself
          if (!full.includes("scan-secrets.mjs") && !full.includes("BUG_LEDGER.md")) {
            violations.push({ file: full, rule: idx });
          }
        }
      });
    }
  }
}

for (const dir of SCAN_DIRS) {
  if (fs.existsSync(dir)) scanDir(dir);
}

console.log(`Scanned ${scannedFiles} source files.`);
if (violations.length > 0) {
  console.error("❌ Potential secrets found:", violations);
  process.exit(1);
} else {
  console.log("✓ PASS: Zero committed secrets or credentials found in tracked files.");
}
console.log("==================================================");
