/**
 * Crystal Optics visual verification harness (Playwright + system Chrome).
 *
 * Usage:
 *   BASE_URL=http://localhost:3005 node scripts/visual-audit.mjs
 *
 * Optional env:
 *   OUT_DIR=...            Where reports/screenshots are written
 *   AUDIT_MODE=full        Run the complete route x viewport x theme matrix
 *   SHOTS=all|key|none     Screenshot policy (default: key)
 *   PORTAL_PATH=/p-8f3k2x9q
 */
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { mockPortalApi } from "./portal-fixtures.mjs";

const BASE = process.env.BASE_URL || "http://localhost:3005";
const OUT = process.env.OUT_DIR || "C:/Users/User/AppData/Local/Temp/opencode/crystal-optics-audit";
const MODE = process.env.AUDIT_MODE || "standard";
const SHOTS = process.env.SHOTS || "key";
const PORTAL_PATH = process.env.PORTAL_PATH || "/p-8f3k2x9q";
const SCREENSHOT_DIR = path.join(OUT, "screenshots");
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const ROUTES = [
  "/",
  "/about",
  "/booking",
  "/business-security",
  "/cameras",
  "/cameras/cp-plus-4mp-ptz-dome",
  "/clients",
  "/contact",
  "/election-cctv",
  "/faq",
  "/fire-safety-policy",
  "/home-security",
  "/it-rental",
  "/live-feeds",
  "/overview",
  "/packages",
  "/privacy",
  "/projects",
  "/rental-policy",
  "/requests",
  "/service-areas",
  "/service-policy",
  "/services",
  "/terms",
  "/verify/id",
  "/verify/id/DS-EMP-001",
  "/verify/id/INVALID-000",
  "/why-us",
];

const VIEWPORTS = [
  { name: "320x568", width: 320, height: 568 },
  { name: "375x667", width: 375, height: 667 },
  { name: "430x932", width: 430, height: 932 },
  { name: "600x800", width: 600, height: 800 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "1024x1366", width: 1024, height: 1366 },
  { name: "1280x800", width: 1280, height: 800 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1920x1080", width: 1920, height: 1080 },
];

const KEY_ROUTES = [
  "/",
  "/services",
  "/packages",
  "/booking",
  "/cameras",
  "/cameras/cp-plus-4mp-ptz-dome",
  "/contact",
  "/live-feeds",
  "/verify/id",
];

const THEMES = ["light", "dark", "system"];

const screenshotPlan = {
  none: new Set(),
  key: new Set([
    "home_light_1440x900",
    "home_dark_1440x900",
    "home_light_375x667",
    "home_dark_375x667",
    "services_dark_1440x900",
    "packages_light_1440x900",
    "booking_dark_1440x900",
    "cameras_dark_1440x900",
    "cameras_cp-plus-4mp-ptz-dome_light_1440x900",
    "contact_light_1440x900",
    "contact_dark_375x667",
    "live-feeds_dark_1440x900",
    "verify_id_dark_1440x900",
    "verify_id-DS-EMP-001_light_1440x900",
    "verify_id-DS-EMP-001_dark_1440x900",
    "verify_id-INVALID-000_light_1440x900",
    "portal-login_light_1440x900",
    "portal-login_dark_1440x900",
    "portal-login_light_375x667",
    "portal-login_dark_375x667",
    "portal-module-hub_dark_1440x900",
    "portal-module-hub_light_1440x900",
    "portal-module-hub_dark_375x667",
    "portal-module-hub_light_375x667",
  ]),
  all: null,
};

function slugFor(route) {
  return route === "/"
    ? "home"
    : route
        .replace(/^\/+/, "")
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-|-$/g, "");
}

function shouldShoot(key) {
  if (SHOTS === "none") return false;
  if (SHOTS === "all") return true;
  return screenshotPlan.key.has(key);
}

async function newContext(browser, viewport, theme, colorScheme = "light") {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    colorScheme: colorScheme === "dark" ? "dark" : "light",
    reducedMotion: "reduce",
  });
  await context.addInitScript(
    ({ themeMode, introSeen }) => {
      try {
        if (themeMode === "system") {
          localStorage.removeItem("theme");
          localStorage.removeItem("ds_theme");
        } else {
          localStorage.setItem("theme", themeMode);
          localStorage.setItem("ds_theme", themeMode);
        }
        if (introSeen) localStorage.setItem("ds_intro_seen_v1", "1");
      } catch {}
    },
    { themeMode: theme, introSeen: true }
  );
  return context;
}

