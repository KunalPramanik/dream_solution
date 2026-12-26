"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Camera,
  ClipboardCheck,
  Cpu,
  FileCheck2,
  HardDrive,
  Headset,
  Home,
  Landmark,
  Layers,
  LayoutDashboard,
  MapPin,
  Radio,
  ReceiptIndianRupee,
  ScanLine,
  Server,
  ShieldCheck,
  Users,
  Wrench,
  Zap,
} from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const DreamHeroCamera3D = dynamic(() => import("../3d/DreamHeroCamera3D"), {
  ssr: false,
  loading: () => (
    <div className="ds3d-loading" role="status" aria-label="Loading interactive 3D CCTV camera">
      <img
        src="/assets/cameras/trueview-2mp-hd-bullet.jpg"
        alt="Bullet CCTV Camera preview"
        className="ds3d-fallback-img"
      />
      <div className="ds3d-fallback-note">Initializing 3D optics stage…</div>
    </div>
  ),
});

const SOLUTIONS = [
  {
    index: "01",
    title: "Commercial & Retail CCTV",
    desc: "Structured indoor dome and weather-sealed bullet coverage with clean NVR cabling, local storage, and GST billing.",
    href: "/business-security",
    tag: "Permanent Systems",
    caption: "Multi-zone monitoring engineered for offices, showrooms, and warehouses.",
    image: "/assets/showcase/arch-interior.jpg",
    Icon: Building2,
  },
  {
    index: "02",
    title: "Election & Exam Webcasting",
    desc: "Rapid-deployment booths, 4G/RTSP live feeds, power-backed recording, and accountable on-site technicians.",
    href: "/election-cctv",
    tag: "High-Compliance Deployment",
    caption: "Turnkey venue surveillance built for West Bengal & pan-India operations.",
    image: "/assets/showcase/command-vault.jpg",
    Icon: Landmark,
  },
  {
    index: "03",
    title: "Residential & Festival Security",
    desc: "Short-term rental packages for Durga Puja pandals, melas, and dependable home night-vision installations.",
    href: "/home-security",
    tag: "Home & Event Rental",
    caption: "Clear night-time optics and rapid teardown with zero permanent clutter.",
    image: "/assets/showcase/bullet-lens-studio.jpg",
    Icon: Home,
  },
  {
    index: "04",
    title: "Control Room & IT Rental",
    desc: "Laptops, desktops, displays, networking, and NVR command stations configured together for seamless oversight.",
    href: "/it-rental",
    tag: "Turnkey Hardware",
    caption: "Unified surveillance desks ready from handover through final reporting.",
    image: "/assets/showcase/portal-3d-hud.jpg",
    Icon: Server,
  },
];

const CAPABILITIES = [
  {
    title: "Dual-Recording Redundancy",
    desc: "Local surveillance-grade HDD storage paired with optional NVR/cloud backup for critical venues.",
    Icon: HardDrive,
  },
  {
    title: "Weather-Sealed IP67 Optics",
    desc: "Outdoor bullet and dome housings selected for monsoon humidity, dust, and low-light night clarity.",
    Icon: Camera,
  },
  {
    title: "Power-Backed Continuity",
    desc: "UPS and multi-SIM 4G failover routing planned for uninterrupted election and exam operations.",
    Icon: Zap,
  },
  {
    title: "Verified Field Technicians",
    desc: "Every deployed operator carries a scannable staff ID verified directly through the Dream Solutions portal.",
    Icon: Users,
  },
  {
    title: "Clean Cabling & Mounting",
    desc: "Neat conduit routing, labeled terminations, and clear handover checklists for permanent sites.",
    Icon: Wrench,
  },
  {
    title: "GST-Compliant Documentation",
    desc: "Itemized quotes, rental challans, security deposit receipts, and full GST invoices for every project.",
    Icon: ReceiptIndianRupee,
  },
];

