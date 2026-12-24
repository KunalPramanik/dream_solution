#!/usr/bin/env node
import fs from "fs";
import path from "path";

const PORTAL_FORBIDDEN_PATTERNS = [
  { pattern: /href=["']\/?portal["']/i, name: "Public link to /portal" },
  { pattern: /href=["']\/?p-[a-z0-9]+["']/i, name: "Public link to secret portal path" },
  { pattern: /navigator\.serviceWorker\.register/i, name: "Public service worker registration" },
  { pattern: /rel=["']manifest["']/i, name: "Public manifest link" },
  { pattern: /manifest:\s*["']\/manifest\.json["']/i, name: "Public manifest metadata" },
  { pattern: /play\.google\.com\/store\/apps/i, name: "Public Google Play link" },
  { pattern: /apps\.apple\.com\/app/i, name: "Public Apple App Store link" },
  { pattern: /beforeinstallprompt/i, name: "Public beforeinstallprompt listener" },
];

function scanDirectory(
  dir,
  filter = (file) => file.endsWith(".js") || file.endsWith(".jsx") || file.endsWith(".html")
) {
  const files = [];
  if (!fs.existsSync(dir)) return files;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (
        entry.name !== "node_modules" &&
        entry.name !== ".next" &&
        entry.name !== ".git" &&
        entry.name !== "portal" &&
        entry.name !== "vault-lens"
      ) {
        files.push(...scanDirectory(fullPath, filter));
      }
    } else if (filter(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

export function runPublicCleanlinessAudit() {
  console.log("=== RUNNING PUBLIC-SITE CLEANLINESS AUDIT ===");
  let failures = 0;
  let filesChecked = 0;

  // Scan public app pages and components (excluding portal code)
  const targetFiles = [
    ...scanDirectory("app", (f) => f.endsWith(".js") || f.endsWith(".jsx")),
    ...scanDirectory("components", (f) => f.endsWith(".js") || f.endsWith(".jsx")),
  ];

  for (const file of targetFiles) {
    // Skip portal-internal components and route files
    if (file.includes(path.join("app", "portal")) || file.includes("vault-lens")) {
      continue;
    }

    filesChecked++;
    const content = fs.readFileSync(file, "utf8");

    for (const { pattern, name } of PORTAL_FORBIDDEN_PATTERNS) {
      if (pattern.test(content)) {
        console.error(`  ❌ [LEAK DETECTED] ${file} contains: ${name}`);
        failures++;
      }
    }
  }

  // Also verify robots.js does not leak portal path
  const robotsPath = path.resolve(process.cwd(), "app/robots.js");
  if (fs.existsSync(robotsPath)) {
    const robotsContent = fs.readFileSync(robotsPath, "utf8");
    if (robotsContent.includes("portal") || robotsContent.includes("p-")) {
      console.error("  ❌ [LEAK DETECTED] app/robots.js mentions portal path (reveals secret slug to crawlers)");
      failures++;
    }
  }

  // Verify sitemap.js does not leak portal path
  const sitemapPath = path.resolve(process.cwd(), "app/sitemap.js");
  if (fs.existsSync(sitemapPath)) {
    const sitemapContent = fs.readFileSync(sitemapPath, "utf8");
    if (sitemapContent.includes("portal") || sitemapContent.includes("p-")) {
      console.error("  ❌ [LEAK DETECTED] app/sitemap.js mentions portal path");
      failures++;
    }
  }

  console.log(`Audited ${filesChecked} public files.`);
  if (failures > 0) {
    console.error(`❌ Public Cleanliness Audit failed with ${failures} privacy/portal leaks.`);
    return false;
  }

  console.log("✅ Public Cleanliness Audit passed: zero portal links, zero install prompts, zero store badges.");
  return true;
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const ok = runPublicCleanlinessAudit();
  if (!ok) process.exit(1);
}