async function collectMetrics(page) {
  return page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
    };
    const accessibleName = (el) => {
      const aria = el.getAttribute("aria-label");
      if (aria && aria.trim()) return aria.trim();
      const labelledBy = el.getAttribute("aria-labelledby");
      if (labelledBy) {
        const txt = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent || "")
          .join(" ")
          .trim();
        if (txt) return txt;
      }
      const title = el.getAttribute("title");
      if (title && title.trim()) return title.trim();
      const text = (el.innerText || el.textContent || "").trim();
      if (text) return text;
      const imgAlt = el.querySelector("img[alt]")?.getAttribute("alt");
      if (imgAlt && imgAlt.trim()) return imgAlt.trim();
      return "";
    };
    const imgs = Array.from(document.images);
    const overflowEls = Array.from(document.querySelectorAll("body *"))
      .filter((el) => {
        if (!visible(el)) return false;
        const r = el.getBoundingClientRect();
        return r.right > window.innerWidth + 2 || r.left < -2;
      })
      .slice(0, 8)
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        cls: typeof el.className === "string" ? el.className.slice(0, 80) : "",
        right: Math.round(el.getBoundingClientRect().right),
        left: Math.round(el.getBoundingClientRect().left),
      }));

    const visibleButtons = Array.from(document.querySelectorAll("button")).filter(visible);
    const visibleLinks = Array.from(document.querySelectorAll("a[href]")).filter(visible);
    const ids = Array.from(document.querySelectorAll("[id]")).map((el) => el.id);
    const duplicateIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))].slice(0, 5);
    const rootStyle = getComputedStyle(document.documentElement);

    return {
      title: document.title,
      theme: document.documentElement.dataset.theme || "",
      themeMode: document.documentElement.dataset.themeMode || "",
      colorScheme: rootStyle.colorScheme,
      h1: Array.from(document.querySelectorAll("h1"))
        .filter(visible)
        .map((el) => el.textContent.trim().replace(/\s+/g, " ").slice(0, 120)),
      h2Count: Array.from(document.querySelectorAll("h2")).filter(visible).length,
      overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      overflowEls,
      images: imgs.length,
      brokenImages: imgs
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"))
        .slice(0, 10),
      buttons: visibleButtons.length,
      links: visibleLinks.length,
      unnamedButtons: visibleButtons
        .filter((el) => !accessibleName(el))
        .map((el) => (typeof el.className === "string" ? el.className.slice(0, 60) : "button"))
        .slice(0, 8),
      unnamedLinks: visibleLinks
        .filter((el) => !accessibleName(el))
        .map((el) => (typeof el.className === "string" ? el.className.slice(0, 60) : "link"))
        .slice(0, 8),
      imagesMissingAlt: imgs
        .filter((img) => !img.hasAttribute("alt"))
        .map((img) => img.getAttribute("src"))
        .slice(0, 8),
      duplicateIds,
      skipLink: Boolean(document.querySelector(".skip-to-content, a[href='#main-content']")),
      main: Boolean(document.querySelector("main#main-content, main")),
      header: Boolean(document.querySelector(".site-nav, .ds-portal-topbar")),
      footer: Boolean(document.querySelector(".site-footer")),
      bodyChars: document.body.innerText.trim().length,
      activeNav: Array.from(document.querySelectorAll(".ds-nav-link.is-active, .ds-more-item.is-active"))
        .map((el) => el.textContent.trim())
        .slice(0, 3),
    };
  });
}

function attachErrorCollectors(page) {
  const errors = [];
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      if (!/Failed to load resource.*404/.test(text)) errors.push(`console: ${text}`);
    }
  });
  return errors;
}

async function auditPublic(browser) {
  const results = [];
  const desktop = VIEWPORTS.find((v) => v.name === "1440x900");
  const auditThemes = MODE === "full" ? THEMES : ["light", "dark"];
  for (const theme of auditThemes) {
    const context = await newContext(browser, desktop, theme, theme === "system" ? "dark" : theme);
    const page = await context.newPage();
    const errors = attachErrorCollectors(page);
    for (const route of ROUTES) {
      errors.length = 0;
      let status = 0;
      try {
        const response = await page.goto(BASE + route, { waitUntil: "load", timeout: 45000 });
        status = response?.status() || 0;
      } catch (error) {
        errors.push(`goto: ${error.message}`);
      }
      await page.waitForTimeout(350);
      const metrics = await collectMetrics(page);
      const key = `${slugFor(route)}_${theme}_${desktop.name}`;
      if (shouldShoot(key)) {
        await page.waitForTimeout(700);
        await page.evaluate(
          () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        );
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${key}.png`), fullPage: false });
      }
      const expectedStatus = 200;
      results.push({
        kind: "public-desktop",
        route,
        theme,
        status,
        expectedStatus,
        ...metrics,
        consoleErrors: errors.slice(0, 5),
      });
    }
    await context.close();
  }
  return results;
}

async function auditResponsive(browser) {
  const results = [];
  const routes = MODE === "full" ? ROUTES : KEY_ROUTES;
  const themes = MODE === "full" ? THEMES : ["light", "dark"];
  for (const viewport of VIEWPORTS) {
    for (const theme of themes) {
      const context = await newContext(browser, viewport, theme, theme === "system" ? "dark" : theme);
      const page = await context.newPage();
      const errors = attachErrorCollectors(page);
      for (const route of routes) {
        errors.length = 0;
        let status = 0;
        try {
          const response = await page.goto(BASE + route, { waitUntil: "load", timeout: 45000 });
          status = response?.status() || 0;
        } catch (error) {
          errors.push(`goto: ${error.message}`);
        }
        await page.waitForTimeout(250);
        const metrics = await collectMetrics(page);
        const navMode = await page.evaluate(() => {
          const desk = document.querySelector(".desk-nav");
          const mob = document.querySelector(".mob-actions");
          const vis = (el) => el && getComputedStyle(el).display !== "none" && el.getBoundingClientRect().width > 0;
          return { desktopNav: vis(desk), mobileActions: vis(mob) };
        });
        const key = `${slugFor(route)}_${theme}_${viewport.name}`;
        const shot = shouldShoot(key) || (SHOTS === "all" && ["light", "dark"].includes(theme));
        if (shot) {
          await page.waitForTimeout(500);
          await page.evaluate(
            () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
          );
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${key}.png`), fullPage: false });
        }
        results.push({
          kind: "responsive",
          route,
          theme,
          viewport: viewport.name,
          status,
          ...metrics,
          navMode,
          consoleErrors: errors.slice(0, 5),
        });
      }
      await context.close();
    }
  }
  return results;
}

