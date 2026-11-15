"use client";
import React, { useState, useEffect } from "react";
import { PortalSidebar, PORTAL_NAV_ITEMS } from "./PortalSidebar";
import { PortalTopBar } from "./PortalTopBar";
import { PortalNavRibbon } from "./PortalNavRibbon";
import { Breadcrumb } from "../ui/NavigationControls";
import { CommandPalette } from "../ui/CommandPalette";
import { ToastProvider } from "../ui/Toast";

export function PortalLayout({
  user,
  onLogout,
  children,
  activeSection = "hub",
  onSelectSection,
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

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
  const currentTitle = activeItem ? activeItem.fallback : "Command Hub";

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
        {/* Collapsible Left Sidebar */}
        <PortalSidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          activeSection={activeSection}
          onSelectSection={onSelectSection}
        />

        {/* Main Work Area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden", minWidth: 0 }}>
          {/* Top Bar */}
          <PortalTopBar
            user={user}
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
            onLogout={onLogout}
          />

          {/* Quick Action Ribbon */}
          <PortalNavRibbon
            activeSection={activeSection}
            onSelectSection={onSelectSection}
          />

          {/* Breadcrumb Header */}
          <div
            style={{
              padding: "10px 24px",
              background: "var(--color-surface)",
              borderBottom: "1px solid var(--color-border-subtle)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Breadcrumb
              items={[
                { label: "Dream Solutions" },
                { label: "Console" },
                { label: currentTitle },
              ]}
            />
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "var(--color-success)",
                background: "var(--color-success-bg)",
                padding: "2px 8px",
                borderRadius: "var(--radius-full)",
              }}
            >
              ● SECURE SESSION ACTIVE
            </span>
          </div>

          {/* Page Body Viewport */}
          <main
            id="portal-main-content"
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "24px",
              maxWidth: 1440,
              width: "100%",
              margin: "0 auto",
            }}
          >
            {children}
          </main>
        </div>

        {/* Command Palette Modal */}
        <CommandPalette
          isOpen={commandPaletteOpen}
          onClose={() => setCommandPaletteOpen(false)}
          items={commandItems}
        />
      </div>
    </ToastProvider>
  );
}

export default PortalLayout;
