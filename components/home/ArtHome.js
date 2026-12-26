"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

const HeroSpatialCarousel3D = dynamic(() => import("../3d/HeroSpatialCarousel3D"), {
  ssr: false,
  loading: () => <div className="art-hero-canvas" aria-label="Loading camera visual" />,
});

const SOLUTIONS = [
  ["Residential CCTV", "Discreet protection for gates, homes and apartments", "/home-security", "01"],
  ["Business Security", "Retail, offices and industrial coverage", "/business-security", "02"],
  ["Election & Exams", "Rapid temporary surveillance and webcasting", "/election-cctv", "03"],
  ["Camera Catalogue", "Verified hardware and supplier specifications", "/cameras", "04"],
  ["IT & Control Rooms", "Workstations, displays, networking and UPS", "/it-rental", "05"],
  ["Site Packages", "Configure channels, storage and backup", "/packages", "06"],
];

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12 2.5 2.5L16.5 9" />
  </svg>
);

const SolutionIcon = ({ index }) => (
  <span className="art-solution-icon" aria-hidden="true">
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {index === "01" && (
        <>
          <path d="M3 11l9-7 9 7" />
          <path d="M5 10v9h14v-9" />
          <circle cx="12" cy="14" r="2" />
        </>
      )}
      {index === "02" && (
        <>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 7h8M8 11h8M8 15h5" />
        </>
      )}
      {index === "03" && (
        <>
          <rect x="3" y="5" width="18" height="13" rx="2" />
          <path d="m8 21 4-3 4 3M12 5V2" />
          <circle cx="12" cy="11.5" r="2" />
        </>
      )}
      {index === "04" && (
        <>
          <path d="M4 9h16v10H4z" />
          <path d="M8 5h8l2 4H6l2-4Z" />
          <circle cx="12" cy="14" r="2" />
        </>
      )}
      {index === "05" && (
        <>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </>
      )}
      {index === "06" && (
        <>
          <rect x="4" y="4" width="16" height="16" rx="3" />
          <path d="M8 9h8M8 13h5M8 17h3" />
        </>
      )}
    </svg>
  </span>
);