async function verifyThemeSwitching(browser) {
  const viewport = VIEWPORTS.find((v) => v.name === "1440x900");
  const context = await newContext(browser, viewport, "light", "light");
  const page = await context.newPage();
  await page.goto(BASE + "/", { waitUntil: "load" });
  await page.waitForTimeout(300);

  const steps = [];
  const readState = async () =>
    page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      mode: document.documentElement.dataset.themeMode,
      storedTheme: localStorage.getItem("theme"),
      storedDsTheme: localStorage.getItem("ds_theme"),
    }));

  steps.push({ action: "initial", ...(await readState()) });
  const darkBtn = page.locator(".desk-theme-switch .ds-theme-option", { hasText: "Dark" }).first();
  if (await darkBtn.count()) {
    await darkBtn.click();
    await page.waitForTimeout(120);
    steps.push({ action: "click Dark", ...(await readState()) });
  }
  const lightBtn = page.locator(".desk-theme-switch .ds-theme-option", { hasText: "Light" }).first();
  if (await lightBtn.count()) {
    await lightBtn.click();
    await page.waitForTimeout(120);
    steps.push({ action: "click Light", ...(await readState()) });
  }
  const autoBtn = page.locator(".desk-theme-switch .ds-theme-option", { hasText: "Auto" }).first();
  if (await autoBtn.count()) {
    await autoBtn.click();
    await page.waitForTimeout(120);
    steps.push({ action: "click Auto (OS light)", ...(await readState()) });
  }
  await context.close();

  // System mode with OS dark preference must resolve dark, then live OS change must resolve light.
  const sysCtx = await newContext(browser, viewport, "system", "dark");
  const sysPage = await sysCtx.newPage();
  await sysPage.goto(BASE + "/", { waitUntil: "load" });
  await sysPage.waitForTimeout(300);
  const systemDark = await sysPage.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    mode: document.documentElement.dataset.themeMode,
  }));
  await sysPage.emulateMedia({ colorScheme: "light" });
  await sysPage.waitForTimeout(200);
  const systemLight = await sysPage.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    mode: document.documentElement.dataset.themeMode,
  }));
  await sysCtx.close();

  return { steps, systemDark, systemLight };
}

async function collectPortalLayout(page) {
  return page.evaluate(() => {
    const main = document.querySelector(".ds-portal-main") || document;
    const rectOf = (el) => el.getBoundingClientRect();

    let clippedCells = 0;
    let childOverflow = 0;
    let tableCount = 0;
    let scrollableTables = 0;
    const clippedSamples = [];
    for (const t of main.querySelectorAll("table")) {
      tableCount++;
      const wrap = t.parentElement;
      const wr = rectOf(wrap);
      const scrollable = wrap.scrollWidth > wrap.clientWidth + 1 || t.scrollWidth > t.clientWidth + 1;
      if (scrollable) scrollableTables++;
      for (const cell of t.querySelectorAll("th,td")) {
        const cr = rectOf(cell);
        if (!scrollable && cr.width > 0 && cr.right > wr.right + 1) {
          clippedCells++;
          if (clippedSamples.length < 3) clippedSamples.push((cell.textContent || "").trim().slice(0, 24));
        }
        for (const child of cell.querySelectorAll("button,a,select,input,span")) {
          const chr = rectOf(child);
          if (chr.width > 0 && chr.height > 0 && (chr.right > cr.right + 2 || chr.left < cr.left - 2)) {
            childOverflow++;
          }
        }
      }
    }

    const fields = Array.from(main.querySelectorAll(".ds-field-label"));
    let fieldColumnCount = 0;
    let asteriskWrapped = 0;
    for (const l of fields) {
      if (getComputedStyle(l).flexDirection === "column") fieldColumnCount++;
      const star = l.querySelector("span[aria-hidden='true']");
      if (star) {
        const lr = rectOf(l);
        const sr = rectOf(star);
        if (sr.top > lr.top + lr.height * 0.75) asteriskWrapped++;
      }
    }

    const surfaces = Array.from(main.querySelectorAll(".ds-feed-surface"));
    let feedAspectViolations = 0;
    let feedOverflow = 0;
    const feedSizes = [];
    for (const s of surfaces) {
      const r = rectOf(s);
      if (r.width > 0 && r.height > 0) {
        if (feedSizes.length < 2) feedSizes.push([Math.round(r.width), Math.round(r.height)]);
        const ratio = r.width / r.height;
        if (Math.abs(ratio - 16 / 9) > 0.08 || r.height < 80) feedAspectViolations++;
        for (const el of s.querySelectorAll("*")) {
          const er = rectOf(el);
          if (
            er.width > 0 &&
            er.height > 0 &&
            (er.right > r.right + 1.5 || er.left < r.left - 1.5 || er.bottom > r.bottom + 1.5 || er.top < r.top - 1.5)
          ) {
            feedOverflow++;
          }
        }
      } else {
        feedAspectViolations++;
      }
    }

    let rateOverlap = 0;
    for (const versions of main.querySelectorAll(".ds-rate-versions")) {
      const vr = rectOf(versions);
      for (const btn of versions.parentElement.querySelectorAll("button")) {
        const br = rectOf(btn);
        if (
          br.width > 0 &&
          vr.left < br.right - 1 &&
          vr.right > br.left + 1 &&
          vr.top < br.bottom - 1 &&
          vr.bottom > br.top + 1
        ) {
          rateOverlap++;
        }
      }
    }

    return {
      tableCount,
      scrollableTables,
      clippedCells,
      childOverflow,
      clippedSamples,
      fieldCount: fields.length,
      fieldColumnCount,
      asteriskWrapped,
      feedCount: surfaces.length,
      feedAspectViolations,
      feedOverflow,
      feedSizes,
      rateOverlap,
    };
  });
}

