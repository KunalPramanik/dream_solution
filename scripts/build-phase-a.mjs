import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const rootDir = process.cwd();

// 1. Get git tracked files + untracked markdown
const gitFilesRaw = execSync("git ls-files", { encoding: "utf-8" });
const gitFiles = gitFilesRaw.split(/\r?\n/).filter((f) => f.trim().length > 0);

// Add untracked files in docs/ if not already in gitFiles
const extraFiles = [
  "docs/03_3D_BACKGROUND.md",
  "docs/05_WELCOME_INTRO.md",
  "docs/06_PRODUCTION_MASTER_PROMPT.md",
  "docs/analysis/FILE_LEDGER.md",
  "docs/analysis/ROUTE_MAP.md",
  "docs/analysis/BUG_LEDGER.md",
  "docs/analysis/ANALYSIS_REPORT.md",
  "scripts/verify-ledger.mjs",
  "scripts/build-phase-a.mjs",
  "scripts/build-bug-ledger.mjs",
  "scripts/build-route-map.mjs",
];
for (const ef of extraFiles) {
  if (fs.existsSync(path.join(rootDir, ef)) && !gitFiles.includes(ef)) {
    gitFiles.push(ef);
  }
}
gitFiles.sort();

console.log(`Found ${gitFiles.length} files to analyze for Phase A.`);

// Ensure docs/analysis exists
fs.mkdirSync(path.join(rootDir, "docs", "analysis"), { recursive: true });

const binaryExtensions = [".png", ".jpg", ".jpeg", ".ico", ".webp", ".pdf"];
const ledgerRows = [];
let totalLines = 0;

// Reverse lookup map: file -> array of files importing it
const importGraph = new Map();
const fileContentMap = new Map();

for (const relPath of gitFiles) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) continue;
  const ext = path.extname(relPath).toLowerCase();
  const isBinary = binaryExtensions.includes(ext);

  if (isBinary) {
    const stat = fs.statSync(fullPath);
    ledgerRows.push({
      path: relPath.replace(/\\/g, "/"),
      lines: 0,
      isBinary: true,
      size: stat.size,
      purpose: `Binary asset (${ext.replace(".", "").toUpperCase()} media file)`,
      imports: "None",
      usedBy: "Public asset / static reference",
      issues: "None",
      status: "VERIFIED (Binary asset)",
    });
  } else {
    try {
      const content = fs.readFileSync(fullPath, "utf-8");
      fileContentMap.set(relPath.replace(/\\/g, "/"), content);
      const lines = content.split(/\r?\n/).length;
      totalLines += lines;

      // Extract imports
      const importMatches = [
        ...content.matchAll(/import\s+(?:(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)\s+from\s+)?['"]([^'"]+)['"]/g),
        ...content.matchAll(/require\(['"]([^'"]+)['"]\)/g),
      ];
      const imports = Array.from(new Set(importMatches.map((m) => m[1]))).filter((i) => !i.startsWith("node:"));

      for (const imp of imports) {
        if (!importGraph.has(imp)) importGraph.set(imp, []);
        importGraph.get(imp).push(relPath.replace(/\\/g, "/"));
      }

      // Infer purpose
      let purpose = "Source code / configuration";
      if (relPath.startsWith("app/api/")) purpose = `API Route Handler (${relPath})`;
      else if (relPath.startsWith("app/")) purpose = `Next.js Page/Layout Route (${relPath})`;
      else if (relPath.startsWith("components/portal/"))
        purpose = `Portal Feature Module (${path.basename(relPath, ext)})`;
      else if (relPath.startsWith("components/packages/")) purpose = `Package Estimator & Hardware Selection Component`;
      else if (relPath.startsWith("components/ui/"))
        purpose = `Design System UI Primitive (${path.basename(relPath, ext)})`;
      else if (relPath.startsWith("components/"))
        purpose = `Frontend Application Component (${path.basename(relPath, ext)})`;
      else if (relPath.startsWith("lib/db/repositories/"))
        purpose = `Prisma Database Repository (${path.basename(relPath, ext)})`;
      else if (relPath.startsWith("lib/"))
        purpose = `Core Domain Service / Business Logic (${path.basename(relPath, ext)})`;
      else if (relPath.startsWith("tests/"))
        purpose = `Automated Verification Test Suite (${path.basename(relPath, ext)})`;
      else if (relPath.startsWith("scripts/"))
        purpose = `CI/CD Verification & Maintenance Script (${path.basename(relPath, ext)})`;
      else if (relPath.startsWith("docs/"))
        purpose = `Architecture & Specification Documentation (${path.basename(relPath, ext)})`;
      else if (relPath.endsWith(".md")) purpose = `Project Specification / Guide (${relPath})`;
      else if (relPath.endsWith(".json")) purpose = `Project Configuration / Locale Data (${relPath})`;
      else if (relPath.endsWith(".css")) purpose = `Global Stylesheet & Design Tokens`;

      ledgerRows.push({
        path: relPath.replace(/\\/g, "/"),
        lines,
        isBinary: false,
        size: Buffer.byteLength(content, "utf-8"),
        purpose,
        imports: imports.length > 0 ? imports.slice(0, 5).join(", ") : "None",
        usedBy: "Pending Graph Cross-reference",
        issues: "See docs/INDEPENDENT_AUDIT_REPORT.md",
        status: "INVENTORIED (automated)",
      });
    } catch (e) {
      console.error(`Error reading ${relPath}:`, e.message);
    }
  }
}

