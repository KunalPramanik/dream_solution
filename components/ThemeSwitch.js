"use client";

import React from "react";
import { THEME_MODES, useThemeMode } from "../lib/theme";

const MODE_COPY = {
  system: { label: "Auto", title: "Follow system appearance" },
  light: { label: "Light", title: "Crystal Optics light theme" },
  dark: { label: "Dark", title: "Crystal Optics dark theme" },
};

function ModeIcon({ mode, size = 14 }) {
  if (mode === "light") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2.2M12 19.8V22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2 12h2.2M19.8 12H22M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
      </svg>
    );
  }
  if (mode === "dark") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20.5 14.2A8.6 8.6 0 1 1 9.8 3.5a6.9 6.9 0 0 0 10.7 10.7z" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5v17" />
      <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Shared Crystal Optics theme control.
 * - variant="segmented": Auto / Light / Dark three-state switcher
 * - variant="compact": single cycling button for narrow mobile headers
 */
export function ThemeSwitch({ variant = "segmented", className = "" }) {
  const { mode, resolved, setMode, cycleMode } = useThemeMode();

  if (variant === "compact") {
    const nextMode = THEME_MODES[(THEME_MODES.indexOf(mode) + 1) % THEME_MODES.length];
    const copy = MODE_COPY[mode] || MODE_COPY.system;
    return (
      <button
        type="button"
        className={`ds-theme-cycle ${className}`}
        onClick={cycleMode}
        aria-label={`Theme: ${copy.label} (${resolved}). Switch to ${MODE_COPY[nextMode].label}.`}
        title={`Theme: ${copy.label} · ${resolved} — click for ${MODE_COPY[nextMode].label}`}
      >
        <ModeIcon mode={resolved} size={16} />
        <span className="ds-theme-cycle-label">{copy.label}</span>
      </button>
    );
  }

  return (
    <div className={`ds-theme-switch ${className}`} role="group" aria-label="Color theme">
      {THEME_MODES.map((item) => {
        const copy = MODE_COPY[item];
        const active = mode === item;
        return (
          <button
            key={item}
            type="button"
            className={`ds-theme-option${active ? " is-active" : ""}`}
            onClick={() => setMode(item)}
            aria-pressed={active}
            title={`${copy.title}${item === "system" ? ` (currently ${resolved})` : ""}`}
          >
            <ModeIcon mode={item} size={13} />
            <span>{copy.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default ThemeSwitch;