function layoutIssues(layout) {
  const out = [];
  if (!layout) return out;
  if (layout.clippedCells > 0)
    out.push(`clipped table cells ${layout.clippedCells} (${layout.clippedSamples.join(" | ")})`);
  if (layout.childOverflow > 0) out.push(`table cell child overflow ${layout.childOverflow}`);
  if (layout.fieldColumnCount > 0) out.push(`field labels stacked in column ${layout.fieldColumnCount}`);
  if (layout.asteriskWrapped > 0) out.push(`required asterisk wrapped ${layout.asteriskWrapped}`);
  if (layout.feedAspectViolations > 0) out.push(`feed aspect/height violations ${layout.feedAspectViolations}`);
  if (layout.feedOverflow > 0) out.push(`feed HUD overflow ${layout.feedOverflow}`);
  if (layout.rateOverlap > 0) out.push(`rate header overlap ${layout.rateOverlap}`);
  return out;
}

async function auditPortal(browser) {
  const desktop = VIEWPORTS.find((v) => v.name === "1440x900");
  const results = [];
  const themeResults = [];

  for (const theme of ["light", "dark"]) {
    // Login view (no session injected)
    const loginCtx = await newContext(browser, desktop, theme, theme);
    const loginPage = await loginCtx.newPage();
    const loginErrors = attachErrorCollectors(loginPage);
    let loginStatus = 0;
    try {
      const res = await loginPage.goto(BASE + PORTAL_PATH, { waitUntil: "load", timeout: 45000 });
      loginStatus = res?.status() || 0;
    } catch (error) {
      loginErrors.push(`goto: ${error.message}`);
    }
    await loginPage.waitForTimeout(450);
    const loginMetrics = await collectMetrics(loginPage);
    const loginLayout = await collectPortalLayout(loginPage);
    const loginThemeControls = await loginPage.locator(".ds-theme-switch .ds-theme-option").count();
    if (shouldShoot(`portal-login_${theme}_${desktop.name}`)) {
      await loginPage.screenshot({ path: path.join(SCREENSHOT_DIR, `portal-login_${theme}_${desktop.name}.png`) });
    }
    results.push({
      kind: "portal-login",
      route: PORTAL_PATH,
      theme,
      status: loginStatus,
      themeControls: loginThemeControls,
      layout: loginLayout,
      ...loginMetrics,
      consoleErrors: loginErrors.slice(0, 5),
    });
    await loginCtx.close();

    // Authenticated shell + every module via sidebar buttons
    const ctx = await newContext(browser, desktop, theme, theme);
    await mockPortalApi(ctx);
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    let shellStatus = 0;
    try {
      const res = await page.goto(BASE + PORTAL_PATH, { waitUntil: "load", timeout: 45000 });
      shellStatus = res?.status() || 0;
    } catch (error) {
      errors.push(`goto: ${error.message}`);
    }
    await page.waitForSelector(".ds-portal-root", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(700);

    const navLabels = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".ds-portal-sidebar nav button")).map((btn) => {
        const spans = Array.from(btn.querySelectorAll(":scope > div > span"));
        const label = spans[spans.length - 1];
        return {
          text: (label?.textContent || btn.textContent || "").replace(/\s+/g, " ").trim(),
          title: btn.getAttribute("title") || "",
        };
      })
    );

    const sidebarLayout = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll(".ds-portal-sidebar nav button"));
      const truncatedLabels = [];
      for (const btn of buttons) {
        const spans = Array.from(btn.querySelectorAll(":scope > div > span"));
        const label = spans[spans.length - 1];
        if (label && label.scrollWidth > label.clientWidth + 1) {
          truncatedLabels.push((label.textContent || "").trim());
        }
      }
      const widths = buttons.map((b) => Math.round(b.getBoundingClientRect().width));
      const nav = document.querySelector(".ds-portal-sidebar nav");
      const cs = nav ? getComputedStyle(nav) : null;
      return {
        count: buttons.length,
        truncatedLabels,
        minButtonWidth: widths.length ? Math.min(...widths) : 0,
        navPadding: cs ? cs.padding : "",
        navAlignItems: cs ? cs.alignItems : "",
      };
    });

    const moduleResults = [];
    for (let idx = 0; idx < navLabels.length; idx++) {
      errors.length = 0;
      if (idx > 0) {
        const button = page.locator(".ds-portal-sidebar nav button").nth(idx);
        await button.click({ timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(550);
      }
      const metrics = await collectMetrics(page);
      const layout = await collectPortalLayout(page);
      const moduleTitle = await page
        .locator(".ds-portal-main h1, .ds-portal-main h2, .ds-portal-main h3")
        .first()
        .textContent()
        .catch(() => "");
      const key = `portal-module-${idx === 0 ? "hub" : slugFor(navLabels[idx]?.text || `m${idx}`)}_${theme}_${desktop.name}`;
      const moduleShotKey = `portal-mod-${String(idx + 1).padStart(2, "0")}-${slugFor(navLabels[idx]?.text || `module-${idx}`)}_${theme}_${desktop.name}`;
      if (shouldShoot(key)) {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${key}.png`) });
      }
      if (SHOTS === "modules") {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${moduleShotKey}.png`) });
      }
      moduleResults.push({
        index: idx,
        navLabel: navLabels[idx]?.text || "",
        moduleTitle: (moduleTitle || "").trim().replace(/\s+/g, " ").slice(0, 120),
        layout,
        ...metrics,
        consoleErrors: errors.slice(0, 4),
      });
    }

    // Theme switch inside portal topbar (toggle to the opposite theme and back)
    const beforeTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    const target = beforeTheme === "dark" ? "Light" : "Dark";
    const targetBtn = page.locator(".ds-portal-topbar .ds-theme-option", { hasText: target }).first();
    let afterClick = beforeTheme;
    let storedAfter = "";
    if (await targetBtn.count()) {
      await targetBtn.click();
      await page.waitForTimeout(150);
      afterClick = await page.evaluate(() => document.documentElement.dataset.theme);
      storedAfter = await page.evaluate(() => localStorage.getItem("theme") || "");
      const backLabel = target === "Light" ? "Dark" : "Light";
      const backBtn = page.locator(".ds-portal-topbar .ds-theme-option", { hasText: backLabel }).first();
      if (await backBtn.count()) {
        await backBtn.click();
        await page.waitForTimeout(150);
      }
    }
    themeResults.push({
      theme,
      shellStatus,
      modulesTested: moduleResults.length,
      beforeTheme,
      clickedOption: target,
      afterClick,
      themeSwitched: beforeTheme !== afterClick,
      storedAfterClick: storedAfter,
    });

    results.push({
      kind: "portal-shell",
      route: PORTAL_PATH,
      theme,
      status: shellStatus,
      sidebarLayout,
      ...(await collectMetrics(page)),
      consoleErrors: errors.slice(0, 5),
      modules: moduleResults,
    });
    await ctx.close();
  }
  return { results, themeResults };
}

