"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { CO } from "../lib/data";
import { Icons } from "./UI";
import { CallbackModal } from "./CallbackModal";
import { useTranslation } from "../lib/i18n";

const SOLUTION_LINKS = [
  { href: "/services", label: "All Services" },
  { href: "/cameras", label: "Cameras" },
  { href: "/packages", label: "Packages" },
  { href: "/booking", label: "Online Booking" },
  { href: "/home-security", label: "Home Security" },
  { href: "/business-security", label: "Business CCTV" },
  { href: "/election-cctv", label: "Election & Exam" },
  { href: "/it-rental", label: "IT Rental" },
];

const COMPANY_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/why-us", label: "Why Us" },
  { href: "/service-areas", label: "Service Areas" },
  { href: "/faq", label: "FAQ" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

const LEGAL_LINKS = [
  { href: "/service-policy", label: "Service Policy" },
  { href: "/rental-policy", label: "Rental Policy" },
  { href: "/fire-safety-policy", label: "Fire Safety Policy" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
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

export default function SiteFooter() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const [callbackOpen, setCallbackOpen] = useState(false);
  const currentYear = new Date().getFullYear();

  if (isPortalPath(pathname)) return null;

  return (
    <>
      <footer role="contentinfo" className="site-footer">
        <div className="site-footer-inner">
          <div className="footer-cta-band">
            <div className="footer-cta-copy">
              <p className="footer-cta-kicker">READY WHEN YOUR SITE IS</p>
              <h2>{t("footer.ctaHeading") || "Let's put your site in focus."}</h2>
              <p className="footer-cta-sub">
                Site surveys, system design and field deployment — one accountable team from first call to final
                handover.
              </p>
            </div>
            <div className="footer-cta-actions">
              <button type="button" className="ds-btn-signal" onClick={() => setCallbackOpen(true)}>
                <Icons.Phone width={15} height={15} />
                {t("footer.ctaButton") || "Request a Call Back"}
              </button>
              <a className="ds-btn-glass" href="/go/whatsapp?topic=general" target="_blank" rel="noopener noreferrer">
                <Icons.WhatsApp width={15} height={15} />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="footer-grid">
            <div className="footer-brand-col">
              <div className="footer-brand-lockup">
                <span className="footer-logo-mark">
                  <Image src="/logo.png" alt="" width={26} height={36} />
                </span>
                <div>
                  <div className="footer-brand-name">{CO.name}</div>
                  <div className="footer-brand-sub">OPTICAL SECURITY &amp; IT RENTALS</div>
                </div>
              </div>
              <p className="footer-address">
                <b>{CO.owner}</b>, {CO.title}
                <br />
                {CO.address}
              </p>
              <p className="footer-coverage">
                <span>Coverage</span>
                {CO.area}
              </p>
              <a className="footer-email" href={`mailto:${CO.email}`}>
                {CO.email}
              </a>
              <div className="footer-badges">
                <span>CP Plus</span>
                <span>TrueView</span>
                <span>NexusView</span>
                <span>GST Billing</span>
              </div>
            </div>

            <div className="footer-link-col">
              <h3>Solutions</h3>
              <div className="footer-link-grid">
                {SOLUTION_LINKS.map((item) => (
                  <Link key={item.href} href={item.href} className="footer-nav-link">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="footer-link-col">
              <h3>Company</h3>
              <div className="footer-link-grid">
                {COMPANY_LINKS.map((item) => (
                  <Link key={item.href} href={item.href} className="footer-nav-link">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="footer-link-col">
              <h3>Policies &amp; Trust</h3>
              <div className="footer-link-grid">
                {LEGAL_LINKS.map((item) => (
                  <Link key={item.href} href={item.href} className="footer-nav-link">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="footer-bottom-bar">
            <span>
              &copy; {currentYear} {CO.name} — Purba Bardhaman, West Bengal
            </span>
            <span className="footer-bottom-meta">
              <span>
                Proprietor: <b>{CO.owner}</b>
              </span>
              {pathname === "/" && (
                <button
                  type="button"
                  className="footer-replay-btn"
                  onClick={() => window.dispatchEvent(new Event("ds:replay-intro"))}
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
