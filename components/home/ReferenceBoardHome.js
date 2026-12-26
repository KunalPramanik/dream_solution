"use client";
import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Building2,
  Cctv,
  ClipboardList,
  Cloud,
  Headset,
  Home,
  Landmark,
  LayoutDashboard,
  MonitorPlay,
  Package,
  Play,
  ReceiptIndianRupee,
  Server,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const HeroSpatialCarousel3D = dynamic(() => import("../3d/HeroSpatialCarousel3D"), {
  ssr: false,
  loading: () => (
    <div className="ref-home-camera-loading" aria-label="Loading CCTV camera scene">
      Loading camera scene
    </div>
  ),
});

const SOLUTIONS = [
  { title: "Residential CCTV", index: "01", href: "/home-security", Icon: Home },
  { title: "Business Security", index: "02", href: "/business-security", Icon: Building2 },
  { title: "Election & Exams", index: "03", href: "/election-cctv", Icon: Landmark },
  { title: "CCTV Cameras", index: "04", href: "/cameras", Icon: Cctv },
  { title: "IT & Control Room", index: "05", href: "/it-rental", Icon: Server },
  { title: "Security Packages", index: "06", href: "/packages", Icon: Package },
];

const CAPABILITIES = [
  { label: "24/7 Monitoring", Icon: ShieldCheck },
  { label: "AI-Powered Analytics", Icon: Sparkles },
  { label: "Cloud Access", Icon: Cloud },
  { label: "Expert Support", Icon: Headset },
];

const PORTAL_PREVIEW = [
  { label: "Dashboard", Icon: LayoutDashboard, active: true },
  { label: "Live CCTV", Icon: Cctv },
  { label: "Deployments", Icon: ClipboardList },
  { label: "Inventory", Icon: Boxes },
  { label: "Billing & GST", Icon: ReceiptIndianRupee },
  { label: "Settings", Icon: Settings },
];

const PORTAL_MODULES = [
  { label: "Live CCTV", detail: "Feed monitor", Icon: MonitorPlay },
  { label: "Deployments", detail: "Field dispatch", Icon: ClipboardList },
  { label: "Inventory", detail: "Stock ledger", Icon: Boxes },
  { label: "Billing & GST", detail: "Invoices", Icon: ReceiptIndianRupee },
];

const PORTAL_TASKS = [
  "Manifest & Scans",
  "Stock & Assets",
  "Reports & Analytics",
];