const HARDWARE_HIGHLIGHTS = [
  {
    brand: "Bullet Optics",
    name: "IP67 Outdoor Bullet Series",
    spec: "Weather-sealed metal housing • Precision glass optics • Fixed wall/pole bracket",
    image: "/assets/cameras/trueview-2mp-hd-bullet.jpg",
    href: "/cameras",
    variant: "lead",
    Icon: Camera,
  },
  {
    brand: "Commercial Spaces",
    name: "Architectural Indoor Coverage",
    spec: "Discreet low-profile dome & turret placements engineered for modern interiors",
    image: "/assets/cameras/cp-plus-2mp-indoor-dome.jpg",
    href: "/business-security",
    variant: "side",
    Icon: Building2,
  },
  {
    brand: "Enterprise Perimeter",
    name: "High-Detail Corridor & Server Monitoring",
    spec: "Continuous night-ready optical surveillance built for facilities, campuses & venues",
    image: "/assets/cameras/cp-plus-4mp-ptz-dome.jpg",
    href: "/cameras",
    variant: "wide",
    Icon: Radio,
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Site Survey",
    desc: "We map entry points, lighting conditions, mounting paths, and recording retention goals before recommending hardware.",
    Icon: MapPin,
  },
  {
    num: "02",
    title: "System Design",
    desc: "Camera mix, cable routes, NVR/storage sizing, and backup power are documented cleanly with transparent GST pricing.",
    Icon: Cpu,
  },
  {
    num: "03",
    title: "Field Deployment",
    desc: "Authorized CP Plus, TrueView & NexusView units installed or deployed on rental by trained Dream Solutions staff.",
    Icon: ClipboardCheck,
  },
  {
    num: "04",
    title: "Oversight & Support",
    desc: "Post-installation verification, portal manifest tracking, and responsive callback or WhatsApp technical support.",
    Icon: Headset,
  },
];

