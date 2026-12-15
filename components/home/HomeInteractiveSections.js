"use client";
import React, { useState } from "react";
import Link from "next/link";
import { SERVICES } from "../../lib/data";

const SOLUTION_CARDS = [
  {
    code: "01  /  SOLUTIONS",
    title: "Surveillance systems",
    desc: "Camera systems for monitoring your space.",
    href: "/packages?service=permanent-cctv&mode=Buy&scale=Single&rec=NVR&mp=4MP",
  },
  {
    code: "02  /  SOLUTIONS",
    title: "Election & exam deployments",
    desc: "Coordinated technical operations for venues.",
    href: "/packages?service=election-surveillance&mode=Rent&scale=Bulk&rec=NVR&mp=4MP",
  },
  {
    code: "03  /  SOLUTIONS",
    title: "Equipment rentals",
    desc: "Hardware configuration for temporary needs.",
    href: "/packages?service=puja-pandal&mode=Rent&scale=Single&rec=DVR&mp=2MP",
  },
];

const FAQS = [
  {
    q: "How do I choose a surveillance system?",
    a: "We maintain ready-to-deploy multi-camera systems and permanent NVR/DVR suites. You can use our Package Estimator on /packages or book a site survey so our engineers match the right resolution (2MP–8MP 4K) and storage capacity to your environment.",
  },
  {
    q: "Can I book a site visit?",
    a: "Yes. Use the Book a site visit flow (/booking) or tap Request call back. Our certified field technicians cover all 23 districts of West Bengal and pan-India election/exam deployments.",
  },
  {
    q: "How do I request repairs or system changes?",
    a: "Visit /requests to submit a repair ticket, hardware upgrade, or partnership inquiry, or request an immediate technical callback for priority field dispatch.",
  },
  {
    q: "Can authorities verify the identity of your field technicians?",
    a: "Yes. Every Dream Solutions field engineer carries an official QR duty pass. Anyone can scan their badge or visit /verify/id to view real-time authorization status and validity dates.",
  },
];

export function HomeServiceSearchFilter() {
  const [searchQuery, setSearchQuery] = useState("");

  const q = searchQuery.trim().toLowerCase();
  const filteredServices = q
    ? SERVICES.filter(
        (service) =>
          service.t.toLowerCase().includes(q) ||
          service.d.toLowerCase().includes(q)
      )
    : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%" }}>
      {/* Figma Search Bar (Node 3:3520) */}
      <div style={{ position: "relative", width: "100%" }}>
        <input
          type="search"
          aria-label="Search surveillance, rentals or deployment"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="⌕  Search surveillance, rentals or deployment"
          style={{
            width: "100%",
            minHeight: 56,
            padding: "16px 20px",
            borderRadius: 20,
            border: "1px solid var(--color-border-subtle)",
            background: "var(--color-surface)",
            color: "var(--color-text)",
            fontSize: 16,
            outline: "none",
            boxSizing: "border-box",
          }}
        />
      </div>

      {/* Live Search Results when typing */}
      {q && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 16,
          }}
        >
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <div key={service.id} className="ds-figma-card">
                <span className="ds-kicker">{service.defaultMode} · {service.defaultMp}</span>
                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "var(--color-text)" }}>
                  {service.t}
                </h3>
                <p style={{ margin: 0, fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
                  {service.d.slice(0, 110)}...
                </p>
                <Link
                  href={`/packages?service=${service.id}&mode=${service.defaultMode}&scale=${service.defaultScale}&rec=${encodeURIComponent(service.defaultSys)}&mp=${service.defaultMp}`}
                  className="ds-btn-glass"
                  style={{ marginTop: "auto", alignSelf: "flex-start" }}
                >
                  Configure package ↗
                </Link>
              </div>
            ))
          ) : (
            <div className="ds-figma-card">
              <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: 14 }}>
                No matching packages for &ldquo;{searchQuery}&rdquo;. Try &ldquo;Election&rdquo;, &ldquo;Factory&rdquo;, or &ldquo;4K&rdquo;.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Figma 3 Core Solution Cards (Node 3:3522) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 20,
        }}
      >
        {SOLUTION_CARDS.map((card) => (
          <div key={card.code} className="ds-figma-card">
            <span className="ds-kicker">{card.code}</span>
            <h3 style={{ margin: 0, fontSize: 24, fontWeight: 600, color: "var(--color-text)", lineHeight: 1.3 }}>
              {card.title}
            </h3>
            <p style={{ margin: 0, fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.45 }}>
              {card.desc}
            </p>
            <div style={{ marginTop: "auto", paddingTop: 4 }}>
              <Link href={card.href} className="ds-btn-glass">
                Configure package ↗
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeFaqAccordion() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
      {FAQS.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border-subtle)",
              borderRadius: 20,
              overflow: "hidden",
              transition: "border-color 0.2s ease",
            }}
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              style={{
                width: "100%",
                padding: "22px 24px",
                background: "transparent",
                border: "none",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
                textAlign: "left",
                cursor: "pointer",
                color: "var(--color-text)",
                fontSize: 19,
                fontWeight: 500,
                minHeight: 44,
              }}
            >
              <span>{faq.q}</span>
              <span
                style={{
                  fontSize: 22,
                  color: "var(--color-primary)",
                  fontWeight: 400,
                  flexShrink: 0,
                  transform: isOpen ? "rotate(45deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                }}
              >
                +
              </span>
            </button>
            {isOpen && (
              <div
                style={{
                  padding: "0 24px 22px",
                  fontSize: 15,
                  color: "var(--color-text-muted)",
                  lineHeight: 1.6,
                }}
              >
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
