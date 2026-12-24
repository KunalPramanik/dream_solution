"use client";
import React, { useState } from "react";
import { Icons } from "../UI";
import { CallbackModal } from "../CallbackModal";

export const POPULAR_PACKAGES = [
  {
    id: "pkg-home-4",
    category: "Retail & Home",
    badge: "MOST POPULAR",
    badgeColor: "var(--color-primary, #0b5fd1)",
    title: "4-Camera Home & Retail Security Kit",
    tagline: "Ideal for shops, private homes, clinics, and small offices",
    rentRate: "₹1,500/day",
    buyRate: "₹14,500 one-time",
    features: [
      "4× 2.4MP / 4MP Day/Night Audio Cameras (Dome / Bullet)",
      "4-Channel 1080p NVR / DVR Network Recorder",
      "1TB Surveillance-Grade Hard Drive (7–10 days recording)",
      "4-Port Power Supply Unit with Surge Protection",
      "Concealed Copper Cabling, BNC Connectors & Junction Boxes",
      "Mobile App Live Remote Monitoring on 4G/5G",
    ],
    config: {
      mode: "Rent",
      scale: "Single",
      rec: "NVR",
      mp: "4MP",
      brand: "CP Plus",
      quantities: { cam: 4, rec: 1, hdd: 1, box: 1, ups: 1 },
    },
  },
  {
    id: "pkg-factory-8",
    category: "Factory & Industrial",
    badge: "HIGH SECURITY",
    badgeColor: "var(--color-warning, #8a5300)",
    title: "8-Camera Factory & Warehouse 4K Matrix",
    tagline: "Heavy-duty outdoor coverage for factories, rice mills, godowns, and cold storage",
    rentRate: "₹3,200/day",
    buyRate: "₹32,000 one-time",
    features: [
      "8× 5MP / 4K Ultra-HD Weatherproof IP Bullet Cameras",
      "8-Channel 4K H.265+ NVR Recorder with Dual Video Output",
      "2TB Surveillance Hard Drive (15–20 days high-def storage)",
      "8-Port Gigabit PoE Switch (Power over Ethernet cabling)",
      "Heavy-Duty Weatherproof IP66 PVC Enclosure Boxes",
      "Long-Range Infrared Night Vision up to 30 Meters",
    ],
    config: {
      mode: "Rent",
      scale: "Single",
      rec: "NVR",
      mp: "5MP",
      brand: "CP Plus",
      quantities: { cam: 8, rec: 1, hdd: 1, monitor: 1, box: 1, ups: 1 },
    },
  },
  {
    id: "pkg-election-16",
    category: "Elections & Exams",
    badge: "GOVT CERTIFIED",
    badgeColor: "var(--color-success, #0f7b3f)",
    title: "Election Booth Live Webcasting Unit",
    tagline: "Parliamentary, Assembly, and Panchayat election surveillance all over India",
    rentRate: "₹12,000/day per unit",
    buyRate: "Bulk Govt Tender",
    features: [
      "16× 5MP Zero Blind-Spot Cameras across Entry, Booth & Strongroom",
      "Dual 4G Multi-SIM Carrier Failover Streaming Gateways",
      "High-Capacity Pure Sine Wave UPS Battery (8-Hour Backup)",
      "Real-Time Encrypted Webcast to Returning Officer Control Room",
      "Timestamped Tamper-Proof Cryptographic Watermarking",
      "Certified On-Site Standby Technical Operator Deployed",
    ],
    config: {
      mode: "Rent",
      scale: "Bulk",
      rec: "NVR",
      mp: "5MP",
      brand: "CP Plus",
      quantities: { cam: 16, rec: 2, monitor: 2, ups: 2, laptop: 1 },
    },
  },
  {
    id: "pkg-exam-24",
    category: "Elections & Exams",
    badge: "ANTI-MALPRACTICE",
    badgeColor: "var(--color-danger, #c0262d)",
    title: "University & Board Examination Security Suite",
    tagline: "Madhyamik, HS, University Semester, and Recruitment test centers in West Bengal",
    rentRate: "₹18,000/day full hall",
    buyRate: "Institutional Contract",
    features: [
      "24× 5MP High-Resolution Cameras covering Question Room & Desks",
      "Real-Time Multi-Screen Observer Matrix for Center In-Charge",
      "Sealed Hard Disk Handover with Tamper-Evident Signatures",
      "Complete Compliance Audit Certificate per WB Education Standards",
      "Pre-Exam Security Sweep & Live Technician Monitoring",
    ],
    config: {
      mode: "Rent",
      scale: "Bulk",
      rec: "NVR",
      mp: "5MP",
      brand: "CP Plus",
      quantities: { cam: 24, rec: 2, monitor: 2, ups: 2, laptop: 2 },
    },
  },
  {
    id: "pkg-it-fleet",
    category: "IT Hardware",
    badge: "ENTERPRISE IT",
    badgeColor: "var(--color-accent, #0a7c74)",
    title: "Enterprise IT Workstation & Laptop Rental Fleet",
    tagline: "Temporary project offices, counting centers, and corporate audits",
    rentRate: "₹800/day per laptop",
    buyRate: "Refurbished / New Buy",
    features: [
      "Intel Core i5 / i7 Laptops (16GB RAM, 512GB SSD, Windows 11 Pro)",
      "Heavy-Duty Network Laser Printers (Auto-Duplex, 40 PPM)",
      "24-Inch Full HD IPS Auxiliary Monitors with HDMI / DP cables",
      "Gigabit Network Switches, Patch Cables & WiFi Access Points",
      "Pre-Loaded with Anti-Virus and Operating Software per Requirements",
    ],
    config: {
      mode: "Rent",
      scale: "Single",
      rec: "NVR",
      mp: "4MP",
      brand: "CP Plus",
      quantities: { cam: 0, rec: 0, hdd: 0, laptop: 4, desktop: 2, printer: 1, monitor: 2 },
    },
  },
];

