"use client";
import React from "react";
import { useTranslation, SUPPORTED_LANGUAGES } from "../../lib/i18n";
import { Avatar } from "../ui/NavigationControls";
import { ThemeSwitch } from "../ThemeSwitch";

export function PortalTopBar({ user, onOpenCommandPalette, onOpenProfile, onLogout, unreadAlertCount = 0 }) {
  const { language, setLanguage, t } = useTranslation();

  return (
    <header className="ds-portal-topbar">
      <button type="button" className="ds-topbar-search" onClick={onOpenCommandPalette}>
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span>{t("common.search") || "Search portal or run command..."}</span>
        <kbd>Ctrl+K</kbd>
      </button>

      <div className="ds-topbar-controls">
        <select
          value={language}
          onChange={(event) => setLanguage(event.target.value)}
          aria-label="Select Language"
          className="ds-topbar-select"
        >
          {SUPPORTED_LANGUAGES.map((item) => (
            <option key={item.code} value={item.code}>
              {item.nativeName}
            </option>
          ))}
        </select>

        <ThemeSwitch variant="segmented" />

        <button type="button" className="ds-topbar-icon" aria-label="System Alerts" title="System Alerts">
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
          {unreadAlertCount > 0 && <span className="ds-topbar-dot" aria-hidden="true" />}
        </button>

        {user && (
          <>
            <button
              type="button"
              className="ds-topbar-user"
              onClick={onOpenProfile}
              title="Open My Profile & Change Password"
            >
              <Avatar name={user.name || "User"} size={30} />
              <span className="ds-topbar-user-meta">
                <span className="ds-topbar-user-name">{user.name}</span>
                <span className="ds-topbar-user-role">{user.role || "Member"}</span>
              </span>
            </button>

            <button type="button" className="ds-topbar-logout" onClick={onLogout} title="Disconnect / Logout">
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default PortalTopBar;
