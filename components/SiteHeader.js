"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Icons } from "./UI";
import { CallbackModal } from "./CallbackModal";
import { useTranslation, SUPPORTED_LANGUAGES } from "../lib/i18n";

const NAV_LINKS = [
  { href: "/", key: "home", label: "Home" },
  { href: "/services", key: "services", label: "Services" },
  { href: "/cameras", key: "cameras", label: "Cameras" },
  { href: "/packages", key: "packages", label: "Plan my cameras" },
  { href: "/booking", key: "booking", label: "Book a visit" },
  { href: "/contact", key: "contact", label: "Contact" },
];

const MORE_LINKS = [
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/live-feeds", label: "Live Feeds Demo" },
  { href: "/requests", label: "Requests & Repairs" },
  { href: "/clients", label: "Clients" },
  { href: "/why-us", label: "Why Us" },
  { href: "/overview", label: "Overview" },
  { href: "/verify/id", label: "Verify Staff ID" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [theme, setTheme] = useState("dark");
  const menuRef = useRef(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("theme") || window.localStorage.getItem("ds_theme") || "dark";
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    } catch (e) {}
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      window.localStorage.setItem("theme", next);
      window.localStorage.setItem("ds_theme", next);
      document.documentElement.setAttribute("data-theme", next);
    } catch (e) {}
  };

  // Close menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Portal views have their own dedicated topbar and shell (placed after all hooks)
  if (
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login")
  ) {
    return null;
  }

  return (
    <>
      <nav
        role="navigation"
        aria-label="Main Navigation"
        className="site-nav"
        style={{
          paddingTop: "max(10px, env(safe-area-inset-top))",
          paddingLeft: "max(var(--site-pad-x), env(safe-area-inset-left))",
          paddingRight: "max(var(--site-pad-x), env(safe-area-inset-right))",
          gap: "clamp(10px, 1.5vw, 24px)",
          alignItems: "center",
        }}
      >
        <Link
          href="/"
          className="logo"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            flexShrink: 1,
            minWidth: 0,
            overflow: "hidden",
            marginRight: "auto",
            textDecoration: "none",
          }}
        >
          <Image
            src="/logo.png"
            alt="Dream Solutions Logo"
            width={24}
            height={32}
            style={{ objectFit: "contain", verticalAlign: "middle", flexShrink: 0 }}
          />
          <span
            style={{
              letterSpacing: "0.04em",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              fontSize: "clamp(12px, 3.6vw, 15px)",
            }}
          >
            DREAM SOLUTIONS
          </span>
        </Link>

        {/* Desktop Links with Glassmorphism 3D Pills */}
        <div
          className="desk-nav"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexShrink: 0,
            whiteSpace: "nowrap",
            wordBreak: "keep-all",
          }}
        >
          {NAV_LINKS.map(({ href, key, label }) => {
            const isActive = pathname === href;
            const displayLabel = t(`nav.${key}`) || label;
            return (
              <Link
                key={href}
                href={href}
                className={isActive ? "active-nav" : ""}
                style={{
                  color: isActive ? "var(--color-primary)" : "var(--color-text-muted)",
                  background: "transparent",
                  border: "1px solid transparent",
                  padding: "8px 10px",
                  borderRadius: "8px",
                  fontWeight: isActive ? "600" : "500",
                  fontSize: 13,
                  transition: "color 0.2s ease",
                  whiteSpace: "nowrap",
                  wordBreak: "keep-all",
                  flexShrink: 0,
                  minWidth: "max-content",
                  display: "inline-flex",
                  alignItems: "center",
                  lineHeight: 1.2,
                }}
              >
                <span style={{ whiteSpace: "nowrap", wordBreak: "keep-all", flexShrink: 0, minWidth: "max-content" }}>
                  {displayLabel}
                </span>
              </Link>
            );
          })}

          {/* More Dropdown (Figma Node 3:3442) */}
          <div style={{ position: "relative", display: "inline-flex" }}>
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              style={{
                background: "transparent",
                border: "none",
                color: moreOpen ? "var(--color-primary)" : "var(--color-text-muted)",
                padding: "8px 10px",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                minHeight: 40,
              }}
            >
              <span>More ▾</span>
            </button>
            {moreOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  left: 0,
                  minWidth: 200,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border-subtle)",
                  borderRadius: 14,
                  padding: 8,
                  boxShadow: "var(--shadow-3)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                  zIndex: 120,
                }}
              >
                {MORE_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    style={{
                      padding: "10px 12px",
                      borderRadius: 8,
                      fontSize: 13,
                      fontWeight: pathname === item.href ? 600 : 500,
                      color: pathname === item.href ? "var(--color-primary)" : "var(--color-text)",
                      textDecoration: "none",
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Public Website Language Switcher */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select Language / ভাষা / भाषा"
            title="Select Language / ভাষা নির্বাচন / भाषा चुनें"
            style={{
              background: "var(--card-solid)",
              border: "1px solid var(--line)",
              color: "var(--fg)",
              padding: "8px 10px",
              borderRadius: "6px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              fontSize: 12,
              fontWeight: 700,
              minHeight: 40,
              margin: "0 0 0 6px",
              boxShadow: "var(--shadow)",
              whiteSpace: "nowrap",
              wordBreak: "keep-all",
              flexShrink: 0,
              minWidth: "max-content",
              lineHeight: 1,
              outline: "none",
            }}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option
                key={l.code}
                value={l.code}
                style={{ background: "var(--color-surface, #1e293b)", color: "var(--color-text, #ffffff)" }}
              >
                {l.nativeName}
              </option>
            ))}
          </select>

          {/* Public Website Theme Toggle */}
          <button
            type="button"
            className="theme-btn"
            onClick={toggleTheme}
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            aria-label={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            style={{
              background: "var(--card-solid)",
              border: "1px solid var(--line)",
              color: "var(--fg)",
              padding: "8px 10px",
              borderRadius: "6px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              minHeight: 40,
              margin: "0 0 0 8px",
              boxShadow: "var(--shadow)",
              whiteSpace: "nowrap",
              wordBreak: "keep-all",
              flexShrink: 0,
              minWidth: "max-content",
              lineHeight: 1,
            }}
          >
            {theme === "dark" ? (
              <>
                <svg
                  width={14}
                  height={14}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#ff9f1c"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
                <span style={{ whiteSpace: "nowrap", wordBreak: "keep-all", minWidth: "max-content" }}>Light</span>
              </>
            ) : (
              <>
                <svg
                  width={14}
                  height={14}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--a)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
                <span style={{ whiteSpace: "nowrap", wordBreak: "keep-all", minWidth: "max-content" }}>Dark</span>
              </>
            )}
          </button>

          {/* Secondary CTA: Direct Call Back Modal Trigger */}
          <button
            type="button"
            className="btn o call-btn"
            onClick={() => setCallbackOpen(true)}
            style={{
              padding: "8px 12px",
              fontSize: 13,
              margin: "0 0 0 6px",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              minHeight: 44,
              borderRadius: "6px",
              boxShadow: "var(--shadow-1)",
              whiteSpace: "nowrap",
              wordBreak: "keep-all",
              flexShrink: 0,
              minWidth: "max-content",
              lineHeight: 1,
            }}
          >
            <Icons.Phone width={14} height={14} />
            <span style={{ whiteSpace: "nowrap", wordBreak: "keep-all", minWidth: "max-content" }}>
              {t("common.callBack") || "Call Back"}
            </span>
          </button>

          {/* WhatsApp CTA (server-side number via /go/whatsapp) */}
          <a
            href="/go/whatsapp"
            target="_blank"
            rel="noopener noreferrer"
            className="btn o"
            aria-label="Chat on WhatsApp"
            style={{
              padding: "8px 12px",
              fontSize: 13,
              margin: "0 0 0 6px",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              minHeight: 44,
              borderRadius: "6px",
              whiteSpace: "nowrap",
              wordBreak: "keep-all",
              flexShrink: 0,
              minWidth: "max-content",
              lineHeight: 1,
              textDecoration: "none",
            }}
          >
            <span>WhatsApp</span>
          </a>

          {/* Primary CTA: Book Now / Instant Estimate */}
          <Link
            href="/packages"
            className="ds-btn-signal"
            style={{
              padding: "8px 16px",
              fontSize: 13,
              margin: "0 0 0 6px",
              minHeight: 40,
              display: "inline-flex",
              alignItems: "center",
              borderRadius: "8px",
              whiteSpace: "nowrap",
              wordBreak: "keep-all",
              flexShrink: 0,
              minWidth: "max-content",
              lineHeight: 1,
            }}
          >
            <span style={{ whiteSpace: "nowrap", wordBreak: "keep-all", minWidth: "max-content" }}>
              {t("common.bookNow") || "Book Now"}
            </span>
          </Link>
        </div>

        {/* Mobile Actions: Call Back, Theme Switcher & Hamburger Button */}
        <div className="mob-actions" style={{ display: "none", alignItems: "center", gap: 6, flexShrink: 0 }}>
          {/* Mobile Language Switcher */}
          <select
            className="mob-lang-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select Language / ভাষা / भाषा"
            title="Language / ভাষা / भाषा"
            style={{
              background: "var(--card-solid)",
              border: "1px solid var(--line)",
              color: "var(--fg)",
              padding: "6px 4px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: 11,
              fontWeight: 700,
              minHeight: 40,
              outline: "none",
              flexShrink: 0,
            }}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option
                key={l.code}
                value={l.code}
                style={{ background: "var(--color-surface, #1e293b)", color: "var(--color-text, #ffffff)" }}
              >
                {l.nativeName}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="mob-call-btn"
            onClick={() => setCallbackOpen(true)}
            aria-label="Request a Call Back"
            title="Request a Call Back"
            style={{
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-primary)",
              color: "var(--color-primary)",
              padding: "8px 10px",
              borderRadius: "var(--radius-md, 8px)",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              minHeight: 40,
              flexShrink: 0,
              whiteSpace: "nowrap",
            }}
          >
            <Icons.Phone width={14} height={14} />
            <span className="mob-call-label">{t("common.callBack") || "Call"}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            aria-label={`Switch to ${theme === "dark" ? "Light" : "Dark"} Mode`}
            style={{
              background: "var(--card-solid)",
              border: "1px solid var(--line)",
              color: "var(--fg)",
              padding: "8px 10px",
              borderRadius: "6px",
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minWidth: 40,
              minHeight: 40,
              flexShrink: 0,
            }}
          >
            {theme === "dark" ? (
              <svg
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ff9f1c"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg
                width={16}
                height={16}
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--a)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            className="mob-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            style={{
              background: "transparent",
              border: "1px solid var(--line)",
              color: "var(--fg)",
              padding: 10,
              minWidth: 44,
              minHeight: 44,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              borderRadius: "6px",
              flexShrink: 0,
            }}
          >
            {menuOpen ? (
              <Icons.Close />
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Overlay */}
      {menuOpen && (
        <div
          className="mob-drawer-backdrop"
          onClick={() => setMenuOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(6, 20, 31, 0.65)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            zIndex: 999,
          }}
        >
          <div
            ref={menuRef}
            className="mob-drawer-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: "82vw",
              maxWidth: 340,
              background: "var(--bg)",
              borderLeft: "1px solid var(--line)",
              padding: "max(24px, env(safe-area-inset-top)) 24px 24px",
              display: "flex",
              flexDirection: "column",
              zIndex: 1000,
              overflowY: "auto",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <span className="logo" style={{ fontSize: 16 }}>
                DREAM SOLUTIONS
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
                style={{
                  background: "transparent",
                  border: "none",
                  color: "var(--fg)",
                  minWidth: 44,
                  minHeight: 44,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icons.Close />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {NAV_LINKS.map(({ href, key, label }) => {
                const isActive = pathname === href;
                const displayLabel = t(`nav.${key}`) || label;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    style={{
                      padding: "14px 16px",
                      fontSize: 16,
                      fontWeight: isActive ? "700" : "500",
                      color: isActive ? "var(--a)" : "var(--fg)",
                      background: isActive ? "rgba(0, 229, 255, 0.08)" : "transparent",
                      borderLeft: isActive ? "3px solid var(--a)" : "3px solid transparent",
                      textDecoration: "none",
                      minHeight: 44,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {displayLabel}
                  </Link>
                );
              })}
            </div>

            <div
              style={{
                marginTop: "auto",
                paddingTop: 24,
                borderTop: "1px solid var(--line)",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <button
                type="button"
                className="btn o"
                onClick={() => {
                  setMenuOpen(false);
                  setCallbackOpen(true);
                }}
                style={{
                  width: "100%",
                  minHeight: 44,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <Icons.Phone /> {t("common.callBack") || "Request a Call Back"}
              </button>

              <a
                href="/go/whatsapp"
                target="_blank"
                rel="noopener noreferrer"
                className="btn o"
                onClick={() => setMenuOpen(false)}
                style={{
                  width: "100%",
                  minHeight: 44,
                  textAlign: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textDecoration: "none",
                }}
              >
                WhatsApp
              </a>

              <Link
                href="/packages"
                className="btn"
                onClick={() => setMenuOpen(false)}
                style={{
                  width: "100%",
                  minHeight: 44,
                  textAlign: "center",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {t("common.bookNow") || "Book Now"}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Call Back Modal */}
      <CallbackModal isOpen={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </>
  );
}
