"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "../../lib/i18n";

export const PORTAL_NAV_ITEMS = [
  { id: "hub", labelKey: "portal.commandHub", fallback: "Command Hub", href: "/portal", shortcut: "Alt+1", icon: "📊" },
  { id: "deployments", labelKey: "portal.deployments", fallback: "Deployments", href: "/portal/deployments", shortcut: "F2", icon: "📍" },
  { id: "manifest", labelKey: "portal.manifest", fallback: "Manifest & Scans", href: "/portal/manifest", shortcut: "F3", icon: "📦" },
  { id: "stock", labelKey: "portal.stock", fallback: "Stock & Assets", href: "/portal/stock", shortcut: "F4", icon: "🏷️" },
  { id: "roster", labelKey: "portal.roster", fallback: "Staff Roster", href: "/portal/roster", shortcut: "F5", icon: "👥" },
  { id: "inquiries", labelKey: "portal.inquiries", fallback: "Inquiries", href: "/portal/inquiries", shortcut: "F6", icon: "💬" },
  { id: "bookings", labelKey: "portal.bookings", fallback: "Bookings", href: "/portal/bookings", shortcut: "F7", icon: "📅" },
  { id: "rates", labelKey: "portal.rates", fallback: "Rates & Tariffs", href: "/portal/rates", shortcut: "F8", icon: "💰" },
  { id: "billing", labelKey: "portal.billing", fallback: "Billing & GST", href: "/portal/billing", shortcut: "F9", icon: "🧾" },
  { id: "attendance", labelKey: "portal.attendance", fallback: "Attendance", href: "/portal/attendance", shortcut: "F10", icon: "⏱️" },
  { id: "expenses", labelKey: "portal.expenses", fallback: "Expenses & Bills", href: "/portal/expenses", shortcut: "F12", icon: "💳" },
  { id: "audit", labelKey: "portal.audit", fallback: "Audit Chain", href: "/portal/audit", shortcut: "F11", icon: "🔒" },
  { id: "authority", labelKey: "portal.authority", fallback: "Authority Observability", href: "/portal/authority", shortcut: "Alt+8", icon: "🏛️" },
  { id: "feeds", labelKey: "portal.feeds", fallback: "Live CCTV Feeds", href: "/portal/feeds", shortcut: "Alt+9", icon: "📹" },
];

export function PortalSidebar({
  collapsed = false,
  onToggleCollapse,
  activeSection,
  onSelectSection,
}) {
  const { t } = useTranslation();

  return (
    <aside
      className="ds-portal-sidebar"
      style={{
        width: collapsed ? 64 : 248,
        minWidth: collapsed ? 64 : 248,
        height: "100vh",
        background: "var(--color-surface)",
        borderRight: "1px solid var(--color-border)",
        display: "flex",
        flexDirection: "column",
        transition: "width var(--duration-menu) var(--ease-standard)",
        userSelect: "none",
        zIndex: "var(--z-sticky)",
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          padding: collapsed ? "0" : "0 16px",
          borderBottom: "1px solid var(--color-border-subtle)",
        }}
      >
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 20 }}>🛡️</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "var(--color-text)", letterSpacing: "0.04em" }}>
                DREAM SOLUTIONS
              </div>
              <div style={{ fontSize: 10, color: "var(--color-primary)", fontWeight: 700 }}>
                OPERATIONAL PORTAL
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          style={{
            background: "transparent",
            border: "none",
            color: "var(--color-text-muted)",
            cursor: "pointer",
            padding: 6,
            borderRadius: "var(--radius-sm)",
            fontSize: 16,
          }}
        >
          {collapsed ? "»" : "«"}
        </button>
      </div>

      {/* Nav List */}
      <nav
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "8px 6px",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {PORTAL_NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          const label = t(item.labelKey, item.fallback) || item.fallback;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection && onSelectSection(item.id)}
              title={collapsed ? `${label} (${item.shortcut})` : undefined}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: collapsed ? "center" : "space-between",
                padding: collapsed ? "10px 0" : "8px 12px",
                borderRadius: "var(--radius-md)",
                background: isActive ? "var(--color-surface-2)" : "transparent",
                color: isActive ? "var(--color-primary)" : "var(--color-text)",
                border: "none",
                fontWeight: isActive ? 600 : 500,
                fontSize: 13,
                cursor: "pointer",
                textAlign: "left",
                transition: "background var(--duration-hover) var(--ease-standard)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                {!collapsed && <span>{label}</span>}
              </div>

              {!collapsed && (
                <kbd
                  style={{
                    fontSize: 10,
                    padding: "2px 5px",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--color-surface)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  {item.shortcut}
                </kbd>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export default PortalSidebar;
