"use client";
import React, { useState, useEffect } from "react";
import { useTranslation, SUPPORTED_LANGUAGES } from "../../lib/i18n";
import { Badge } from "../ui/Badge";
import { Avatar } from "../ui/NavigationControls";

export function PortalTopBar({ user, onOpenCommandPalette, onOpenProfile, onLogout, unreadAlertCount = 0 }) {
  const { language, setLanguage, t } = useTranslation();
  const [theme, setTheme] = useState("dark");

  const applyTheme = (nextTheme) => {
    try {
      const isDark =
        nextTheme === "dark" || (nextTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.dataset.theme = isDark ? "dark" : "light";
      document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    } catch {}
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("theme") || window.localStorage.getItem("ds_theme") || "dark";
      setTheme(saved);
      applyTheme(saved);
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = () => {
        const cur = window.localStorage.getItem("theme") || window.localStorage.getItem("ds_theme") || "dark";
        if (cur === "system") applyTheme("system");
      };
      mq.addEventListener?.("change", onChange);
      return () => mq.removeEventListener?.("change", onChange);
    } catch {}
  }, []);

  const handleThemeChange = (nextTheme) => {
    setTheme(nextTheme);
    try {
      window.localStorage.setItem("theme", nextTheme);
      window.localStorage.setItem("ds_theme", nextTheme);
      applyTheme(nextTheme);
    } catch {}
  };

  return (
    <header
      className="ds-portal-topbar"
      style={{
        height: 56,
        background: "var(--color-surface)",
        borderBottom: "1px solid var(--color-border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 var(--space-5)",
        gap: "var(--space-4)",
      }}
    >
      {/* Search / Command Palette Trigger */}
      <button
        type="button"
        onClick={onOpenCommandPalette}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          background: "var(--color-surface-2)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-md)",
          padding: "6px 12px",
          color: "var(--color-text-muted)",
          fontSize: 13,
          cursor: "pointer",
          maxWidth: 320,
          width: "100%",
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span>Search portal or run command...</span>
        <kbd
          style={{
            marginLeft: "auto",
            fontSize: 11,
            padding: "2px 5px",
            borderRadius: "var(--radius-sm)",
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
          }}
        >
          Ctrl+K
        </kbd>
      </button>

      {/* Controls: Theme, Language, Notifications, User */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
        {/* Language Switcher */}
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          aria-label="Select Language"
          style={{
            background: "var(--color-surface-2)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-sm)",
            color: "var(--color-text)",
            fontSize: 12,
            fontWeight: 600,
            padding: "4px 8px",
            outline: "none",
            cursor: "pointer",
          }}
        >
          {SUPPORTED_LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.nativeName}
            </option>
          ))}
        </select>

        {/* 3-Mode Theme Switcher: System / Light / Dark */}
        <select
          value={theme}
          onChange={(e) => handleThemeChange(e.target.value)}
          aria-label="Theme Mode"
          title="Switch between System, Light, and Dark modes"
          style={{
            background: "var(--color-surface-2)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-sm)",
            color: "var(--color-text)",
            padding: "4px 8px",
            fontSize: 12,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <option value="system">{t("theme.system") || "System"}</option>
          <option value="light">{t("theme.light") || "Light"}</option>
          <option value="dark">{t("theme.dark") || "Dark"}</option>
        </select>

        {/* Unread Alert Bell */}
        <div style={{ position: "relative" }}>
          <button
            type="button"
            aria-label="System Alerts"
            style={{
              background: "transparent",
              border: "none",
              color: "var(--color-text)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: 4,
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </button>
          {unreadAlertCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "var(--color-danger)",
              }}
            />
          )}
        </div>

        {/* User Identity, Profile & Logout */}
        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={onOpenProfile}
              title="Open My Profile & Change Password"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "transparent",
                border: "1px solid transparent",
                borderRadius: "var(--radius-md)",
                padding: "3px 6px",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <Avatar name={user.name || "User"} size={30} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>{user.name}</span>
                <span style={{ fontSize: 10, color: "var(--color-primary)", fontWeight: 700 }}>
                  {user.role?.toUpperCase()} · Profile
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={onLogout}
              title="Disconnect / Logout"
              style={{
                background: "transparent",
                border: "1px solid var(--color-danger)",
                color: "var(--color-danger)",
                borderRadius: "var(--radius-sm)",
                padding: "4px 8px",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                marginLeft: 4,
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default PortalTopBar;
