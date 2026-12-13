"use client";
import React, { useEffect } from "react";
import { getVisibleNavItems } from "./PortalSidebar";

export function PortalNavRibbon({ activeSection, onSelectSection, userRole, customPermissions = null }) {
  const visibleItems = getVisibleNavItems(userRole, customPermissions);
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
        borderBottom: "1px solid var(--color-border-subtle)",
        padding: "6px 20px",
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 6,
        userSelect: "none",
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: "var(--color-primary)",
          letterSpacing: "0.08em",
          marginRight: 6,
          whiteSpace: "nowrap",
        }}
      >
        QUICK JUMP
      </span>

      {visibleItems.map((item) => {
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