async function auditPortalMobile(browser) {
  const viewport = VIEWPORTS.find((v) => v.name === "375x667");
  const out = [];
  for (const theme of ["light", "dark"]) {
    const loginCtx = await newContext(browser, viewport, theme, theme);
    const loginPage = await loginCtx.newPage();
    const loginErrors = attachErrorCollectors(loginPage);
    let status = 0;
    try {
      const res = await loginPage.goto(BASE + PORTAL_PATH, { waitUntil: "load", timeout: 45000 });
      status = res?.status() || 0;
    } catch (error) {
      loginErrors.push(`goto: ${error.message}`);
    }
    await loginPage.waitForTimeout(400);
    const loginMetrics = await collectMetrics(loginPage);
    const key = `portal-login_${theme}_${viewport.name}`;
    if (shouldShoot(key)) {
      await loginPage.screenshot({ path: path.join(SCREENSHOT_DIR, `${key}.png`) });
    }
    out.push({
      kind: "portal-login-mobile",
      route: PORTAL_PATH,
      theme,
      viewport: viewport.name,
      status,
      ...loginMetrics,
      consoleErrors: loginErrors.slice(0, 5),
    });
    await loginCtx.close();

    const ctx = await newContext(browser, viewport, theme, theme);
    await mockPortalApi(ctx);
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    let shellStatus = 0;
    try {
      const res = await page.goto(BASE + PORTAL_PATH, { waitUntil: "load", timeout: 45000 });
      shellStatus = res?.status() || 0;
    } catch (error) {
      errors.push(`goto: ${error.message}`);
    }
    await page.waitForSelector(".ds-portal-root", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(600);
    const metrics = await collectMetrics(page);
    const mobileNav = await page.evaluate(() => {
      const bar = document.querySelector(".ds-portal-bottom-bar");
      const sidebar = document.querySelector(".ds-portal-sidebar-wrap");
      const ribbon = document.querySelector(".ds-portal-ribbon");
      return {
        bottomBarVisible: Boolean(bar && getComputedStyle(bar).display !== "none"),
        bottomBarButtons: bar ? bar.querySelectorAll("button").length : 0,
        sidebarVisible: Boolean(sidebar && getComputedStyle(sidebar).display !== "none"),
        ribbonScrollable: Boolean(ribbon && ribbon.scrollWidth > ribbon.clientWidth),
      };
    });
    if (shouldShoot(`portal-module-hub_${theme}_${viewport.name}`)) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `portal-module-hub_${theme}_${viewport.name}.png`) });
    }
    const mobileModules = [];
    for (const label of ["Attendance", "Live CCTV Feeds", "Rates & Tariffs", "Bookings", "Cameras"]) {
      errors.length = 0;
      const chip = page.locator(".ds-portal-ribbon button", { hasText: label }).first();
      let clicked = false;
      if (await chip.count()) {
        await chip.click({ timeout: 5000 }).catch(() => {});
        clicked = true;
        await page.waitForTimeout(550);
      }
      const modMetrics = await collectMetrics(page);
      const modLayout = await collectPortalLayout(page);
      await page.waitForTimeout(200);
      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, `portal-mobile-${slugFor(label)}_${theme}_${viewport.name}.png`),
      });
      mobileModules.push({
        label,
        clicked,
        layout: modLayout,
        ...modMetrics,
        consoleErrors: errors.slice(0, 4),
      });
    }
    out.push({
      kind: "portal-shell-mobile",
      route: PORTAL_PATH,
      theme,
      viewport: viewport.name,
      status: shellStatus,
      mobileNav,
      modules: mobileModules,
      ...metrics,
      consoleErrors: errors.slice(0, 5),
    });
    await ctx.close();
  }
  return out;
}