export default function DreamFlagshipHome() {
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  const [activeSolution, setActiveSolution] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ds-v2-hero-reveal",
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );

      gsap.utils.toArray(".ds-v2-reveal-block").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, scale: 0.985, opacity: 0.94 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.68,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
            },
          }
        );
      });

      // Continuous scroll-scrubbed parallax on featured editorial visual & portal mock
      gsap.utils.toArray(".ds-v2-solution-visual img, .ds-v2-hw-media img").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -5, scale: 1.07 },
          {
            yPercent: 5,
            scale: 1.02,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          }
        );
      });

      // Real 3D perspective tilt on hover for hardware cards & portal mock
      const tiltCleanups = [];
      gsap.utils.toArray(".ds-v2-hw-item, .ds-v2-portal-mock").forEach((card) => {
        const onMove = (e) => {
          const rect = card.getBoundingClientRect();
          const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
          const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
          gsap.to(card, {
            rotateX: rx,
            rotateY: ry,
            transformPerspective: 900,
            duration: 0.3,
            ease: "power2.out",
          });
        };
        const onLeave = () => {
          gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.45, ease: "power3.out" });
        };
        card.addEventListener("pointermove", onMove);
        card.addEventListener("pointerleave", onLeave);
        tiltCleanups.push(() => {
          card.removeEventListener("pointermove", onMove);
          card.removeEventListener("pointerleave", onLeave);
        });
      });

      ScrollTrigger.refresh();
      return () => tiltCleanups.forEach((fn) => fn());
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const currentSol = SOLUTIONS[activeSolution];

  return (
    <div ref={rootRef} className="ds-v2-root">
      {/* ── 1. CINEMATIC 3D HERO ── */}
      <section ref={heroRef} className="ds-v2-hero" aria-labelledby="ds-v2-hero-heading">
        {/* Creative animated 3D emerald energy ribbons, orbital rings & bokeh depth orbs */}
        <div className="ds-v2-hero-fx" aria-hidden="true">
          <span className="ds-v2-wave ds-v2-wave--1" />
          <span className="ds-v2-wave ds-v2-wave--2" />
          <span className="ds-v2-orb ds-v2-orb--1" />
          <span className="ds-v2-orb ds-v2-orb--2" />
          <span className="ds-v2-bokeh ds-v2-bokeh--a" />
          <span className="ds-v2-bokeh ds-v2-bokeh--b" />
          <span className="ds-v2-bokeh ds-v2-bokeh--c" />
          <span className="ds-v2-bokeh ds-v2-bokeh--d" />
        </div>
        <div className="ds-v2-container ds-v2-hero-grid">
          <div className="ds-v2-hero-copy">
            <div className="ds-v2-hero-pill ds-v2-hero-reveal">
              <span className="ds-v2-kicker-dot" aria-hidden="true" />
              <span className="ds-v2-kicker">Optical Security • West Bengal &amp; Pan-India</span>
            </div>

            <h1 id="ds-v2-hero-heading" className="ds-v2-hero-title ds-v2-hero-reveal">
              Advanced <span>CCTV</span>
              <br />
              Security Systems
            </h1>

            <p className="ds-v2-hero-lead ds-v2-hero-reveal">
              Precision surveillance installation, election webcasting, and rapid rental deployment —
              engineered with authorized CP Plus, TrueView &amp; NexusView hardware.
            </p>

            <div className="ds-v2-hero-actions ds-v2-hero-reveal">
              <Link href="/services" className="ds-v2-btn-primary">
                <span>Explore Solutions</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/booking" className="ds-v2-btn-secondary">
                <ClipboardCheck size={16} aria-hidden="true" />
                <span>Book a Site Survey</span>
              </Link>
            </div>

            <div className="ds-v2-hero-meta ds-v2-hero-reveal">
              <div className="ds-v2-hero-meta-item">
                <span className="ds-v2-hero-meta-label">
                  <MapPin size={12} aria-hidden="true" /> Coverage
                </span>
                <span className="ds-v2-hero-meta-value">Purba Bardhaman • Kolkata • India</span>
              </div>
              <div className="ds-v2-hero-meta-item">
                <span className="ds-v2-hero-meta-label">
                  <FileCheck2 size={12} aria-hidden="true" /> Compliance
                </span>
                <span className="ds-v2-hero-meta-value">Full GST Billing &amp; Verified Staff</span>
              </div>
            </div>
          </div>

          <div className="ds-v2-hero-stage-wrap ds-v2-hero-reveal">
            <DreamHeroCamera3D sectionRef={heroRef} />
          </div>
        </div>
      </section>

      {/* ── 2. VERIFIED PARTNER BAR ── */}
      <section className="ds-v2-trust-bar" aria-label="Authorized surveillance brands">
        <div className="ds-v2-container ds-v2-trust-inner">
          <span className="ds-v2-trust-label">Authorized Hardware Ecosystem</span>
          <div className="ds-v2-brand-row">
            <span className="ds-v2-brand-word">CP Plus</span>
            <span className="ds-v2-brand-word">TrueView</span>
            <span className="ds-v2-brand-word">NexusView</span>
          </div>
          <div className="ds-v2-trust-tags">
            <span>Rental &amp; Permanent</span>
            <span>•</span>
            <span>On-Site Technicians</span>
          </div>
        </div>
      </section>

      {/* ── 3. ASYMMETRIC EDITORIAL SOLUTIONS ── */}
      <section className="ds-v2-section" aria-labelledby="ds-v2-solutions-heading">
        <div className="ds-v2-container">
          <div className="ds-v2-section-head ds-v2-reveal-block">
            <div>
              <span className="ds-v2-kicker">Our Ecosystem</span>
              <h2 id="ds-v2-solutions-heading" className="ds-v2-h2">
                Security built for <span>every site</span>
              </h2>
            </div>
            <p className="ds-v2-section-note">
              From single-store installations to district-wide election deployments, every camera layout
              is configured around real lighting, power, and retention constraints.
            </p>
          </div>

          <div className="ds-v2-solutions-grid ds-v2-reveal-block">
            <div className="ds-v2-solution-list" role="list">
              {SOLUTIONS.map((sol, idx) => {
                const Icon = sol.Icon;
                return (
                  <Link
                    key={sol.href}
                    href={sol.href}
                    role="listitem"
                    className={`ds-v2-solution-row${idx === activeSolution ? " is-active" : ""}`}
                    onMouseEnter={() => setActiveSolution(idx)}
                    onFocus={() => setActiveSolution(idx)}
                  >
                    <span className="ds-v2-icon-chip" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <div>
                      <h3 className="ds-v2-sol-title">{sol.title}</h3>
                      <p className="ds-v2-sol-desc">{sol.desc}</p>
                    </div>
                    <ArrowUpRight size={20} className="ds-v2-sol-arrow" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>

            <div className="ds-v2-solution-visual">
              <img src={currentSol.image} alt={currentSol.title} />
              <div className="ds-v2-visual-scrim">
                <span className="ds-v2-visual-tag">
                  {currentSol.index} / {currentSol.tag}
                </span>
                <p className="ds-v2-visual-caption">{currentSol.caption}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. CAPABILITIES & STANDARDS (Added Content + Matching Icons) ── */}
      <section className="ds-v2-section ds-v2-section--navy" aria-labelledby="ds-v2-cap-heading">
        <div className="ds-v2-container">
          <div className="ds-v2-section-head ds-v2-reveal-block">
            <div>
              <span className="ds-v2-kicker">Engineering Standards</span>
              <h2 id="ds-v2-cap-heading" className="ds-v2-h2">
                Built for <span>dependable</span> uptime
              </h2>
            </div>
            <p className="ds-v2-section-note">
              Every rental and permanent installation follows structured cabling, power backup, and
              documented handover protocols across West Bengal and nationwide venues.
            </p>
          </div>

          <div className="ds-v2-cap-grid ds-v2-reveal-block">
            {CAPABILITIES.map((cap) => {
              const Icon = cap.Icon;
              return (
                <div key={cap.title} className="ds-v2-cap-item">
                  <span className="ds-v2-icon-chip" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <div>
                    <h3>{cap.title}</h3>
                    <p>{cap.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 5. REAL HARDWARE SPOTLIGHT ── */}
      <section className="ds-v2-section" aria-labelledby="ds-v2-hardware-heading">
        <div className="ds-v2-container">
          <div className="ds-v2-section-head ds-v2-reveal-block">
            <div>
              <span className="ds-v2-kicker">Field-Proven Optics</span>
              <h2 id="ds-v2-hardware-heading" className="ds-v2-h2">
                Real CCTV <span>hardware</span>
              </h2>
            </div>
            <Link href="/cameras" className="ds-v2-btn-secondary">
              <span>View Full Catalog</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="ds-v2-hardware-grid ds-v2-reveal-block">
            {HARDWARE_HIGHLIGHTS.map((hw) => {
              const Icon = hw.Icon;
              return (
                <Link
                  key={hw.name}
                  href={hw.href}
                  className={`ds-v2-hw-item ds-v2-hw-item--${hw.variant}`}
                >
                  <div className="ds-v2-hw-media">
                    <img src={hw.image} alt={`${hw.brand} ${hw.name}`} />
                  </div>
                  <div className="ds-v2-hw-body">
                    <span className="ds-v2-hw-brand">
                      <Icon size={13} aria-hidden="true" />
                      {hw.brand}
                    </span>
                    <h3 className="ds-v2-hw-name">{hw.name}</h3>
                    <p className="ds-v2-hw-spec">{hw.spec}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 6. PORTAL PREVIEW (Clearly labeled demo data) ── */}
      <section className="ds-v2-section ds-v2-section--navy" aria-labelledby="ds-v2-portal-heading">
        <div className="ds-v2-container ds-v2-portal-split">
          <div className="ds-v2-reveal-block">
            <span className="ds-v2-kicker">Operations Platform</span>
            <h2 id="ds-v2-portal-heading" className="ds-v2-h2">
              Unified <span>command</span> portal
            </h2>
            <p className="ds-v2-section-note" style={{ marginTop: "1rem", marginBottom: "1.8rem" }}>
              Authorized teams and clients manage deployments, equipment manifests, stock reconciliation,
              staff ID verification, and GST-compliant invoices from one role-protected portal.
            </p>
            <div className="ds-v2-hero-actions" style={{ marginBottom: 0 }}>
              <Link href="/portal" className="ds-v2-btn-primary">
                <ShieldCheck size={17} aria-hidden="true" />
                <span>Open Portal</span>
              </Link>
              <Link href="/verify/id" className="ds-v2-btn-secondary">
                <ScanLine size={16} aria-hidden="true" />
                <span>Verify Staff ID</span>
              </Link>
            </div>
          </div>

          <div className="ds-v2-portal-mock ds-v2-reveal-block" aria-label="Illustrative portal interface preview">
            <div className="ds-v2-portal-topbar">
              <span className="ds-v2-portal-title">
                <Layers size={14} aria-hidden="true" />
                DREAM Operations Hub
              </span>
              <span className="ds-v2-demo-pill">Preview • Illustrative Data</span>
            </div>
            <div className="ds-v2-portal-body">
              <div className="ds-v2-portal-nav" aria-hidden="true">
                <span className="is-active">
                  <LayoutDashboard size={13} /> Overview
                </span>
                <span>
                  <MapPin size={13} /> Deployments
                </span>
                <span>
                  <Server size={13} /> Inventory
                </span>
                <span>
                  <ReceiptIndianRupee size={13} /> Billing &amp; GST
                </span>
                <span>
                  <Users size={13} /> Staff Roster
                </span>
                <span>
                  <ShieldCheck size={13} /> Authority View
                </span>
              </div>
              <div className="ds-v2-portal-main">
                <div className="ds-v2-portal-row">
                  <div className="ds-v2-portal-stat">
                    <span className="ds-v2-portal-stat-label">Workflow</span>
                    <span className="ds-v2-portal-stat-val">RBAC Guarded</span>
                  </div>
                  <div className="ds-v2-portal-stat">
                    <span className="ds-v2-portal-stat-label">Tracking</span>
                    <span className="ds-v2-portal-stat-val">QR Manifests</span>
                  </div>
                  <div className="ds-v2-portal-stat">
                    <span className="ds-v2-portal-stat-label">Invoicing</span>
                    <span className="ds-v2-portal-stat-val">GST Ready</span>
                  </div>
                </div>
                <div className="ds-v2-portal-lines">
                  <div className="ds-v2-portal-line">
                    <span>Site Deployment Allocation</span>
                    <strong>MODULE ACTIVE</strong>
                  </div>
                  <div className="ds-v2-portal-line">
                    <span>Asset &amp; Fault Ledger</span>
                    <strong>SYNCED</strong>
                  </div>
                  <div className="ds-v2-portal-line">
                    <span>Client Bookings &amp; Callbacks</span>
                    <strong>CONNECTED</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. DEPLOYMENT WORKFLOW ── */}
      <section className="ds-v2-section" aria-labelledby="ds-v2-process-heading">
        <div className="ds-v2-container">
          <div className="ds-v2-section-head ds-v2-reveal-block">
            <div>
              <span className="ds-v2-kicker">How We Work</span>
              <h2 id="ds-v2-process-heading" className="ds-v2-h2">
                From survey to <span>handover</span>
              </h2>
            </div>
          </div>

          <div className="ds-v2-steps ds-v2-reveal-block">
            {PROCESS_STEPS.map((step) => {
              const Icon = step.Icon;
              return (
                <div key={step.num} className="ds-v2-step">
                  <div className="ds-v2-step-top">
                    <span className="ds-v2-step-num">{step.num}</span>
                    <span className="ds-v2-icon-chip" aria-hidden="true">
                      <Icon size={17} />
                    </span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
