import fs from "fs";
import path from "path";

const BANNED_PATTERNS = [
  { pattern: /ds_vault_lens_secure_master_secret_key_97/, name: "Hardcoded master secret fallback" },
  { pattern: /headers\.get\(["']x-user-id["']\)/i, name: "Spoofable x-user-id header read" },
];

let failed = false;

function scanDir(dir, filter = (file) => file.endsWith(".js")) {
  const files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules" && entry.name !== ".next" && entry.name !== ".git") {
        files.push(...scanDir(fullPath, filter));
      }
    } else if (filter(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

console.log("=== RUNNING CODEBASE HYGIENE CHECK ===");

// 1. Scan app/api and lib for banned patterns
const apiAndLibFiles = [...scanDir("app/api"), ...scanDir("lib")];

for (const file of apiAndLibFiles) {
  const content = fs.readFileSync(file, "utf8");
  for (const { pattern, name } of BANNED_PATTERNS) {
    if (pattern.test(content)) {
      console.error(`[FAIL] ${file} contains banned pattern: ${name}`);
      failed = true;
    }
  }

  // Scan app/api for console.log
  if (file.includes(path.join("app", "api")) && /console\.log\(/.test(content)) {
    console.error(`[FAIL] ${file} contains raw console.log (use lib/logging/logger.js instead)`);
    failed = true;
  }
}

// 2. Scan README.md for hardcoded PINs and secrets
if (fs.existsSync("README.md")) {
  const readme = fs.readFileSync("README.md", "utf8");
  if (/OWNER_PIN=\d+/.test(readme) || /AUTH_SECRET=[^\s]+/.test(readme)) {
    console.error("[FAIL] README.md contains hardcoded OWNER_PIN or AUTH_SECRET");
    failed = true;
  }
}

if (failed) {
  console.error("\n❌ Codebase hygiene check failed. Fix errors above.");
  process.exit(1);
} else {
  console.log(
    "✅ Codebase hygiene check passed: zero banned patterns, zero secret leaks, zero raw console.log in routes."
  );
}