async function auditMobileDevice(browser) {
  const UA =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
  const routes = [
    "/",
    "/services",
    "/packages",
    "/booking",
    "/cameras",
    "/cameras/cp-plus-4mp-ptz-dome",
    "/contact",
    "/verify/id",
  ];
  const out = [];
  for (const theme of ["light", "dark"]) {
    const ctx = await browser.newContext({
      viewport: { width: 375, height: 667 },
      userAgent: UA,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      colorScheme: theme === "dark" ? "dark" : "light",
      reducedMotion: "reduce",
    });
    await ctx.addInitScript((themeMode) => {
      try {
        localStorage.setItem("theme", themeMode);
        localStorage.setItem("ds_theme", themeMode);
        localStorage.setItem("ds_intro_seen_v1", "1");
      } catch {}
    }, theme);
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    for (const route of routes) {
      errors.length = 0;
      let status = 0;
      try {
        const res = await page.goto(BASE + route, { waitUntil: "load", timeout: 45000 });
        status = res?.status() || 0;
      } catch (error) {
        errors.push(`goto: ${error.message}`);
      }
      await page.waitForTimeout(350);
      const metrics = await collectMetrics(page);
      if (theme === "light" && (route === "/" || route === "/services")) {
        await page.waitForTimeout(400);
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, `mobile-ua-${slugFor(route)}_${theme}_375x667.png`),
        });
      }
      out.push({
        kind: "public-mobile-ua",
        route,
        theme,
        viewport: "375x667",
        device: "iPhone Safari UA (isMobile, hasTouch, DPR 2)",
        status,
        ...metrics,
        consoleErrors: errors.slice(0, 5),
      });
    }
    await ctx.close();

    const portalCtx = await browser.newContext({
      viewport: { width: 375, height: 667 },
      userAgent: UA,
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      colorScheme: theme === "dark" ? "dark" : "light",
      reducedMotion: "reduce",
    });
    await portalCtx.addInitScript((themeMode) => {
      try {
        localStorage.setItem("theme", themeMode);
        localStorage.setItem("ds_theme", themeMode);
        localStorage.setItem("ds_intro_seen_v1", "1");
      } catch {}
    }, theme);
    await mockPortalApi(portalCtx);
    const portalPage = await portalCtx.newPage();
    const portalErrors = attachErrorCollectors(portalPage);
    let portalStatus = 0;
    try {
      const res = await portalPage.goto(BASE + PORTAL_PATH, { waitUntil: "load", timeout: 45000 });
      portalStatus = res?.status() || 0;
    } catch (error) {
      portalErrors.push(`goto: ${error.message}`);
    }
    await portalPage.waitForSelector(".ds-portal-root", { timeout: 15000 }).catch(() => {});
    await portalPage.waitForTimeout(600);
    const portalMetrics = await collectMetrics(portalPage);
    await portalPage.screenshot({
      path: path.join(SCREENSHOT_DIR, `portal-mobile-ua-hub_${theme}_375x667.png`),
    });
    out.push({
      kind: "portal-shell-mobile-ua",
      route: PORTAL_PATH,
      theme,
      viewport: "375x667",
      device: "iPhone Safari UA (isMobile, hasTouch, DPR 2)",
      status: portalStatus,
      ...portalMetrics,
      consoleErrors: portalErrors.slice(0, 5),
    });
    await portalCtx.close();
  }
  return out;
}

