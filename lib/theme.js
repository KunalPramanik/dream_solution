"use client";

import { useEffect, useState } from "react";

export const THEME_MODES = ["dark", "light"];
export const THEME_STORAGE_KEYS = ["theme", "ds_theme"];
export const THEME_CHANGE_EVENT = "ds:theme-change";

export function normalizeThemeMode(value) {
  return value === "light" ? "light" : "dark";
}

export function getStoredThemeMode() {
  if (typeof window === "undefined") return "dark";
  try {
    for (const key of THEME_STORAGE_KEYS) {
      const value = window.localStorage.getItem(key);
      if (value === "light" || value === "dark") return value;
    }
  } catch {
    // Storage can be unavailable in hardened browser contexts.
  }
  return "dark";
}

export function resolveTheme(mode) {
  return normalizeThemeMode(mode);
}

export function applyThemeMode(mode, { persist = false, dispatch = true } = {}) {
  if (typeof window === "undefined") return "dark";
  const resolved = normalizeThemeMode(mode);
  const root = document.documentElement;

  root.dataset.theme = resolved;
  root.dataset.themeMode = resolved;
  root.style.colorScheme = resolved;

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", resolved === "dark" ? "#040911" : "#f4f7f9");

  if (persist) {
    try {
      for (const key of THEME_STORAGE_KEYS) window.localStorage.setItem(key, resolved);
    } catch {
      // Ignore storage persistence failures.
    }
  }

  if (dispatch) {
    try {
      window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { mode: resolved, theme: resolved } }));
    } catch {
      // CustomEvent is not available in some legacy test environments.
    }
  }

  return resolved;
}

/**
 * Clean two-mode theme hook (Dark / Light).
 * Keeps every switcher (public header, portal top bar, portal login) in sync
 * with localStorage and cross-tab updates.
 */
export function useThemeMode() {
  const [mode, setModeState] = useState("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const initial = getStoredThemeMode();
    setModeState(initial);
    applyThemeMode(initial, { persist: false, dispatch: false });

    const onStorage = (event) => {
      if (!event.key || THEME_STORAGE_KEYS.includes(event.key)) {
        const next = getStoredThemeMode();
        setModeState(next);
        applyThemeMode(next, { persist: false, dispatch: false });
      }
    };
    const onThemeChange = (event) => {
      const detail = event?.detail;
      if (detail?.mode) {
        setModeState(normalizeThemeMode(detail.mode));
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
    };
  }, []);

  const setMode = (nextMode) => {
    const normalized = normalizeThemeMode(nextMode);
    setModeState(normalized);
    applyThemeMode(normalized, { persist: true, dispatch: true });
  };

  const cycleMode = () => {
    setMode(mode === "dark" ? "light" : "dark");
  };

  return { mode, resolved: mode, mounted, setMode, cycleMode };
}

export default useThemeMode;