export default function ReferenceBoardHome() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [nightMode, setNightMode] = useState(false);
  // The Three.js hero scene (and its ~660 KB chunk) is opt-in only.
  // The default cinematic CSS preview keeps initial load fast; "Watch Demo" or a camera-mode button loads 3D.
  const [show3d, setShow3d] = useState(false);
  const [stageInView, setStageInView] = useState(true);
  const stageRef = useRef(null);

  // Pause orbit/float CSS animations while the hero stage is off-screen to avoid wasted GPU work.
  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setStageInView(entry.isIntersecting);
      },
      { threshold: 0.04 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const openDemo = () => {
    setShow3d(true);
    document.querySelector(".ref-home-camera-stage")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <main className="ref-home">
      <section className="ref-home-hero" aria-labelledby="ref-home-title">
        <div className="ref-home-hero-grid">
          <div className="ref-home-copy">
            <h1 id="ref-home-title">
              Advanced CCTV
              <br />
              for a <b>Safer World.</b>
            </h1>
            <p>
              Smart Surveillance. Trusted Security.
              <br />
              Powered by Innovation.
            </p>
            <div className="ref-home-actions">
              <Link href="/services" className="ref-home-primary">
                Explore Solutions
                <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
              </Link>
              <button type="button" className="ref-home-secondary" onClick={openDemo}>
                <Play size={13} strokeWidth={2.4} fill="currentColor" aria-hidden="true" />
                Watch Demo
              </button>
            </div>
          </div>

          <div
            ref={stageRef}
            className={`ref-home-camera-stage${stageInView ? "" : " is-paused"}`}
            aria-label="CCTV camera scene preview"
          >
            <div className="ref-home-camera-sky" />
            <div className="ref-home-orbit ref-home-orbit-a" aria-hidden="true" />
            <div className="ref-home-orbit ref-home-orbit-b" aria-hidden="true" />
            <div className="ref-home-beam ref-home-beam-a" aria-hidden="true" />
            <div className="ref-home-beam ref-home-beam-b" aria-hidden="true" />
            <div className="ref-home-camera-floor" aria-hidden="true" />
            <div className="ref-home-camera-canvas">
              {show3d ? (
                <HeroSpatialCarousel3D activeIndex={activeIndex} nightMode={nightMode} exploded={false} height={520} />
              ) : (
                <div className="ref-home-camera-static">
                  <img
                    src="/assets/showcase/ptz-dome-studio.jpg"
                    alt="Dream Solutions camera array preview"
                    width={1280}
                    height={720}
                    fetchPriority="low"
                    decoding="async"
                  />
                  <span className="ref-home-camera-badge" aria-hidden="true">
                    <span className="ref-home-live-dot" />
                    Live motion preview
                  </span>
                </div>
              )}
            </div>
            <div className="ref-home-camera-toolbar" aria-label="Camera preview modes">
              {["PTZ", "Bullet", "Turret"].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  className={activeIndex === i ? "is-active" : ""}
                  aria-pressed={activeIndex === i}
                  onClick={() => {
                    setActiveIndex(i);
                    setShow3d(true);
                  }}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                className={`ref-home-night${nightMode ? " is-active" : ""}`}
                aria-pressed={nightMode}
                onClick={() => {
                  setNightMode((v) => !v);
                  setShow3d(true);
                }}
              >
                IR
              </button>
            </div>
          </div>
        </div>

        <div className="ref-home-capabilities">
          {CAPABILITIES.map(({ label, Icon }) => (
            <div key={label}>
              <span className="ref-home-cap-icon" aria-hidden="true">
                <Icon size={18} strokeWidth={1.9} />
              </span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="ref-home-solutions" aria-labelledby="ref-solutions-title">
        <div className="ref-home-shell">
          <div className="ref-home-section-head">
            <div>
              <span>Security solutions</span>
              <h2 id="ref-solutions-title">Our Security Solutions</h2>
            </div>
            <Link href="/services">
              View all services
              <ArrowRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </Link>
          </div>
          <div className="ref-home-solution-grid">
            {SOLUTIONS.map(({ title, index, href, Icon }) => (
              <Link href={href} key={title} className="ref-home-solution">
                <div className="ref-home-solution-top">
                  <span className="ref-home-solution-icon" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="ref-home-solution-index">{index}</span>
                </div>
                <h3>{title}</h3>
                <span className="ref-home-solution-arrow" aria-hidden="true">
                  <ArrowUpRight size={17} strokeWidth={2.2} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ref-home-portal" aria-labelledby="ref-portal-title">
        <div className="ref-home-shell ref-home-portal-grid">
          <div className="ref-home-portal-copy">
            <span>Operations intelligence</span>
            <h2 id="ref-portal-title">
              Built for Security.
              <br />
              Designed for Trust.
            </h2>
            <p>Role-aware operations for live feeds, deployments, bookings and operational reporting.</p>
            <div className="ref-home-actions">
              <Link href="/contact" className="ref-home-primary">
                Request Access
              </Link>
              <Link href="/about" className="ref-home-secondary">
                Learn More
              </Link>
            </div>
          </div>

          <div
            className="ref-home-browser"
            role="img"
            aria-label="Illustrative preview of the role-aware Dream Solutions operations portal interface"
          >
            <div className="ref-home-browser-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>operations / dashboard</span>
              <em>Interface preview</em>
            </div>
            <div className="ref-home-browser-body" aria-hidden="true">
              <aside>
                <b>DREAM</b>
                {PORTAL_PREVIEW.map(({ label, Icon, active }) => (
                  <span key={label} className={active ? "is-active" : ""}>
                    <Icon size={12} strokeWidth={2} />
                    {label}
                  </span>
                ))}
              </aside>
              <div className="ref-home-browser-main">
                <header>
                  <div>
                    <strong>Operations Dashboard</strong>
                    <small>Role-aware workspace</small>
                  </div>
                  <span>Secure</span>
                </header>
                <div className="ref-home-browser-kpis">
                  {PORTAL_MODULES.map(({ label, detail }) => (
                    <div key={label}>
                      <span>{label}</span>
                      <b>{detail}</b>
                    </div>
                  ))}
                </div>
                <div className="ref-home-browser-panels">
                  <div>
                    <h3>Live CCTV</h3>
                    <div className="ref-home-feed-grid">
                      <i />
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                  <div>
                    <h3>Portal Modules</h3>
                    {PORTAL_TASKS.map((item) => (
                      <p key={item}>{item}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