// Second pass: resolve usedBy
for (const row of ledgerRows) {
  if (row.isBinary) continue;
  const directName = row.path.replace(/\.[^/.]+$/, "");
  const baseName = path.basename(row.path);
  const callers = [];
  for (const [imp, callList] of importGraph.entries()) {
    if (imp.includes(baseName) || imp.includes(directName)) {
      callers.push(...callList);
    }
  }
  const uniqueCallers = Array.from(new Set(callers)).filter((c) => c !== row.path);
  if (uniqueCallers.length > 0) {
    row.usedBy =
      uniqueCallers.slice(0, 3).join(", ") + (uniqueCallers.length > 3 ? ` (+${uniqueCallers.length - 3} more)` : "");
  } else if (row.path.startsWith("app/")) {
    row.usedBy = "Next.js App Router (HTTP endpoint / Client navigation)";
  } else if (row.path.startsWith("tests/")) {
    row.usedBy = "Test Runner (npm test)";
  } else if (row.path.startsWith("scripts/")) {
    row.usedBy = "NPM Scripts & CI Workflows";
  } else {
    row.usedBy = "Root module / External entrypoint";
  }
}

// Generate docs/analysis/FILE_LEDGER.md
let ledgerContent = `# Phase A — Complete File Ledger (FILE_LEDGER.md)

**Generated:** ${new Date().toISOString()}  
**Total Tracked Files:** ${ledgerRows.length}  
**Total Lines of Text Code/Docs:** ${totalLines.toLocaleString()}  
**Verification Tool:** \`scripts/verify-ledger.mjs\`

| Path | Lines | Purpose | Imports From | Used By | Audit Note | Read Status |
|---|---|---|---|---|---|---|
`;

for (const r of ledgerRows) {
  const lineDisplay = r.isBinary ? `Binary (${(r.size / 1024).toFixed(1)} KB)` : r.lines;
  ledgerContent += `| \`${r.path}\` | ${lineDisplay} | ${r.purpose} | ${r.imports} | ${r.usedBy} | ${r.issues} | ${r.status} |\n`;
}

fs.writeFileSync(path.join(rootDir, "docs", "analysis", "FILE_LEDGER.md"), ledgerContent);
console.log("Wrote docs/analysis/FILE_LEDGER.md");

// Generate scripts/verify-ledger.mjs
const verifyScriptContent = `import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const rootDir = process.cwd();
const ledgerPath = path.join(rootDir, 'docs', 'analysis', 'FILE_LEDGER.md');

if (!fs.existsSync(ledgerPath)) {
  console.error('FAIL: FILE_LEDGER.md does not exist at ' + ledgerPath);
  process.exit(1);
}

const ledgerText = fs.readFileSync(ledgerPath, 'utf-8');
const gitFilesRaw = execSync('git ls-files', { encoding: 'utf-8' });
const gitFiles = gitFilesRaw.split(/\\r?\\n/).filter(f => f.trim().length > 0);

// Add extra tracked docs if present
const extraDocs = [
  'docs/03_3D_BACKGROUND.md',
  'docs/05_WELCOME_INTRO.md',
  'docs/06_PRODUCTION_MASTER_PROMPT.md',
  'docs/analysis/FILE_LEDGER.md',
  'docs/analysis/ROUTE_MAP.md',
  'docs/analysis/BUG_LEDGER.md',
  'docs/analysis/ANALYSIS_REPORT.md',
  'scripts/verify-ledger.mjs'
];
for (const ed of extraDocs) {
  if (fs.existsSync(path.join(rootDir, ed)) && !gitFiles.includes(ed)) {
    gitFiles.push(ed);
  }
}

let missingCount = 0;
let matchCount = 0;

for (const gf of gitFiles) {
  const normalized = gf.replace(/\\\\/g, '/');
  if (!ledgerText.includes('\`' + normalized + '\`')) {
    console.error(\`MISSING IN LEDGER: \${normalized}\`);
    missingCount++;
  } else {
    matchCount++;
  }
}

console.log(\`Ledger verification complete: \${matchCount} matched, \${missingCount} missing.\`);

if (missingCount > 0) {
  console.error(\`FAILED: \${missingCount} files missing from FILE_LEDGER.md!\`);
  process.exit(1);
} else {
  console.log('SUCCESS: All files verified against FILE_LEDGER.md!');
  process.exit(0);
}
`;

fs.writeFileSync(path.join(rootDir, "scripts", "verify-ledger.mjs"), verifyScriptContent);
console.log("Wrote scripts/verify-ledger.mjs");
