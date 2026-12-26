"use client";

import { useEffect } from "react";
import { THEME_CHANGE_EVENT, THEME_STORAGE_KEYS, applyThemeMode, getStoredThemeMode } from "../lib/theme";

/**
 * Keeps the two-mode theme (Dark / Light) in sync with localStorage
 * and cross-tab updates.
 */
export default function ThemeManager() {
  useEffect(() => {
    const apply = (mode) => applyThemeMode(mode, { persist: false, dispatch: false });

    apply(getStoredThemeMode());

    const onStorage = (event) => {
      if (!event.key || THEME_STORAGE_KEYS.includes(event.key)) apply(getStoredThemeMode());
    };
    const onThemeChange = (event) => {
      if (event?.detail?.mode) apply(event.detail.mode);
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(THEME_CHANGE_EVENT, onThemeChange);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeChange);
    };
  }, []);

  return null;
}
