"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslation } from "../../lib/i18n";
import {
  AlertTriangle,
  Boxes,
  Building2,
  CalendarCheck,
  Cctv,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  CreditCard,
  IndianRupee,
  Landmark,
  LayoutDashboard,
  Lock,
  MessageSquare,
  MonitorPlay,
  ReceiptIndianRupee,
  ScanLine,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  UserCog,
  Users,
} from "lucide-react";

const NAV_ICONS = {
  hub: LayoutDashboard,
  deployments: ClipboardList,
  manifest: ScanLine,
  stock: Boxes,
  loss: AlertTriangle,
  config: SlidersHorizontal,
  roster: Users,
  inquiries: MessageSquare,
  bookings: CalendarCheck,
  cameras: Cctv,
  rates: IndianRupee,
  billing: ReceiptIndianRupee,
  attendance: UserCheck,
  expenses: CreditCard,
  audit: ShieldCheck,
  tenants: Building2,
  delegates: UserCog,
  authority: Landmark,
  feeds: MonitorPlay,
  gate: Lock,
  profile: Settings,
};

export const PORTAL_NAV_ITEMS = [
  {
    id: "hub",
    labelKey: "portal.commandHub",
    fallback: "Command Hub",
    href: "/portal",
    shortcut: "Alt+1",
    icon: "01",
    roles: [
      "owner",
      "technical_admin",
      "stock_manager",
      "deo",
      "authority",
      "block_officer",
      "exam_superintendent",
      "puja_organizer",
      "technician",
    ],
  },
  {
    id: "deployments",
    labelKey: "portal.deployments",
    fallback: "Deployments",
    href: "/portal/deployments",
    shortcut: "F2",
    icon: "02",
    roles: ["owner", "technical_admin", "deo", "block_officer", "technician"],
  },
  {
    id: "manifest",
    labelKey: "portal.manifest",
    fallback: "Manifest & Scans",
    href: "/portal/manifest",
    shortcut: "F3",
    icon: "03",
    roles: ["owner", "technical_admin", "stock_manager", "technician"],
  },
  {
    id: "stock",
    labelKey: "portal.stock",
    fallback: "Stock & Assets",
    href: "/portal/stock",
    shortcut: "F4",
    icon: "04",
    roles: ["owner", "technical_admin", "stock_manager"],
  },
  {
    id: "loss",
    labelKey: "portal.loss",
    fallback: "Loss & Fault",
    href: "/portal/loss",
    shortcut: "Alt+4",
    icon: "18",
    roles: ["owner", "technical_admin", "stock_manager"],
  },
  {
    id: "config",
    labelKey: "portal.config",
    fallback: "Equipment Config",
    href: "/portal/config",
    shortcut: "Alt+5",
    icon: "19",
    roles: ["owner", "technical_admin", "stock_manager"],
  },
  {
    id: "roster",
    labelKey: "portal.roster",
    fallback: "Staff Roster",
    href: "/portal/roster",
    shortcut: "F5",
    icon: "05",
    roles: ["owner", "technical_admin"],
  },
  {
    id: "inquiries",
    labelKey: "portal.inquiries",
    fallback: "Inquiries",
    href: "/portal/inquiries",
    shortcut: "F6",
    icon: "06",
    roles: ["owner", "technical_admin", "stock_manager"],
  },
  {
    id: "bookings",
    labelKey: "portal.bookings",
    fallback: "Bookings",
    href: "/portal/bookings",
    shortcut: "F7",
    icon: "07",
    roles: ["owner", "technical_admin", "stock_manager"],
  },
  {
    id: "cameras",
    labelKey: "portal.cameras",
    fallback: "Cameras",
    href: "/portal/cameras",
    shortcut: "F13",
    icon: "08",
    roles: ["owner", "technical_admin", "stock_manager"],
  },
  {
    id: "rates",
    labelKey: "portal.rates",
    fallback: "Rates & Tariffs",
    href: "/portal/rates",
    shortcut: "F8",
    icon: "09",
    roles: ["owner", "technical_admin"],
  },
  {
    id: "billing",
    labelKey: "portal.billing",
    fallback: "Billing & GST",
    href: "/portal/billing",
    shortcut: "F9",
    icon: "10",
    roles: ["owner", "technical_admin"],
  },
  {
    id: "attendance",
    labelKey: "portal.attendance",
    fallback: "Attendance",
    href: "/portal/attendance",
    shortcut: "F10",
    icon: "11",
    roles: ["owner", "technical_admin", "technician"],
  },
  {
    id: "expenses",
    labelKey: "portal.expenses",
    fallback: "Expenses & Bills",
    href: "/portal/expenses",
    shortcut: "F12",
    icon: "12",
    roles: ["owner", "technical_admin", "technician"],
  },
  {
    id: "audit",
    labelKey: "portal.audit",
    fallback: "Audit Chain",
    href: "/portal/audit",
    shortcut: "F11",
    icon: "13",
    roles: ["owner", "technical_admin"],
  },
  {
    id: "tenants",
    labelKey: "portal.tenants",
    fallback: "Tenants & Plans",
    href: "/portal/tenants",
    shortcut: "Alt+6",
    icon: "14",
    roles: ["owner"],
  },
  {
    id: "delegates",
    labelKey: "portal.delegates",
    fallback: "Delegates",
    href: "/portal/delegates",
    shortcut: "Alt+7",
    icon: "15",
    roles: ["owner"],
  },
  {
    id: "authority",
    labelKey: "portal.authority",
    fallback: "Authority Observability",
    href: "/portal/authority",
    shortcut: "Alt+8",
    icon: "16",
    roles: ["owner", "technical_admin", "deo", "authority", "block_officer", "exam_superintendent", "puja_organizer"],
  },
  {
    id: "feeds",
    labelKey: "portal.feeds",
    fallback: "Live CCTV Feeds",
    href: "/portal/feeds",
    shortcut: "Alt+9",
    icon: "17",
    roles: ["owner", "technical_admin", "deo", "authority", "block_officer", "exam_superintendent", "puja_organizer"],
  },
  {
    id: "gate",
    labelKey: "portal.gate",
    fallback: "First-Login PIN Gate",
    href: "/portal/gate",
    shortcut: "Alt+G",
    icon: "20",
    roles: ["owner", "technical_admin"],
  },
  {
    id: "profile",
    labelKey: "portal.profile",
    fallback: "My Profile & Password",
    href: "/portal/profile",
    shortcut: "Alt+P",
    icon: "21",
    roles: [
      "owner",
      "technical_admin",
      "stock_manager",
      "deo",
      "authority",
      "block_officer",
      "exam_superintendent",
      "puja_organizer",
      "technician",
    ],
  },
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
        width: collapsed ? 68 : 332,
        minWidth: collapsed ? 68 : 332,
        height: "100dvh",
        background: "var(--color-surface)",
        borderRight: "1px solid var(--color-border-subtle)",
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
            <span style={{ display: "inline-flex", color: "var(--color-primary)" }} aria-hidden="true">
              <ShieldCheck size={18} strokeWidth={2} />
            </span>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--color-text)", letterSpacing: "0.07em" }}>
                DREAM SOLUTIONS
              </div>
              <div
                style={{
                  fontSize: 9.5,
                  color: "var(--color-primary)",
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  marginTop: 2,
                }}
              >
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
            color: "var(--color-text-muted)",
            cursor: "pointer",
            padding: 6,
            borderRadius: "var(--radius-sm)",
            fontSize: 16,
          }}
        >
          {collapsed ? <ChevronRight size={16} aria-hidden="true" /> : <ChevronLeft size={16} aria-hidden="true" />}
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
          const translated = t(item.labelKey);
          const label = translated === item.labelKey ? item.fallback : translated;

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
                gap: 6,
                padding: collapsed ? "10px 0" : "8px 10px",
                borderRadius: 12,
                background: isActive ? "var(--color-surface-2)" : "transparent",
                color: isActive ? "var(--color-primary)" : "var(--color-text)",
                border: isActive ? "1px solid var(--color-primary)" : "1px solid transparent",
                fontWeight: isActive ? 700 : 500,
                fontSize: 12.5,
                cursor: "pointer",
                textAlign: "left",
                overflow: "hidden",
                boxSizing: "border-box",
                transition: "background var(--duration-hover) var(--ease-standard)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flex: 1 }}>
                <span
                  aria-hidden="true"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: isActive ? "var(--color-primary)" : "var(--color-text-muted)",
                    flexShrink: 0,
                  }}
                >
                  {(() => {
                    const NavIcon = NAV_ICONS[item.id] || LayoutDashboard;
                    return <NavIcon size={16} strokeWidth={1.9} />;
                  })()}
                </span>
                {!collapsed && (
                  <span
                    style={{
                      overflow: "visible",
                      textOverflow: "clip",
                      whiteSpace: "normal",
                      lineHeight: 1.25,
                      minWidth: 0,
                      flex: 1,
                    }}
                  >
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
                    background: "var(--color-bg)",
                    border: "1px solid var(--color-border-subtle)",
                    color: isActive ? "var(--color-primary)" : "var(--color-text-muted)",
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