async function auditInteractions(browser) {
  const results = [];
  const desktop = VIEWPORTS.find((v) => v.name === "1440x900");
  {
    const ctx = await newContext(browser, desktop, "light", "light");
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "load" });
    await page.waitForTimeout(300);
    const trigger = page.locator(".ds-more-trigger");
    await trigger.click();
    await page.waitForTimeout(180);
    const menuVisible = await page
      .locator(".ds-more-menu")
      .isVisible()
      .catch(() => false);
    const menuItems = await page.locator(".ds-more-menu .ds-more-item").count();
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, "interaction-more-menu_light_1440x900.png") });
    await page.keyboard.press("Escape");
    await page.mouse.click(20, 300);
    await page.waitForTimeout(150);
    const menuClosed = (await page.locator(".ds-more-menu").count()) === 0;
    results.push({ interaction: "desktop-more-menu", menuVisible, menuItems, menuClosed });
    await ctx.close();
  }

  {
    const desktop = VIEWPORTS.find((v) => v.name === "1440x900");
    for (const theme of ["light", "dark"]) {
      const ctx = await newContext(browser, desktop, theme, theme);
      await ctx.route("**/api/**", async (route) => {
        const p = new URL(route.request().url()).pathname;
        let body = { ok: true, success: true };
        if (p.endsWith("/auth/otp/request")) body = { ok: true, cooldownSeconds: 60 };
        await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
      });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await page.goto(BASE + PORTAL_PATH, { waitUntil: "load" });
      await page.waitForTimeout(400);
      const identifierInput = page.locator(".ds-login-shell input[type='text']").first();
      await identifierInput.fill("gopal@dreamsolutions.in");
      await page
        .getByRole("button", { name: /Continue/i })
        .first()
        .click();
      await page.waitForTimeout(350);
      const step2Visible = await page
        .locator("text=Step 2 of 2")
        .first()
        .isVisible()
        .catch(() => false);
      await page.getByRole("button", { name: /^PIN$/ }).first().click();
      await page.waitForTimeout(250);
      const pinInputVisible = await page
        .locator("input[placeholder*='PIN']")
        .first()
        .isVisible()
        .catch(() => false);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `portal-login-pin_${theme}_1440x900.png`) });
      const pinMetrics = await collectMetrics(page);
      await page
        .getByRole("button", { name: /Email OTP/i })
        .first()
        .click();
      await page.waitForTimeout(500);
      const otpVisible = await page
        .locator("text=One-time security code dispatched")
        .first()
        .isVisible()
        .catch(() => false);
      await page.screenshot({ path: path.join(SCREENSHOT_DIR, `portal-login-otp_${theme}_1440x900.png`) });
      const otpMetrics = await collectMetrics(page);
      results.push({
        interaction: `portal-login-flow-${theme}`,
        step2Visible,
        pinInputVisible,
        otpVisible,
        pinOverflowX: pinMetrics.overflowX,
        otpOverflowX: otpMetrics.overflowX,
        consoleErrors: errors.slice(0, 4),
      });
      await ctx.close();
    }
  }

  {
    const mobile = VIEWPORTS.find((v) => v.name === "375x667");
    for (const theme of ["light", "dark"]) {
      const ctx = await newContext(browser, mobile, theme, theme);
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await page.goto(BASE + "/", { waitUntil: "load" });
      await page.waitForTimeout(300);
      await page.locator(".mob-menu-btn").click();
      await page.waitForTimeout(260);
      const drawer = await page.evaluate(() => {
        const el = document.querySelector("#mobile-site-menu");
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return {
          visible: r.width > 0 && r.height > 0,
          links: el.querySelectorAll("a").length,
          themeOptions: el.querySelectorAll(".ds-theme-option").length,
          overflowX: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          left: Math.round(r.left),
          right: Math.round(r.right),
          vw: window.innerWidth,
        };
      });
      if (theme === "dark") {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, `interaction-mobile-drawer_${theme}_375x667.png`) });
      }
      await page.keyboard.press("Escape");
      await page.waitForTimeout(220);
      const closedAfterEscape = (await page.locator("#mobile-site-menu").count()) === 0;
      results.push({
        interaction: `mobile-drawer-${theme}`,
        drawer,
        closedAfterEscape,
        consoleErrors: errors.slice(0, 3),
      });
      await ctx.close();
    }
  }
  return results;
}

function summarize(results) {
  const issues = [];
  for (const item of results) {
    const label = `${item.kind} ${item.route || item.navLabel || ""} ${item.theme || ""} ${item.viewport || ""}`.trim();
    if (item.status && item.expectedStatus && item.status !== item.expectedStatus) {
      issues.push(`${label}: status ${item.status} (expected ${item.expectedStatus})`);
    } else if (item.status && item.status >= 400) {
      issues.push(`${label}: status ${item.status}`);
    }
    if (item.overflowX > 2) issues.push(`${label}: overflowX ${item.overflowX}px`);
    if (item.brokenImages?.length) issues.push(`${label}: broken images ${item.brokenImages.join(", ")}`);
    if (item.h1 && item.h1.length === 0 && !String(item.kind).startsWith("portal-shell"))
      issues.push(`${label}: missing h1`);
    if (item.consoleErrors?.length) issues.push(`${label}: console errors ${item.consoleErrors.join(" | ")}`);
    if (item.unnamedButtons?.length) issues.push(`${label}: unnamed buttons ${item.unnamedButtons.join(", ")}`);
    if (item.unnamedLinks?.length) issues.push(`${label}: unnamed links ${item.unnamedLinks.join(", ")}`);
    if (item.imagesMissingAlt?.length) issues.push(`${label}: images missing alt`);
    if (item.layout) {
      for (const li of layoutIssues(item.layout)) issues.push(`${label}: ${li}`);
    }
    if (item.sidebarLayout?.truncatedLabels?.length) {
      issues.push(`${label}: truncated sidebar labels ${item.sidebarLayout.truncatedLabels.join(" | ")}`);
    }
    if (item.modules) {
      for (const mod of item.modules) {
        const modLabel = `${label} [${mod.label || `${mod.index}:${mod.navLabel}`}]`;
        if (mod.overflowX > 2) issues.push(`${modLabel}: overflowX ${mod.overflowX}px`);
        if (mod.brokenImages?.length) issues.push(`${modLabel}: broken images`);
        if (mod.consoleErrors?.length) issues.push(`${modLabel}: console errors ${mod.consoleErrors.join(" | ")}`);
        for (const li of layoutIssues(mod.layout)) issues.push(`${modLabel}: ${li}`);
      }
    }
  }
  return issues;
}

