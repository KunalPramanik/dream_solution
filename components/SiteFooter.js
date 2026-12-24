"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { CO } from "../lib/data";
import { Icons } from "./UI";
import { CallbackModal } from "./CallbackModal";
import { useTranslation } from "../lib/i18n";

export default function SiteFooter() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const [callbackOpen, setCallbackOpen] = useState(false);
  const currentYear = new Date().getFullYear();

  // Portal views have their own shell and never render public footer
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
      <footer
        role="contentinfo"
        className="site-footer"
        style={{
          background: "var(--color-bg)",
          borderTop: "1px solid var(--color-border-subtle)",
          paddingTop: "clamp(24px, 3vw, 36px)",
          paddingBottom: "max(24px, env(safe-area-inset-bottom))",
          paddingLeft: "max(var(--site-pad-x), env(safe-area-inset-left))",
          paddingRight: "max(var(--site-pad-x), env(safe-area-inset-right))",
          display: "block",
        }}
      >
        {/* Compact CTA Strip */}
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto 24px",
            paddingBottom: 20,
            borderBottom: "1px solid var(--color-border-subtle)",
            display: "flex",
            flexWrap: "wrap",
            gap: 16,
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "clamp(20px, 2.4vw, 28px)",
              fontWeight: 600,
              textTransform: "none",
              color: "var(--color-text)",
              lineHeight: 1.2,
            }}
          >
            {t("footer.ctaHeading")}
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              className="ds-btn-signal"
              style={{ minHeight: 40, padding: "0 16px", fontSize: 13 }}
              onClick={() => setCallbackOpen(true)}
            >
              <Icons.Phone width={15} height={15} /> {t("footer.ctaButton")} ↗
            </button>
            <a
              className="ds-btn-glass"
              style={{ minHeight: 40, padding: "0 14px", fontSize: 13 }}
              href="/go/whatsapp?topic=general"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icons.WhatsApp width={15} height={15} /> WhatsApp
            </a>
          </div>
        </div>

        {/* Compact 3-Column Footer Grid */}
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 24,
          }}
        >
          {/* Column 1: Enterprise Identity */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <h4 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, fontSize: 15 }}>
              <Image src="/logo.png" alt="" width={16} height={22} style={{ verticalAlign: "middle" }} />
              {CO.name}
            </h4>
            <p style={{ margin: 0, lineHeight: 1.45, color: "var(--color-text)", fontSize: 13 }}>
              <b>{CO.owner}</b> · {CO.address}
            </p>
            <div style={{ fontSize: 12, color: "var(--color-text-muted)", lineHeight: 1.4 }}>
              <strong style={{ color: "var(--color-primary)" }}>Coverage:</strong> {CO.area}
            </div>
            <a
              href={"mailto:" + CO.email}
              className="footer-link-active"
              style={{
                color: "var(--color-primary)",
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
                width: "fit-content",
              }}
            >
              {CO.email}
            </a>
          </div>

          {/* Column 2: Solutions & Catalog */}
          <div>
            <h4 style={{ margin: "0 0 10px", fontSize: 12, letterSpacing: "0.08em" }}>SOLUTIONS</h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px" }}>
              <Link href="/services" className="footer-nav-link">
                All Services
              </Link>
              <Link href="/cameras" className="footer-nav-link">
                Cameras
              </Link>
              <Link href="/packages" className="footer-nav-link">
                Packages
              </Link>
              <Link href="/booking" className="footer-nav-link">
                Online Booking
              </Link>
              <Link href="/home-security" className="footer-nav-link">
                Home Security
              </Link>
              <Link href="/business-security" className="footer-nav-link">
                Business CCTV
              </Link>
              <Link href="/election-cctv" className="footer-nav-link">
                Election &amp; Exam
              </Link>
              <Link href="/it-rental" className="footer-nav-link">
                IT Rental
              </Link>
            </div>
          </div>

          {/* Column 3: Company & Policies */}
          <div>
            <h4 style={{ margin: "0 0 10px", fontSize: 12, letterSpacing: "0.08em" }}>COMPANY &amp; LEGAL</h4>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 12px" }}>
              <Link href="/about" className="footer-nav-link">
                About Us
              </Link>
              <Link href="/why-us" className="footer-nav-link">
                Why Us
              </Link>
              <Link href="/service-areas" className="footer-nav-link">
                Service Areas
              </Link>
              <Link href="/faq" className="footer-nav-link">
                FAQ
              </Link>
              <Link href="/projects" className="footer-nav-link">
                Projects
              </Link>
              <Link href="/contact" className="footer-nav-link">
                Contact
              </Link>
              <Link href="/service-policy" className="footer-nav-link">
                Service Policy
              </Link>
              <Link href="/rental-policy" className="footer-nav-link">
                Rental Policy
              </Link>
              <Link href="/privacy" className="footer-nav-link">
                Privacy
              </Link>
              <Link href="/terms" className="footer-nav-link">
                Terms
              </Link>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div
            style={{
              gridColumn: "1/-1",
              borderTop: "1px solid var(--color-border-subtle)",
              paddingTop: 14,
              marginTop: 4,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
              fontSize: 12,
              color: "var(--color-text-muted)",
            }}
          >
            <span>
              &copy; {currentYear} {CO.name} · Purba Bardhaman, West Bengal
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <span>
                Proprietor: <b>{CO.owner}</b>
              </span>
              {pathname === "/" && (
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("ds:replay-intro"))}
                  style={{
                    background: "transparent",
                    border: "1px solid var(--color-border-subtle)",
                    borderRadius: 6,
                    color: "var(--color-text)",
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "3px 9px",
                    cursor: "pointer",
                  }}
                >
                  Replay 3D Intro
                </button>
              )}
            </span>
          </div>
        </div>
      </footer>

      <CallbackModal isOpen={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </>
  );
}
