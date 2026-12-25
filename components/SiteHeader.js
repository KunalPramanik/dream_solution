"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Icons } from "./UI";
import { CallbackModal } from "./CallbackModal";
import { ThemeSwitch } from "./ThemeSwitch";
import { useTranslation, SUPPORTED_LANGUAGES } from "../lib/i18n";

const NAV_LINKS = [
  { href: "/", key: "home", label: "Home" },
  { href: "/services", key: "services", label: "Services" },
  { href: "/cameras", key: "cameras", label: "Cameras" },
  { href: "/packages", key: "packages", label: "Plan my cameras" },
  { href: "/contact", key: "contact", label: "Contact" },
];

const MORE_LINKS = [
  { href: "/booking", label: "Book a visit" },
  { href: "/projects", label: "Projects" },
  { href: "/about", label: "About" },
  { href: "/live-feeds", label: "Live Feeds Demo" },
  { href: "/requests", label: "Requests & Repairs" },
  { href: "/clients", label: "Clients" },
  { href: "/why-us", label: "Why Us" },
  { href: "/overview", label: "Overview" },
  { href: "/verify/id", label: "Verify Staff ID" },
];

function isPortalPath(pathname) {
  return Boolean(
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login")
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const { language, setLanguage, t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const moreRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMoreOpen(false);
        if (menuOpen) {
          setMenuOpen(false);
          menuButtonRef.current?.focus?.();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!moreOpen) return;
    const onPointerDown = (event) => {
      if (!moreRef.current?.contains(event.target)) setMoreOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [moreOpen]);

  useEffect(() => {
    if (menuOpen) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }
  }, [menuOpen]);

  // Close the mobile drawer after navigating.
  useEffect(() => {
    setMenuOpen(false);
    setMoreOpen(false);
  }, [pathname]);

  if (isPortalPath(pathname)) return null;

  const isActive = (href) => pathname === href || (href !== "/" && pathname?.startsWith(`${href}/`));
  const moreActive = MORE_LINKS.some((item) => isActive(item.href));

  return (
    <>
      <nav
        role="navigation"
        aria-label="Main Navigation"
        className={`site-nav${scrolled ? " is-scrolled" : ""}`}
        data-scrolled={scrolled ? "true" : "false"}
      >
        <Link href="/" className="site-brand" aria-label="M/S Dream Solutions home">
          <span className="site-brand-mark" aria-hidden="true">
            <Image src="/logo.png" alt="" width={22} height={30} />
          </span>
          <span className="site-brand-text">
            <span className="site-brand-name">DREAM SOLUTIONS</span>
            <span className="site-brand-sub">OPTICAL SECURITY SYSTEMS</span>
          </span>
        </Link>

        <div className="desk-nav">
          <div className="desk-nav-links">
            {NAV_LINKS.map(({ href, key, label }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`ds-nav-link${active ? " is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <span>{t(`nav.${key}`) || label}</span>
                </Link>
              );
            })}
            <div className="ds-more-wrap" ref={moreRef}>
              <button
                type="button"
                className={`ds-nav-link ds-more-trigger${moreOpen ? " is-open" : ""}${moreActive ? " is-active" : ""}`}
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((value) => !value)}
              >
                <span>More</span>
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
              {moreOpen && (
                <div className="ds-more-menu" role="menu" aria-label="More pages">
                  {MORE_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      className={`ds-more-item${isActive(item.href) ? " is-active" : ""}`}
                      onClick={() => setMoreOpen(false)}
                    >
                      <span>{item.label}</span>
                      <span aria-hidden="true" className="ds-more-arrow">
                        &rarr;
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="desk-actions">
            <label className="ds-lang-field">
              <span className="sr-only">Language</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18" />
              </svg>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                aria-label="Select language"
                title="Select language"
              >
                {SUPPORTED_LANGUAGES.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.nativeName}
                  </option>
                ))}
              </select>
            </label>

            <ThemeSwitch variant="segmented" className="desk-theme-switch" />

            <button type="button" className="ds-header-action ds-header-callback" onClick={() => setCallbackOpen(true)}>
              <Icons.Phone width={15} height={15} />
              <span>{t("common.callBack") || "Call Back"}</span>
            </button>

            <a
              href="/go/whatsapp"
              target="_blank"
              rel="noopener noreferrer"
              className="ds-header-action ds-header-whatsapp"
              aria-label="Chat with Dream Solutions on WhatsApp"
            >
              <span>WhatsApp</span>
            </a>

            <Link href="/packages" className="ds-header-cta">
              <span>{t("common.bookNow") || "Book Now"}</span>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>

        <div className="mob-actions">
          <button
            type="button"
            className="mob-icon-btn mob-call-btn"
            onClick={() => setCallbackOpen(true)}
            aria-label="Request a call back"
            title="Request a call back"
          >
            <Icons.Phone width={17} height={17} />
          </button>
          <ThemeSwitch variant="compact" className="mob-theme-btn" />
          <button
            ref={menuButtonRef}
            type="button"
            className="mob-menu-btn mob-icon-btn"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-site-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? (
              <Icons.Close width={20} height={20} />
            ) : (
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="3" y1="7" x2="21" y2="7" />
                <line x1="3" y1="12" x2="17" y2="12" />
                <line x1="3" y1="17" x2="21" y2="17" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="mob-drawer-layer">
          <button
            type="button"
            className="mob-drawer-backdrop"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <div
            id="mobile-site-menu"
            className="mob-drawer-content"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            <div className="mob-drawer-head">
              <span className="site-brand">
                <span className="site-brand-mark" aria-hidden="true">
                  <Image src="/logo.png" alt="" width={22} height={30} />
                </span>
                <span className="site-brand-text">
                  <span className="site-brand-name">DREAM SOLUTIONS</span>
                  <span className="site-brand-sub">PRIVATE OPERATIONS</span>
                </span>
              </span>
              <button type="button" className="mob-icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <Icons.Close width={20} height={20} />
              </button>
            </div>

            <div className="mob-drawer-grid">
              {NAV_LINKS.map(({ href, key, label }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className={`mob-nav-link${active ? " is-active" : ""}`}
                    aria-current={active ? "page" : undefined}
                  >
                    <span>{t(`nav.${key}`) || label}</span>
                    <span aria-hidden="true">&rarr;</span>
                  </Link>
                );
              })}
            </div>

            <div className="mob-drawer-section-label">MORE FROM DREAM SOLUTIONS</div>
            <div className="mob-drawer-grid mob-drawer-grid--compact">
              {MORE_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`mob-nav-link mob-nav-link--compact${isActive(item.href) ? " is-active" : ""}`}
                >
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>

            <div className="mob-drawer-foot">
              <div className="mob-drawer-row">
                <label className="ds-lang-field ds-lang-field--wide">
                  <span className="sr-only">Language</span>
                  <select
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                    aria-label="Select language"
                  >
                    {SUPPORTED_LANGUAGES.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.nativeName}
                      </option>
                    ))}
                  </select>
                </label>
                <ThemeSwitch variant="segmented" />
              </div>
              <div className="mob-drawer-row mob-drawer-row--cta">
                <button
                  type="button"
                  className="ds-btn-glass"
                  onClick={() => {
                    setMenuOpen(false);
                    setCallbackOpen(true);
                  }}
                >
                  <Icons.Phone width={15} height={15} />
                  {t("common.callBack") || "Request a Call Back"}
                </button>
                <Link href="/packages" className="ds-btn-signal" onClick={() => setMenuOpen(false)}>
                  {t("common.bookNow") || "Book Now"}
                </Link>
              </div>
              <a
                href="/go/whatsapp"
                target="_blank"
                rel="noopener noreferrer"
                className="mob-whatsapp-link"
                onClick={() => setMenuOpen(false)}
              >
                WhatsApp our dispatch desk &rarr;
              </a>
            </div>
          </div>
        </div>
      )}

      <CallbackModal isOpen={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </>
  );
}
