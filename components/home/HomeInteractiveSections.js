"use client";
import React, { useState } from "react";
import Link from "next/link";
import { SERVICES, BRANDS } from "../../lib/data";

const FAQS = [
  {
    q: "How fast can you deploy temporary CCTV for an election or university examination?",
    a: "We maintain ready-to-deploy multi-camera emergency reserves in Purba Bardhaman with pan-Bengal logistics. For elections, strongroom setups, and board exams, our certified field technicians can mobilize and commission up to 50 booths within 24 to 48 hours, complete with 4G dual-SIM multi-carrier failover routers and power backups.",
  },
  {
    q: "Do you provide on-site technical operators during the event?",
    a: "Yes. Every rental package can include verified field operators who hold official M/S Dream Solutions QR badges. Our operators monitor continuous video feeds, verify EVM strongroom double-lock seals, maintain battery backups, and coordinate live proctoring with central authority command centers.",
  },
  {
    q: "How does the rental pricing and deposit system work?",
    a: "Our rental rates are transparent and itemized per day. An initial 30% advance confirms your booking dates. For temporary equipment rentals, a refundable 20% security deposit is logged on the formal GST tax invoice and released immediately upon safe equipment return and inspection.",
  },
  {
    q: "Can the public or law enforcement verify the identity of your field technicians?",
    a: "Absolutely. Every Dream Solutions field engineer carries a DigiLocker-standard QR duty pass. Anyone can scan their badge or visit /verify/id/[empId] to view real-time authorization status, masked identity tokens, and validity dates approved by proprietor Gopal Chakraborty.",
  },
];

export function HomeServiceSearchFilter() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredServices = SERVICES.filter((service) => {
    const matchesSearch =
      service.t.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.d.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-lg, 12px)",
        padding: "20px 24px",
        marginBottom: 32,
        boxShadow: "var(--shadow-sm)",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "var(--text)" }}>
            🔍 Search Surveillance Solutions &amp; Packages
          </h3>
          <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
            Showing {filteredServices.length} of {SERVICES.length} verified packages
          </span>
        </div>

        <div style={{ position: "relative" }}>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by requirement (e.g., 'Election Webcasting', 'Factory NVR', 'Puja Pandal', '4K')..."
            style={{
              width: "100%",
              minHeight: 44,
              padding: "10px 16px",
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--surface-raised)",
              color: "var(--text)",
              fontSize: 14,
              outline: "none",
            }}
          />
        </div>

        {searchQuery.trim() && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12, marginTop: 8 }}>
            {filteredServices.map((service) => (
              <div
                key={service.id}
                style={{
                  background: "var(--surface-raised)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: 8,
                  padding: 12,
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text)", marginBottom: 4 }}>
                  {service.t}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 8 }}>
                  {service.d.slice(0, 90)}...
                </div>
                <Link
                  href={`/packages?service=${service.id}&mode=${service.defaultMode}&scale=${service.defaultScale}&rec=${encodeURIComponent(service.defaultSys)}&mp=${service.defaultMp}`}
                  style={{ fontSize: 12, fontWeight: 600, color: "var(--primary)", textDecoration: "none" }}
                >
                  Configure &amp; Estimate →
                </Link>
              </div>
            ))}
          </div>
        )}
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
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 840, margin: "0 auto" }}>
      {FAQS.map((faq, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={idx}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              overflow: "hidden",
              transition: "border-color 0.15s ease",
            }}
          >
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              style={{
                width: "100%",
                padding: "16px 20px",
                background: "transparent",
                border: "none",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                textAlign: "left",
                cursor: "pointer",
                color: "var(--text)",
                fontSize: 15,
                fontWeight: 600,
              }}
            >
              <span>{faq.q}</span>
              <span
                style={{
                  fontSize: 18,
                  color: "var(--primary)",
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
                  padding: "0 20px 16px",
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: "var(--text-muted)",
                  borderTop: "1px dashed var(--border-subtle)",
                  paddingTop: 12,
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
