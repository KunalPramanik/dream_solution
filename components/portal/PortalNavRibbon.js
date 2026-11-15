"use client";
import React, { useEffect } from "react";
import { PORTAL_NAV_ITEMS } from "./PortalSidebar";

export function PortalNavRibbon({ activeSection, onSelectSection }) {
  // Global F2-F12 keyboard listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Map F2-F12 to items
      const fKeyMap = {
        F2: "deployments",
        F3: "manifest",
        F4: "stock",
        F5: "roster",
        F6: "inquiries",
        F7: "bookings",
        F8: "rates",
        F9: "billing",
        F10: "attendance",
        F11: "audit",
      };

      if (fKeyMap[e.key]) {
        e.preventDefault();
        if (onSelectSection) onSelectSection(fKeyMap[e.key]);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onSelectSection]);

  return (
    <div
      className="ds-portal-ribbon"
      style={{
        background: "var(--color-surface-2)",
        borderBottom: "1px solid var(--color-border)",
        padding: "6px 20px",
        display: "flex",
        alignItems: "center",
        gap: 8,
        overflowX: "auto",
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: "var(--color-text-muted)",
          letterSpacing: "0.06em",
          marginRight: 6,
        }}
      >
        HOTKEYS:
      </span>

      {PORTAL_NAV_ITEMS.map((item) => {
        const isActive = activeSection === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectSection && onSelectSection(item.id)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: "4px 8px",
              borderRadius: "var(--radius-sm)",
              border: `1px solid ${isActive ? "var(--color-primary)" : "var(--color-border)"}`,
              background: isActive ? "var(--color-surface)" : "transparent",
              color: isActive ? "var(--color-primary)" : "var(--color-text)",
              fontSize: 12,
              fontWeight: isActive ? 600 : 500,
              cursor: "pointer",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            <span style={{ fontSize: 11, color: "var(--color-text-muted)", fontFamily: "var(--font-mono)" }}>
              [{item.shortcut}]
            </span>
            <span>{item.fallback}</span>
          </button>
        );
      })}
    </div>
  );
}

export default PortalNavRibbon;
