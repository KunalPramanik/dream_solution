"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "../../lib/i18n";

export const PORTAL_NAV_ITEMS = [
  { id: "hub", labelKey: "portal.commandHub", fallback: "Command Hub", href: "/portal", shortcut: "Alt+1", icon: "📊", roles: ["owner", "technical_admin", "stock_manager", "deo", "authority", "block_officer", "exam_superintendent", "puja_organizer", "technician"] },
  { id: "deployments", labelKey: "portal.deployments", fallback: "Deployments", href: "/portal/deployments", shortcut: "F2", icon: "📍", roles: ["owner", "technical_admin", "deo", "block_officer", "technician"] },
  { id: "manifest", labelKey: "portal.manifest", fallback: "Manifest & Scans", href: "/portal/manifest", shortcut: "F3", icon: "📦", roles: ["owner", "technical_admin", "stock_manager", "technician"] },
  { id: "stock", labelKey: "portal.stock", fallback: "Stock & Assets", href: "/portal/stock", shortcut: "F4", icon: "🏷️", roles: ["owner", "technical_admin", "stock_manager"] },
  { id: "roster", labelKey: "portal.roster", fallback: "Staff Roster", href: "/portal/roster", shortcut: "F5", icon: "👥", roles: ["owner", "technical_admin"] },
  { id: "inquiries", labelKey: "portal.inquiries", fallback: "Inquiries", href: "/portal/inquiries", shortcut: "F6", icon: "💬", roles: ["owner", "technical_admin", "stock_manager"] },
  { id: "bookings", labelKey: "portal.bookings", fallback: "Bookings", href: "/portal/bookings", shortcut: "F7", icon: "📅", roles: ["owner", "technical_admin", "stock_manager"] },
  { id: "cameras", labelKey: "portal.cameras", fallback: "Cameras", href: "/portal/cameras", shortcut: "F13", icon: "📸", roles: ["owner", "technical_admin", "stock_manager"] },
  { id: "rates", labelKey: "portal.rates", fallback: "Rates & Tariffs", href: "/portal/rates", shortcut: "F8", icon: "💰", roles: ["owner", "technical_admin"] },
  { id: "billing", labelKey: "portal.billing", fallback: "Billing & GST", href: "/portal/billing", shortcut: "F9", icon: "🧾", roles: ["owner", "technical_admin"] },
  { id: "attendance", labelKey: "portal.attendance", fallback: "Attendance", href: "/portal/attendance", shortcut: "F10", icon: "⏱️", roles: ["owner", "technical_admin", "technician"] },
  { id: "expenses", labelKey: "portal.expenses", fallback: "Expenses & Bills", href: "/portal/expenses", shortcut: "F12", icon: "💳", roles: ["owner", "technical_admin", "technician"] },
  { id: "audit", labelKey: "portal.audit", fallback: "Audit Chain", href: "/portal/audit", shortcut: "F11", icon: "🔒", roles: ["owner", "technical_admin"] },
  { id: "tenants", labelKey: "portal.tenants", fallback: "Tenants & Plans", href: "/portal/tenants", shortcut: "Alt+6", icon: "🏢", roles: ["owner"] },
  { id: "delegates", labelKey: "portal.delegates", fallback: "Delegates", href: "/portal/delegates", shortcut: "Alt+7", icon: "🔑", roles: ["owner"] },
  { id: "authority", labelKey: "portal.authority", fallback: "Authority Observability", href: "/portal/authority", shortcut: "Alt+8", icon: "🏛️", roles: ["owner", "technical_admin", "deo", "authority", "block_officer", "exam_superintendent", "puja_organizer"] },
  { id: "feeds", labelKey: "portal.feeds", fallback: "Live CCTV Feeds", href: "/portal/feeds", shortcut: "Alt+9", icon: "📹", roles: ["owner", "technical_admin", "deo", "authority", "block_officer", "exam_superintendent", "puja_organizer"] },
];

export function getVisibleNavItems(role, customPermissions = null) {
  if (!role) return PORTAL_NAV_ITEMS;
  const r = String(role).toLowerCase();
  if (customPermissions && Array.isArray(customPermissions[r])) {
    const allowed = new Set(customPermissions[r]);
    return PORTAL_NAV_ITEMS.filter((item) => allowed.has(item.id));
  }
  return PORTAL_NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(r));
}

export function PortalSidebar({
  collapsed = false,
  onToggleCollapse,
  activeSection,
  onSelectSection,
  userRole,
  customPermissions = null,
}) {
  const { t } = useTranslation();
  const visibleItems = getVisibleNavItems(userRole, customPermissions);

  return (
    <aside
      className="ds-portal-sidebar"
      style={{
        width: collapsed ? 64 : 248,
        minWidth: collapsed ? 64 : 248,
        height: "100vh",
        background: "#101C2C",
        borderRight: "1px solid rgba(125, 162, 255, 0.16)",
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
          borderBottom: "1px solid rgba(126, 200, 192, 0.12)",
        }}
      >
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 18, color: "#7DA2FF" }} aria-hidden="true">◉</span>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: "#EEF2F5", letterSpacing: "0.04em" }}>
                DREAM SOLUTIONS
              </div>
              <div style={{ fontSize: 10, color: "#7DA2FF", fontWeight: 700, letterSpacing: "0.06em" }}>
                OPERATIONS PORTAL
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
            color: "rgba(214, 240, 237, 0.65)",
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
        {visibleItems.map((item) => {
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
                gap: 8,
                padding: collapsed ? "10px 0" : "8px 12px",
                borderRadius: "var(--radius-md)",
                background: isActive
                  ? "linear-gradient(90deg, rgba(31, 94, 255, 0.34), rgba(31, 94, 255, 0.14))"
                  : "transparent",
                color: isActive ? "#7DA2FF" : "rgba(238, 242, 245, 0.86)",
                border: isActive ? "1px solid rgba(125, 162, 255, 0.32)" : "1px solid transparent",
                fontWeight: isActive ? 600 : 500,
                fontSize: 13,
                cursor: "pointer",
                textAlign: "left",
                overflow: "hidden",
                boxSizing: "border-box",
                transition: "background var(--duration-hover) var(--ease-standard)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
                {!collapsed && (
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {label}
                  </span>
                )}
              </div>

              {!collapsed && (
                <kbd
                  style={{
                    fontSize: 10,
                    padding: "2px 6px",
                    borderRadius: "var(--radius-sm)",
                    background: "rgba(255, 255, 255, 0.06)",
                    border: "1px solid rgba(125, 162, 255, 0.2)",
                    color: isActive ? "#7DA2FF" : "rgba(238, 242, 245, 0.65)",
                    flexShrink: 0,
                    whiteSpace: "nowrap",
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