export default function PopularPackagesShowcase({ onSelectPackage }) {
  const [activeCategory, setActiveCategory] = useState("All Packages");
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [selectedPkgTitle, setSelectedPkgTitle] = useState("");

  const categories = ["All Packages", "Retail & Home", "Factory & Industrial", "Elections & Exams", "IT Hardware"];

  const filteredPackages =
    activeCategory === "All Packages"
      ? POPULAR_PACKAGES
      : POPULAR_PACKAGES.filter((p) => p.category === activeCategory);

  const handleApplyPackage = (pkg) => {
    if (onSelectPackage) {
      onSelectPackage(pkg);
    }
    // Smooth scroll to the custom estimator tool below
    const elem = document.getElementById("custom-estimator-section");
    if (elem) {
      elem.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleRequestCallback = (pkgTitle) => {
    setSelectedPkgTitle(pkgTitle);
    setCallbackOpen(true);
  };

  return (
    <div style={{ marginBottom: 48 }}>
      {/* Category Filter Navigation */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 8,
          maxWidth: "100%",
          paddingBottom: 8,
          marginBottom: 24,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 700, color: "var(--mut)", whiteSpace: "nowrap", marginRight: 6 }}>
          Filter by Sector:
        </span>
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: "8px 16px",
                borderRadius: "var(--radius-full, 9999px)",
                border: isActive ? "1px solid var(--a)" : "1px solid var(--line)",
                background: isActive ? "rgba(0, 229, 255, 0.12)" : "var(--card-solid)",
                color: isActive ? "var(--a)" : "var(--fg)",
                fontSize: 13,
                fontWeight: isActive ? 700 : 500,
                cursor: "pointer",
                whiteSpace: "nowrap",
                transition: "all 0.2s ease",
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Package Cards Grid (3 Columns on Desktop, 2 on Tablet, 1 on Mobile) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: 24,
          alignItems: "stretch",
        }}
      >
        {filteredPackages.map((pkg) => (
          <div
            key={pkg.id}
            className="hud"
            style={{
              padding: 24,
              borderRadius: "var(--radius-lg, 12px)",
              display: "flex",
              flexDirection: "column",
              height: "100%",
              position: "relative",
              boxSizing: "border-box",
            }}
          >
            {/* Header Badge & Title */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  padding: "3px 8px",
                  borderRadius: 4,
                  background: "rgba(0,0,0,0.3)",
                  border: `1px solid ${pkg.badgeColor}`,
                  color: pkg.badgeColor,
                }}
              >
                {pkg.badge}
              </span>
              <span style={{ fontSize: 12, color: "var(--mut)" }}>{pkg.category}</span>
            </div>

            <h3 style={{ margin: "0 0 8px", fontSize: 18, color: "var(--fg)", lineHeight: 1.3 }}>{pkg.title}</h3>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--mut)", lineHeight: 1.5 }}>{pkg.tagline}</p>

            {/* Price Guide Strip */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 14px",
                borderRadius: "var(--radius-md, 8px)",
                background: "var(--surface-raised)",
                border: "1px solid var(--line)",
                marginBottom: 16,
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: "var(--mut)", textTransform: "uppercase" }}>Rental Rate</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "var(--a)" }}>{pkg.rentRate}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: "var(--mut)", textTransform: "uppercase" }}>Installation Buy</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--fg)" }}>{pkg.buyRate}</div>
              </div>
            </div>

            {/* Inclusions Feature List */}
            <div style={{ flex: 1, marginBottom: 20 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--fg)",
                  marginBottom: 8,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                What&apos;s Included:
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.6, color: "var(--mut)" }}>
                {pkg.features.map((feat, idx) => (
                  <li key={idx} style={{ marginBottom: 4 }}>
                    {feat}
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Buttons */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                marginTop: "auto",
                paddingTop: 14,
                borderTop: "1px solid var(--line)",
              }}
            >
              <button
                type="button"
                className="btn"
                onClick={() => handleApplyPackage(pkg)}
                style={{
                  width: "100%",
                  minHeight: 40,
                  fontSize: 13,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                Customize in Estimator ↓
              </button>

              <button
                type="button"
                className="btn o"
                onClick={() => handleRequestCallback(pkg.title)}
                style={{
                  width: "100%",
                  minHeight: 38,
                  fontSize: 12.5,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Icons.Phone width={13} height={13} /> Request Call Back for Quote
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Call Back Modal */}
      <CallbackModal
        isOpen={callbackOpen}
        onClose={() => setCallbackOpen(false)}
        defaultNote={selectedPkgTitle ? `Inquiry regarding ${selectedPkgTitle}` : ""}
      />
    </div>
  );
}
