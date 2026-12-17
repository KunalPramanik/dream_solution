"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { CO, ALL_PAGES, POLICY_LINKS, SERVICES } from "../lib/data";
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
          paddingTop: "clamp(48px, 6vw, 80px)",
          paddingBottom: "max(48px, env(safe-area-inset-bottom))",
          paddingLeft: "max(var(--site-pad-x), env(safe-area-inset-left))",
          paddingRight: "max(var(--site-pad-x), env(safe-area-inset-right))",
          display: "block",
        }}
      >
        {/* Figma Public Footer CTA Banner (Node 3:3598) */}
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto 40px",
            paddingBottom: 36,
            borderBottom: "1px solid var(--color-border-subtle)",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            alignItems: "flex-start",
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "clamp(28px, 3.6vw, 44px)",
              fontWeight: 600,
              textTransform: "none",
              color: "var(--color-text)",
              lineHeight: 1.2,
            }}
          >
            {t("footer.ctaHeading")}
          </h2>
          <button
            type="button"
            className="ds-btn-signal"
            onClick={() => setCallbackOpen(true)}
          >
            {t("footer.ctaButton")} ↗
          </button>
        </div>

        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 28,
          }}
        >
        {/* Column 1: Company Info & Registered Identity */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h4 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, fontSize: 16 }}>
            <Image src="/logo.png" alt="" width={18} height={24} style={{ verticalAlign: "middle" }} />
            {CO.name}
          </h4>
          <p style={{ margin: 0, lineHeight: 1.5, color: "var(--fg)", fontSize: 14 }}>
            <b>{CO.owner}</b>, {CO.title}
            <br />
            {CO.address}
          </p>
          <div style={{ fontSize: 12, color: "var(--mut)", lineHeight: 1.5 }}>
            <span style={{ color: "var(--a)", fontWeight: 600 }}>Coverage:</span> {CO.area}
          </div>
          <div style={{ marginTop: 4 }}>
            <a
              href={"mailto:" + CO.email}
              className="footer-link-active"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "var(--a)",
                fontSize: 13,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              ✉ {CO.email}
            </a>
          </div>
          <div
            style={{
              marginTop: 6,
              display: "inline-block",
              width: "fit-content",
              padding: "4px 10px",
              background: "rgba(0, 229, 255, 0.06)",
              border: "1px solid rgba(0, 229, 255, 0.2)",
              borderRadius: 3,
              fontSize: 11,
              color: "var(--a)",
              fontWeight: 600,
              fontFamily: "ui-monospace, monospace",
            }}
          >
            REGISTERED ENTERPRISE · WEST BENGAL
          </div>
        </div>

        {/* Column 2: Solutions & Hardware Services */}
        <div>
          <h4>SOLUTIONS &amp; SYSTEMS</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <Link href="/services#election-surveillance" className="footer-nav-link">
              Election Surveillance &amp; Webcasting
            </Link>
            <Link href="/services#exam-surveillance" className="footer-nav-link">
              Board &amp; University Exam CCTV
            </Link>
            <Link href="/services#camera-rental" className="footer-nav-link">
              Camera &amp; CCTV Rental (Daily/Monthly)
            </Link>
            <Link href="/services#factory-industrial" className="footer-nav-link">
              Factory &amp; Industrial Installation
            </Link>
            <Link href="/services#home-installation" className="footer-nav-link">
              Home &amp; Residential Security
            </Link>
            <Link href="/services#fire-alarm-safety" className="footer-nav-link">
              Fire Alarms &amp; Smoke Detectors (Sale/Rent)
            </Link>
            <Link href="/services#naka-police-checkpost" className="footer-nav-link">
              Highway Naka &amp; ANPR Checkposts
            </Link>
            <Link href="/services#it-rental" className="footer-nav-link">
              IT Hardware Rental (Laptops/Desktops)
            </Link>
            <Link href="/services#cctv-repair-maintenance" className="footer-nav-link">
              CCTV Repair, AMC &amp; Overhauls
            </Link>
          </div>
        </div>

        {/* Column 3: Navigation & Legal Policies */}
        <div>
          <h4>PAGES &amp; POLICIES</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <Link href="/" className="footer-nav-link">
              Home
            </Link>
            <Link href="/packages" className="footer-nav-link">
              Packages &amp; Cost Estimator
            </Link>
            <Link href="/booking" className="footer-nav-link">
              Online Booking
            </Link>
            <Link href="/live-feeds" className="footer-nav-link">
              Live Surveillance Feeds
            </Link>
            <Link href="/projects" className="footer-nav-link">
              Projects &amp; Case Studies
            </Link>
            <Link href="/service-policy" className="footer-nav-link">
              CCTV &amp; IT Service Policy (SLA)
            </Link>
            <Link href="/fire-safety-policy" className="footer-nav-link">
              Fire &amp; Life Safety Policy
            </Link>
            <Link href="/rental-policy" className="footer-nav-link">
              Rental, Deposit &amp; Refund Policy
            </Link>
            <Link href="/terms" className="footer-nav-link">
              Terms of Service
            </Link>
            <Link href="/privacy" className="footer-nav-link">
              Privacy Policy
            </Link>
          </div>
        </div>

        {/* Column 4: Direct Owner Contact & Urgent Deployment */}
        <div>
          <h4>CONNECT DIRECTLY</h4>
          <p style={{ fontSize: 13, margin: "0 0 14px", color: "var(--mut)", lineHeight: 1.5 }}>
            Need immediate deployment or emergency camera/fire alarm setup? Request a call back or reach us on WhatsApp.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 300 }}>
            <button
              type="button"
              className="btn o"
              onClick={() => setCallbackOpen(true)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                minHeight: 44,
                width: "100%",
                margin: 0,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.04em",
              }}
            >
              <Icons.Phone width={16} height={16} /> Request a Call Back
            </button>

            <a
              className="btn wa"
              href="/go/whatsapp?topic=general"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                minHeight: 44,
                width: "100%",
                margin: 0,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.04em",
              }}
            >
              <Icons.WhatsApp width={16} height={16} /> Chat on WhatsApp
            </a>
          </div>

          <div
            style={{
              marginTop: 18,
              padding: "10px 12px",
              background: "var(--card-solid)",
              border: "1px solid var(--line)",
              borderRadius: 6,
              fontSize: 11,
              color: "var(--mut)",
              lineHeight: 1.5,
              boxShadow: "var(--shadow)",
            }}
          >
            <b>[PRIVACY ASSURED]</b> Owner mobile number is routed through secure server gateways and callback scheduling.
          </div>
        </div>

        {/* Bottom Symmetrical Copyright Bar */}
        <div
          style={{
            gridColumn: "1/-1",
            borderTop: "1px solid var(--line)",
            paddingTop: 20,
            marginTop: 14,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 12,
            color: "var(--mut)",
          }}
        >
          <span>
            &copy; {currentYear} {CO.name}. All rights reserved. Registered Enterprise, Purba Bardhaman, West Bengal.
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <span>Proprietor: <b>{CO.owner}</b></span>
            <span>•</span>
            <span>Surveillance, Fire Safety &amp; IT Systems</span>
            {pathname === "/" && (
              <>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new Event("ds:replay-intro"))}
                  style={{
                    background: "transparent",
                    border: "1px solid var(--color-border-subtle)",
                    borderRadius: 6,
                    color: "var(--color-text)",
                    fontSize: 12,
                    fontWeight: 600,
                    padding: "4px 10px",
                    cursor: "pointer",
                  }}
                >
                  Replay 3D Intro
                </button>
              </>
            )}
          </span>
        </div>
        </div>
      </footer>

      {/* Reusable Call Back Modal */}
      <CallbackModal isOpen={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </>
  );
}
