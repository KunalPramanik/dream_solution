"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useThemeMode } from "../lib/theme";

/**
 * Clean two-mode theme control (Dark / Light only).
 * - variant="segmented": crisp Dark / Light pill switcher
 * - variant="compact": single toggle button for tablet & mobile headers
 */
export function ThemeSwitch({ variant = "segmented", className = "" }) {
  const { mode, setMode, cycleMode } = useThemeMode();
  const isDark = mode !== "light";

  if (variant === "compact") {
    const nextLabel = isDark ? "Light" : "Dark";
    return (
      <button
        type="button"
        className={`ds-theme-cycle ${className}`}
        onClick={cycleMode}
        aria-label={`Switch to ${nextLabel} mode`}
        title={`Current: ${isDark ? "Dark" : "Light"} — click for ${nextLabel}`}
      >
        {isDark ? <Moon size={15} aria-hidden="true" /> : <Sun size={15} aria-hidden="true" />}
        <span className="ds-theme-cycle-label">{isDark ? "Dark" : "Light"}</span>
      </button>
    );
  }

  return (
    <div className={`ds-theme-switch ${className}`} role="group" aria-label="Color theme">
      <button
        type="button"
        className={`ds-theme-option${!isDark ? " is-active" : ""}`}
        onClick={() => setMode("light")}
        aria-pressed={!isDark}
        title="Light mode"
      >
        <Sun size={13} aria-hidden="true" />
        <span>Light</span>
      </button>
      <button
        type="button"
        className={`ds-theme-option${isDark ? " is-active" : ""}`}
        onClick={() => setMode("dark")}
        aria-pressed={isDark}
        title="Dark mode"
      >
        <Moon size={13} aria-hidden="true" />
        <span>Dark</span>
      </button>
    </div>
  );
}

export default ThemeSwitch;
