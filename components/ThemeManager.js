"use client";

import { useEffect } from "react";
import { THEME_CHANGE_EVENT, THEME_STORAGE_KEYS, applyThemeMode, getStoredThemeMode } from "../lib/theme";

/**
 * Keeps the resolved Crystal Optics theme in sync with:
 * - saved mode in localStorage ("system" | "light" | "dark")
 * - live OS preference changes while Auto/System mode is active
 * - theme changes made in other tabs
 */
export default function ThemeManager() {
  useEffect(() => {
    const apply = (mode) => applyThemeMode(mode, { persist: false, dispatch: false });

    apply(getStoredThemeMode());

    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (getStoredThemeMode() === "system") apply("system");
    };
    const onStorage = (event) => {
      if (!event.key || THEME_STORAGE_KEYS.includes(event.key)) apply(getStoredThemeMode());
    };
    const onThemeChange = (event) => {
      if (event?.detail?.mode) apply(event.detail.mode);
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

  return null;
}
