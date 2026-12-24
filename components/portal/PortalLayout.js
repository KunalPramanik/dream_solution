"use client";
import React, { useState, useEffect } from "react";
import { PortalSidebar, PORTAL_NAV_ITEMS } from "./PortalSidebar";
import { PortalTopBar } from "./PortalTopBar";
import { PortalNavRibbon } from "./PortalNavRibbon";
import { Breadcrumb } from "../ui/NavigationControls";
import { CommandPalette } from "../ui/CommandPalette";
import { ToastProvider } from "../ui/Toast";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { portalFetch } from "../../lib/api/portal-client.js";
import dynamic from "next/dynamic";

const RouteSceneCanvas = dynamic(() => import("../3d/RouteSceneCanvas"), {
  ssr: false,
  loading: () => null,
});

export function PortalLayout({ user, onLogout, children, activeSection = "hub", onSelectSection }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [customPermissions, setCustomPermissions] = useState(null);
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [permDraft, setPermDraft] = useState(null);
  const [permSaving, setPermSaving] = useState(false);
  const [permError, setPermError] = useState("");

  const isAdmin = ["owner", "technical_admin"].includes(String(user?.role || "").toLowerCase());

  useEffect(() => {
    let active = true;
    portalFetch("/api/v1/auth/permissions")
      .then((res) => {
        if (active && res?.permissions) {
          setCustomPermissions(res.permissions);
          setPermDraft(res.permissions);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.role]);

  const toggleRoleSection = (roleKey, sectionId) => {
    if (!permDraft || roleKey === "owner") return;
    const current = new Set(permDraft[roleKey] || []);
    if (current.has(sectionId)) current.delete(sectionId);
    else current.add(sectionId);
    setPermDraft({ ...permDraft, [roleKey]: Array.from(current) });
  };

  const handleSavePermissions = async () => {
    if (!permDraft) return;
    setPermSaving(true);
    setPermError("");
    try {
      const res = await portalFetch("/api/v1/auth/permissions", {
        method: "POST",
        body: JSON.stringify({ permissions: permDraft }),
      });
      if (res?.permissions) {
        setCustomPermissions(res.permissions);
        setPermDraft(res.permissions);
      }
      setPermModalOpen(false);
    } catch (e) {
      setPermError(e.message || "Failed to save permissions. Please try again.");
    } finally {
      setPermSaving(false);
    }
  };

  // Global Ctrl+K shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const activeItem = PORTAL_NAV_ITEMS.find((it) => it.id === activeSection);
  const currentTitle =
    activeSection === "profile" ? "My Profile & Password" : activeItem ? activeItem.fallback : "Command Hub";

  const commandItems = PORTAL_NAV_ITEMS.map((item) => ({
    id: item.id,
    title: item.fallback,
    category: "Navigation",
    shortcut: item.shortcut,
    onSelect: () => onSelectSection && onSelectSection(item.id),
  }));

  return (
    <ToastProvider>
      <div
        className="ds-portal-root"
        style={{
          display: "flex",
          width: "100%",
          height: "100vh",
          overflow: "hidden",
          background: "var(--color-bg)",
          color: "var(--color-text)",
          fontFamily: "var(--font-sans)",
        }}
      >
        {/* Collapsible Left Sidebar (Desktop) */}
        <div className="ds-portal-sidebar-wrap">
          <PortalSidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            activeSection={activeSection}
            onSelectSection={onSelectSection}
            userRole={user?.role}
            customPermissions={customPermissions}
          />
        </div>

        {/* Main Work Area */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            height: "100vh",
            overflow: "hidden",
            minWidth: 0,
          }}
        >
          {/* Top Bar */}
          <PortalTopBar
            user={user}
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
            onOpenProfile={() => onSelectSection && onSelectSection("profile")}
            onLogout={onLogout}
          />

          {/* Quick Action Ribbon */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "var(--color-surface-2)",
              borderBottom: "1px solid var(--color-border-subtle)",
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <PortalNavRibbon
                activeSection={activeSection}
                onSelectSection={onSelectSection}
                userRole={user?.role}
                customPermissions={customPermissions}
              />
            </div>
            {isAdmin && (
              <div style={{ padding: "0 14px", flexShrink: 0 }}>
                <Button type="button" size="sm" variant="outline" onClick={() => setPermModalOpen(true)}>
                  Role Permissions
                </Button>
              </div>
            )}
          </div>

          {/* Page Body Viewport */}
          <main
            id="portal-main-content"
            className="ds-portal-main"
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "24px",
              maxWidth: 1440,
              width: "100%",
              margin: "0 auto",
            }}
          >
            <div key={activeSection} className="ds-route-enter">
              {activeSection === "hub" && (
                <div
                  className="ds-portal-surface"
                  style={{
                    borderRadius: 8,
                    padding: "14px 18px",
                    marginBottom: 18,
                    display: "grid",
                    gridTemplateColumns: "minmax(0, 1fr) 120px",
                    gap: 16,
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      className="ds-kicker"
                      style={{ margin: "0 0 4px", fontSize: 11, color: "var(--color-accent)" }}
                    >
                      OPERATIONS TELEMETRY
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "var(--color-text)" }}>
                      {user?.name || "Authorized Operator"} ·{" "}
                      {String(user?.role || "staff")
                        .replace(/_/g, " ")
                        .toUpperCase()}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginTop: 2 }}>
                      Live role-scoped workspace connected to encrypted session &amp; audit trail.
                    </div>
                  </div>
                  <div
                    style={{
                      borderRadius: 6,
                      background: "var(--color-bg)",
                      border: "1px solid var(--color-border-subtle)",
                      overflow: "hidden",
                    }}
                  >
                    <RouteSceneCanvas variant="portal" height={84} />
                  </div>
                </div>
              )}
              {children}
            </div>
          </main>

          {/* Phone Bottom Bar (shown < 768px per INSTRUCTIONS.md §9) */}
          <nav className="ds-portal-bottom-bar" aria-label="Mobile portal navigation">
            {[
              { id: "hub", label: "Today" },
              { id: "bookings", label: "Bookings" },
              { id: "stock", label: "Stock" },
              { id: "billing", label: "Billing" },
              { id: "audit", label: "Alerts" },
            ].map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection && onSelectSection(item.id)}
                  style={{
                    flex: 1,
                    minHeight: 44,
                    background: "transparent",
                    border: "none",
                    borderTop: isActive ? "2px solid var(--color-primary)" : "2px solid transparent",
                    color: isActive ? "var(--color-primary)" : "var(--color-text-muted)",
                    fontSize: 12,
                    fontWeight: isActive ? 700 : 500,
                    cursor: "pointer",
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Command Palette Modal */}
        <CommandPalette isOpen={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} items={commandItems} />

        {/* Role-Based Dashboard Permissions Modal */}
        <Modal
          isOpen={permModalOpen}
          onClose={() => setPermModalOpen(false)}
          title="Role-Based Dashboard Permissions"
          maxWidth={880}
        >
          {permDraft && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-muted)" }}>
                Configure which portal dashboard modules each role can view and access. Owner always retains full
                access.
              </p>
              {permError && (
                <div
                  role="alert"
                  style={{
                    padding: "8px 12px",
                    borderRadius: "var(--radius-md)",
                    background: "var(--color-danger-bg)",
                    color: "var(--color-danger)",
                    border: "1px solid var(--color-danger)",
                    fontSize: 13,
                  }}
                >
                  {permError}
                </div>
              )}
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, textAlign: "left" }}>
                  <thead>
                    <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
                      <th style={{ padding: "8px 10px", color: "var(--color-text-muted)" }}>Module</th>
                      {Object.keys(permDraft).map((r) => (
                        <th
                          key={r}
                          style={{
                            padding: "8px 8px",
                            textAlign: "center",
                            color: "var(--color-text)",
                            textTransform: "capitalize",
                          }}
                        >
                          {r.replace(/_/g, " ")}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PORTAL_NAV_ITEMS.map((nav) => (
                      <tr key={nav.id} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                        <td style={{ padding: "8px 10px", fontWeight: 600, color: "var(--color-text)" }}>
                          {nav.icon} {nav.fallback}
                        </td>
                        {Object.keys(permDraft).map((roleKey) => {
                          const checked = (permDraft[roleKey] || []).includes(nav.id);
                          return (
                            <td key={roleKey} style={{ padding: "8px 8px", textAlign: "center" }}>
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={roleKey === "owner"}
                                onChange={() => toggleRoleSection(roleKey, nav.id)}
                                style={{
                                  width: 16,
                                  height: 16,
                                  cursor: roleKey === "owner" ? "not-allowed" : "pointer",
                                }}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <Button type="button" variant="outline" onClick={() => setPermModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="button" variant="primary" disabled={permSaving} onClick={handleSavePermissions}>
                  {permSaving ? "Saving..." : "Save Permissions"}
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </ToastProvider>
  );
}

export default PortalLayout;
