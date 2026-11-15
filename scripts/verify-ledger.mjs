import fs from 'fs';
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
const gitFiles = gitFilesRaw.split(/\r?\n/).filter(f => f.trim().length > 0);

// Add extra tracked docs if present
const extraDocs = [
  'docs/00_MASTER_PROMPT.md',
  'docs/01_SPRINT_PLAN.md',
  'docs/02_DESIGN_SYSTEM.md',
  'docs/03_3D_BACKGROUND.md',
  'docs/04_BRAND_TYPOGRAPHY_STYLE.md',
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
  const normalized = gf.replace(/\\/g, '/');
  if (!ledgerText.includes('`' + normalized + '`')) {
    console.error(`MISSING IN LEDGER: ${normalized}`);
    missingCount++;
  } else {
    matchCount++;
  }
}

console.log(`Ledger verification complete: ${matchCount} matched, ${missingCount} missing.`);

if (missingCount > 0) {
  console.error(`FAILED: ${missingCount} files missing from FILE_LEDGER.md!`);
  process.exit(1);
} else {
  console.log('SUCCESS: All files verified against FILE_LEDGER.md!');
  process.exit(0);
}