export default function ArtHome() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [nightMode, setNightMode] = useState(false);
  const labels = ["PTZ", "BULLET", "TURRET"];

  return (
    <>
      <section className="art-hero" aria-labelledby="home-hero-title">
        <div className="art-hero-inner">
          <div className="art-hero-copy">
            <div className="art-pill">
              <i className="art-pill-dot" />
              West Bengal &amp; pan-India operations
            </div>
            <h1 id="home-hero-title">
              Advanced CCTV for a <span className="art-accent">Safer World.</span>
            </h1>
            <p className="art-hero-lede">
              Smart surveillance, trusted security and accountable field engineering for homes, institutions and live
              events.
            </p>
            <div className="art-hero-actions">
              <Link href="/services" className="ds-btn-signal art-btn-lg">
                Explore solutions <span aria-hidden="true">→</span>
              </Link>
              <Link href="/booking" className="ds-btn-glass art-btn-lg">
                Get a quote
              </Link>
            </div>
            <ul className="art-hero-note" aria-label="Service highlights">
              <li>Site survey</li>
              <li>4G &amp; NVR systems</li>
              <li>Field support</li>
            </ul>
          </div>

          <div className="art-hero-stage" aria-label="Interactive CCTV hardware preview">
            <div className="art-hero-stage-tag">
              <i />
              {labels[activeIndex]} optical studio
            </div>
            <div className="art-hero-stage-controls">
              <button
                type="button"
                className="art-icon-btn"
                aria-label="Toggle night infrared view"
                aria-pressed={nightMode}
                onClick={() => setNightMode((v) => !v)}
              >
                IR
              </button>
            </div>
            <div className="art-orbit art-orbit--a" />
            <div className="art-orbit art-orbit--b" />
            <div className="art-hero-canvas">
              <HeroSpatialCarousel3D activeIndex={activeIndex} nightMode={nightMode} exploded={false} height={460} />
            </div>
            <p className="art-hero-stage-drag">Drag to inspect</p>
            <div className="art-hero-switcher" role="tablist" aria-label="Hardware type">
              <button
                type="button"
                className="art-switch-arrow"
                aria-label="Previous camera"
                onClick={() => setActiveIndex((i) => (i + 2) % 3)}
              >
                ‹
              </button>
              {labels.map((label, i) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={activeIndex === i}
                  className={activeIndex === i ? "is-active" : ""}
                  onClick={() => setActiveIndex(i)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                className="art-switch-arrow"
                aria-label="Next camera"
                onClick={() => setActiveIndex((i) => (i + 1) % 3)}
              >
                ›
              </button>
            </div>
          </div>
        </div>

        <div className="art-capability-bar" aria-label="Core capabilities">
          {[
            ["24/7", "Monitoring support"],
            ["4G + NVR", "Connected recording"],
            ["Authorized", "Verified hardware"],
            ["On-site", "Field engineers"],
          ].map(([title, detail], i) => (
            <div className="art-capability" key={title}>
              <span className="art-capability-icon" aria-hidden="true">
                {i === 0 ? "◷" : i === 1 ? "⌁" : i === 2 ? "◇" : "⌂"}
              </span>
              <span>
                <strong>{title}</strong>
                <span>{detail}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="art-solutions" aria-labelledby="solutions-title">
        <div className="art-shell">
          <div className="art-section-head">
            <div>
              <div className="art-eyebrow">Our security solutions</div>
              <h2 className="art-section-title" id="solutions-title">
                Built around your environment.
              </h2>
            </div>
            <Link href="/services" className="art-link-arrow">
              View all services{" "}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
          <div className="art-solutions-grid">
            {SOLUTIONS.map(([title, detail, href, index]) => (
              <Link href={href} className="art-solution-tile" key={title}>
                <SolutionIcon index={index} />
                <h3>{title}</h3>
                <p>{detail}</p>
                <div className="art-solution-index">
                  <span>{index} / SOLUTION</span>
                  <span aria-hidden="true">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="art-proof-band" aria-label="Coverage summary">
        <div className="art-shell">
          <div className="art-proof-grid">
            <div className="art-proof-item">
              <strong>West Bengal</strong>
              <span>Local and pan-district dispatch</span>
            </div>
            <div className="art-proof-item">
              <strong>Pan-India</strong>
              <span>Mobile event deployment teams</span>
            </div>
            <div className="art-proof-item">
              <strong>Site-first</strong>
              <span>Survey-led system planning</span>
            </div>
            <div className="art-proof-item">
              <strong>Field support</strong>
              <span>Installation and maintenance</span>
            </div>
          </div>
        </div>
      </section>

      <section className="art-portal-section" aria-labelledby="portal-title">
        <div className="art-shell art-portal-grid">
          <div className="art-portal-copy">
            <div className="art-eyebrow">Operations, in focus</div>
            <h2 id="portal-title">Built for security. Designed for trust.</h2>
            <p>
              A role-aware operations workspace for deployments, cameras, staff, inventory and support — with every view
              scoped to authorized access.
            </p>
            <ul className="art-checklist">
              <li>
                <CheckIcon />
                Deployment and attendance visibility
              </li>
              <li>
                <CheckIcon />
                Camera and equipment inventory control
              </li>
              <li>
                <CheckIcon />
                Booking, billing and audit workflows
              </li>
              <li>
                <CheckIcon />
                Protected portal access by role
              </li>
            </ul>
            <div className="art-portal-actions">
              <Link href="/contact" className="ds-btn-signal art-btn-lg">
                Request a consultation
              </Link>
              <Link href="/about" className="ds-btn-glass art-btn-lg">
                Why Dream Solutions
              </Link>
            </div>
          </div>
          <div className="art-browser" role="img" aria-label="Illustrative Dream Solutions operations portal preview">
            <div className="art-browser-top">
              <div className="art-browser-dots">
                <i />
                <i />
                <i />
              </div>
              <div className="art-browser-url">operations / command overview</div>
            </div>
            <div className="art-browser-body">
              <aside className="art-browser-side" aria-hidden="true">
                <div className="art-browser-brand">
                  <i />
                  DREAM
                </div>
                <span className="is-active">▦ Overview</span>
                <span>◉ Live feeds</span>
                <span>⌖ Deployments</span>
                <span>▧ Inventory</span>
                <span>▤ Bookings</span>
                <span>◷ Staff</span>
                <span>◎ Reports</span>
              </aside>
              <div className="art-browser-main">
                <div className="art-browser-heading">
                  <div>
                    <strong>Operations Dashboard</strong>
                    <span>Role-scoped workspace</span>
                  </div>
                  <div className="art-browser-live">
                    <i />
                    System ready
                  </div>
                </div>
                <div className="art-browser-kpis">
                  {[
                    ["Cameras", "Mapped"],
                    ["Deployments", "Scheduled"],
                    ["Bookings", "Tracked"],
                    ["Uptime", "Monitored"],
                  ].map(([a, b]) => (
                    <div className="art-browser-kpi" key={a}>
                      <small>{a}</small>
                      <b>{b}</b>
                      <i />
                    </div>
                  ))}
                </div>
                <div className="art-browser-panels">
                  <div className="art-browser-panel">
                    <h4>
                      Live activity <span>Preview</span>
                    </h4>
                    <div className="art-browser-feedgrid">
                      <div className="art-browser-feed">
                        <i />
                      </div>
                      <div className="art-browser-feed">
                        <i />
                      </div>
                      <div className="art-browser-feed">
                        <i />
                      </div>
                      <div className="art-browser-feed">
                        <i />
                      </div>
                    </div>
                  </div>
                  <div className="art-browser-panel">
                    <h4>
                      Operational alerts <span>Protected</span>
                    </h4>
                    <div className="art-browser-alerts">
                      <div className="art-browser-alert">
                        <i />
                        Deployment schedule ready
                      </div>
                      <div className="art-browser-alert">
                        <i />
                        Technician status review
                      </div>
                      <div className="art-browser-alert">
                        <i />
                        Audit trail available
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