const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  console.log(`[visual-audit] BASE=${BASE} MODE=${MODE} SHOTS=${SHOTS}`);
  const publicResults = await auditPublic(browser);
  console.log(`[visual-audit] public desktop checks: ${publicResults.length}`);
  const responsiveResults = await auditResponsive(browser);
  console.log(`[visual-audit] responsive checks: ${responsiveResults.length}`);
  const themeSwitching = await verifyThemeSwitching(browser);
  console.log(`[visual-audit] theme switching checks: ${themeSwitching.steps.length}`);
  const portal = await auditPortal(browser);
  console.log(`[visual-audit] portal checks: ${portal.results.length} shells`);
  const portalMobile = await auditPortalMobile(browser);
  console.log(`[visual-audit] portal mobile checks: ${portalMobile.length}`);
  const mobileDevice = await auditMobileDevice(browser);
  console.log(`[visual-audit] mobile device UA checks: ${mobileDevice.length}`);
  const interactions = await auditInteractions(browser);
  console.log(`[visual-audit] interaction checks: ${interactions.length}`);
  const allResults = [...publicResults, ...responsiveResults, ...portal.results, ...portalMobile, ...mobileDevice];
  const issues = summarize(allResults);
  for (const item of interactions) {
    if (!String(item.interaction || "").startsWith("portal-login-flow")) continue;
    if (!item.step2Visible) issues.push(`${item.interaction}: step 2 did not open`);
    if (!item.pinInputVisible) issues.push(`${item.interaction}: pin input missing`);
    if (!item.otpVisible) issues.push(`${item.interaction}: otp dispatch notice missing`);
    if ((item.pinOverflowX || 0) > 2) issues.push(`${item.interaction}: pin overflowX ${item.pinOverflowX}px`);
    if ((item.otpOverflowX || 0) > 2) issues.push(`${item.interaction}: otp overflowX ${item.otpOverflowX}px`);
    if (item.consoleErrors?.length)
      issues.push(`${item.interaction}: console errors ${item.consoleErrors.join(" | ")}`);
  }
  const report = {
    generatedAt: new Date().toISOString(),
    baseUrl: BASE,
    mode: MODE,
    shots: SHOTS,
    counts: {
      publicDesktop: publicResults.length,
      responsive: responsiveResults.length,
      portalShells: portal.results.length,
      portalMobile: portalMobile.length,
      portalModules: portal.results.reduce((sum, r) => sum + (r.modules?.length || 0), 0),
      portalMobileModules: portalMobile.reduce((sum, r) => sum + (r.modules?.filter((m) => m.label)?.length || 0), 0),
      mobileDeviceUA: mobileDevice.length,
      interactions: interactions.length,
    },
    themeSwitching,
    portalThemeResults: portal.themeResults,
    interactions,
    issues,
    summary: {
      routes: ROUTES.length,
      viewports: VIEWPORTS.map((v) => v.name),
      themes: THEMES,
      publicStatusBreakdown: publicResults.reduce((acc, r) => {
        const k = `${r.status}`;
        acc[k] = (acc[k] || 0) + 1;
        return acc;
      }, {}),
      maxOverflowPublic: Math.max(0, ...publicResults.map((r) => r.overflowX || 0)),
      maxOverflowResponsive: Math.max(0, ...responsiveResults.map((r) => r.overflowX || 0)),
      maxOverflowPortal: Math.max(
        0,
        ...portal.results.flatMap((r) => [r.overflowX || 0, ...(r.modules || []).map((m) => m.overflowX || 0)])
      ),
      brokenImagesTotal: allResults.reduce(
        (sum, r) =>
          sum +
          (r.brokenImages?.length || 0) +
          (r.modules || []).reduce((s, m) => s + (m.brokenImages?.length || 0), 0),
        0
      ),
      consoleErrorItems: allResults.reduce(
        (sum, r) =>
          sum +
          (r.consoleErrors?.length || 0) +
          (r.modules || []).reduce((s, m) => s + (m.consoleErrors?.length || 0), 0),
        0
      ),
      sidebarTruncatedLabels: portal.results.reduce(
        (sum, r) => sum + (r.sidebarLayout?.truncatedLabels?.length || 0),
        0
      ),
      clippedTableCells: portal.results.reduce(
        (sum, r) => sum + (r.modules || []).reduce((s, m) => s + (m.layout?.clippedCells || 0), 0),
        0
      ),
      tableChildOverflow: portal.results.reduce(
        (sum, r) => sum + (r.modules || []).reduce((s, m) => s + (m.layout?.childOverflow || 0), 0),
        0
      ),
      fieldColumnLabels:
        portal.results.reduce((sum, r) => sum + (r.layout?.fieldColumnCount || 0), 0) +
        portal.results.reduce(
          (sum, r) => sum + (r.modules || []).reduce((s, m) => s + (m.layout?.fieldColumnCount || 0), 0),
          0
        ),
      feedAspectViolations: portal.results.reduce(
        (sum, r) => sum + (r.modules || []).reduce((s, m) => s + (m.layout?.feedAspectViolations || 0), 0),
        0
      ),
      feedHudOverflow: portal.results.reduce(
        (sum, r) => sum + (r.modules || []).reduce((s, m) => s + (m.layout?.feedOverflow || 0), 0),
        0
      ),
      rateHeaderOverlaps: portal.results.reduce(
        (sum, r) => sum + (r.modules || []).reduce((s, m) => s + (m.layout?.rateOverlap || 0), 0),
        0
      ),
    },
    results: publicResults,
    responsiveResults,
    portalResults: portal.results,
    portalMobileResults: portalMobile,
    mobileDeviceResults: mobileDevice,
    interactionResults: interactions,
  };
  fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report.counts, null, 2));
  console.log(JSON.stringify(report.summary, null, 2));
  console.log(JSON.stringify(themeSwitching, null, 2));
  console.log(JSON.stringify(portal.themeResults, null, 2));
  console.log(JSON.stringify(interactions, null, 2));
  console.log(`[visual-audit] issues: ${issues.length}`);
  console.log(issues.slice(0, 80).join("\n"));
  console.log(`[visual-audit] report: ${path.join(OUT, "report.json")}`);
} finally {
  await browser.close();
}
