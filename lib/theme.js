"use client";

import { useEffect, useState } from "react";

export const THEME_MODES = ["system", "light", "dark"];
export const THEME_STORAGE_KEYS = ["theme", "ds_theme"];
export const THEME_CHANGE_EVENT = "ds:theme-change";

export function normalizeThemeMode(value) {
  return THEME_MODES.includes(value) ? value : "system";
}

export function getStoredThemeMode() {
  if (typeof window === "undefined") return "system";
  try {
    for (const key of THEME_STORAGE_KEYS) {
      const value = window.localStorage.getItem(key);
      if (value && THEME_MODES.includes(value)) return value;
    }
  } catch {
    // Storage can be unavailable in hardened browser contexts.
  }
  return "system";
}

export function resolveTheme(mode, prefersDark) {
  const normalized = normalizeThemeMode(mode);
  if (normalized === "dark") return "dark";
  if (normalized === "light") return "light";
  return prefersDark ? "dark" : "light";
}

export function applyThemeMode(mode, { persist = false, dispatch = true } = {}) {
  if (typeof window === "undefined") return "light";
  const normalized = normalizeThemeMode(mode);
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  const resolved = resolveTheme(normalized, prefersDark);
  const root = document.documentElement;

  root.dataset.theme = resolved;
  root.dataset.themeMode = normalized;
  root.style.colorScheme = resolved;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", resolved === "dark" ? "#07110d" : "#f4f7f4");

  if (persist) {
    try {
      for (const key of THEME_STORAGE_KEYS) window.localStorage.setItem(key, normalized);
    } catch {
      // Ignore storage persistence failures.
    }
  }

  if (dispatch) {
    try {
      window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { mode: normalized, theme: resolved } }));
    } catch {
      // CustomEvent is not available in some legacy test environments.
    }
  }

  return resolved;
}

/**
 * Shared three-mode theme hook. Keeps every switcher (public header, portal
 * top bar, portal login) in sync with storage, system preference changes and
 * cross-tab updates.
 */
export function useThemeMode() {
  const [mode, setModeState] = useState("system");
  const [resolved, setResolved] = useState("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const initial = getStoredThemeMode();
    setModeState(initial);
    setResolved(applyThemeMode(initial, { persist: false, dispatch: false }));

    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const syncFromStorage = () => {
      const next = getStoredThemeMode();
      setModeState(next);
      setResolved(applyThemeMode(next, { persist: false, dispatch: false }));
    };
    const onSystemChange = () => {
      if (getStoredThemeMode() === "system") {
        setResolved(applyThemeMode("system", { persist: false, dispatch: false }));
      }
    };
    const onStorage = (event) => {
      if (!event.key || THEME_STORAGE_KEYS.includes(event.key)) syncFromStorage();
    };
    const onThemeChange = (event) => {
      const detail = event?.detail;
      if (detail?.mode) {
        setModeState(normalizeThemeMode(detail.mode));
        if (detail.theme) setResolved(detail.theme);
      }
    };

    mq?.addEventListener?.("change", onSystemChange);
    window.addEventListener("storage", onStorage);
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);
    return () => {
      mq?.removeEventListener?.("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
    };
  }, []);

  const setMode = (nextMode) => {
    const normalized = normalizeThemeMode(nextMode);
    setModeState(normalized);
    setResolved(applyThemeMode(normalized, { persist: true, dispatch: true }));
  };

  const cycleMode = () => {
    const order = ["system", "light", "dark"];
    const next = order[(order.indexOf(mode) + 1) % order.length];
    setMode(next);
  };

  return { mode, resolved, mounted, setMode, cycleMode };
}

export default useThemeMode;
