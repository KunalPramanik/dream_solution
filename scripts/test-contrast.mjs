#!/usr/bin/env node
import fs from "fs";
import path from "path";

function hexToRgb(hex) {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    return [parseInt(clean[0] + clean[0], 16), parseInt(clean[1] + clean[1], 16), parseInt(clean[2] + clean[2], 16)];
  }
  return [
    parseInt(clean.substring(0, 2), 16),
    parseInt(clean.substring(2, 4), 16),
    parseInt(clean.substring(4, 6), 16),
  ];
}

function getRelativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((val) => {
    const s = val / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function calculateContrastRatio(foregroundHex, backgroundHex) {
  const lum1 = getRelativeLuminance(foregroundHex);
  const lum2 = getRelativeLuminance(backgroundHex);
  const brighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (brighter + 0.05) / (darker + 0.05);
}

// Parse tokens from styles/tokens.css
function parseTokens() {
  const cssPath = path.resolve(process.cwd(), "styles/tokens.css");
  const content = fs.readFileSync(cssPath, "utf8");

  const lightBlock = content.match(/:root,\s*:root\[data-theme="light"\]\s*\{([\s\S]*?)\}/)?.[1] || "";
  const darkBlock = content.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)?.[1] || "";

  function extractVars(block) {
    const vars = {};
    const matches = block.matchAll(/--([a-zA-Z0-9_-]+):\s*(#[a-fA-F0-9]{3,8});/g);
    for (const match of matches) {
      vars[`--${match[1]}`] = match[2];
    }
    return vars;
  }

  return {
    light: extractVars(lightBlock),
    dark: extractVars(darkBlock),
  };
}

export function runContrastAudit() {
  console.log("=== RUNNING WCAG 2.1 AA CONTRAST AUDIT ===");
  const tokens = parseTokens();
  let failures = 0;
  let checks = 0;

  const testThemes = [
    { name: "LIGHT THEME", set: tokens.light },
    { name: "DARK THEME", set: tokens.dark },
  ];

  for (const { name, set } of testThemes) {
    console.log(`\nChecking ${name}...`);

    const textPairs = [
      { fg: "--color-text", bg: "--color-bg", min: 4.5, desc: "Body text on background" },
      { fg: "--color-text", bg: "--color-surface", min: 4.5, desc: "Body text on card surface" },
      { fg: "--color-text", bg: "--color-surface-2", min: 4.5, desc: "Body text on table header" },
      { fg: "--color-text-muted", bg: "--color-bg", min: 4.5, desc: "Secondary text on background" },
      { fg: "--color-text-muted", bg: "--color-surface", min: 4.5, desc: "Secondary text on card surface" },
      { fg: "--color-on-primary", bg: "--color-primary", min: 4.5, desc: "Button label on primary action" },
      { fg: "--color-success", bg: "--color-success-bg", min: 4.5, desc: "Success indicator on success badge" },
      { fg: "--color-warning", bg: "--color-warning-bg", min: 4.5, desc: "Warning indicator on warning badge" },
      { fg: "--color-danger", bg: "--color-danger-bg", min: 4.5, desc: "Danger indicator on danger badge" },
    ];

    const uiPairs = [
      { fg: "--color-border", bg: "--color-bg", min: 3.0, desc: "Input border on background" },
      { fg: "--color-border", bg: "--color-surface", min: 3.0, desc: "Input border on surface" },
      { fg: "--color-border-strong", bg: "--color-bg", min: 3.0, desc: "Active border on background" },
      { fg: "--color-border-strong", bg: "--color-surface", min: 3.0, desc: "Active border on surface" },
    ];

    for (const { fg, bg, min, desc } of [...textPairs, ...uiPairs]) {
      checks++;
      const fgColor = set[fg];
      const bgColor = set[bg];

      if (!fgColor || !bgColor) {
        console.error(`  ❌ Missing token definition: ${fg} (${fgColor}) or ${bg} (${bgColor})`);
        failures++;
        continue;
      }

      const ratio = calculateContrastRatio(fgColor, bgColor);
      const passed = ratio >= min;

      if (passed) {
        console.log(
          `  ✓ [PASS] ${desc.padEnd(36)} ${fgColor} on ${bgColor}: ${ratio.toFixed(2)}:1 (Target: >= ${min}:1)`
        );
      } else {
        console.error(
          `  ❌ [FAIL] ${desc.padEnd(36)} ${fgColor} on ${bgColor}: ${ratio.toFixed(2)}:1 (Required: >= ${min}:1)`
        );
        failures++;
      }
    }
  }

  console.log(`\nSummary: ${checks - failures}/${checks} contrast checks passed.`);
  if (failures > 0) {
    console.error(`❌ WCAG 2.1 AA Contrast Audit failed with ${failures} violations.`);
    return false;
  }
  console.log("✅ All WCAG 2.1 AA contrast requirements satisfied in both Light and Dark themes!");
  return true;
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const ok = runContrastAudit();
  if (!ok) process.exit(1);
}
