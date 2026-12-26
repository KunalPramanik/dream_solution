import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Camera,
  CheckCircle2,
  Landmark,
  MapPin,
  Server,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { SERVICES } from "../../lib/data";

export const metadata = {
  title: "Solutions – M/S Dream Solutions",
  description:
    "Complete surveillance solutions overview: commercial CCTV, election & exam webcasting, residential security, and turnkey IT infrastructure rental across West Bengal and Pan-India.",
};

const PILLARS = [
  {
    code: "01",
    title: "Coverage Area",
    desc: "Complete technical deployment across all 23 districts of West Bengal and outstation states nationwide.",
    Icon: MapPin,
  },
  {
    code: "02",
    title: "Project Scale",
    desc: "From single residential systems to multi-venue election booths and university examination halls.",
    Icon: Landmark,
  },
  {
    code: "03",
    title: "Specialized Service Lines",
    desc: `${SERVICES.length} dedicated lines covering CCTV rental, permanent install, webcasting, IT rental, and maintenance.`,
    Icon: Camera,
  },
  {
    code: "04",
    title: "Rapid Mobilization",
    desc: "Fast local site inspections across Purba Bardhaman and structured mobilization for outstation deployments.",
    Icon: Zap,
  },
  {
    code: "05",
    title: "Authorized Hardware",
    desc: "Authentic CP Plus, TrueView & NexusView cameras paired with surveillance-rated storage and clean cabling.",
    Icon: Building2,
  },
  {
    code: "06",
    title: "Portal-Backed Operations",
    desc: "Role-protected operations platform for verified staff IDs, QR equipment manifests, and GST billing.",
    Icon: ShieldCheck,
  },
];

const QUICK_ROUTES = [
  { title: "Business Security", desc: "Offices, retail & warehouses", href: "/business-security", Icon: Building2 },
  { title: "Election & Exams", desc: "Webcasting & booth monitoring", href: "/election-cctv", Icon: Landmark },
  { title: "Home & Event Rental", desc: "Residences & festival pandals", href: "/home-security", Icon: Camera },
  { title: "IT & Control Rooms", desc: "Workstations, displays & NVR", href: "/it-rental", Icon: Server },
];

export default function OverviewPage() {
  return (
    <div className="art-page">
      <div className="art-page-inner">
        <header className="board-page-hero">
          <div className="board-page-hero-inner">
            <div className="board-page-hero-copy">
              <div className="board-page-eyebrow">
                <span>02</span> SOLUTIONS OVERVIEW
              </div>
              <h1>
                Complete Security
                <br />
                Ecosystem
              </h1>
              <p>
                From site survey and camera design to rapid field deployment and portal oversight — one accountable
                team for West Bengal and pan-India surveillance infrastructure.
              </p>
              <div className="board-page-actions">
                <Link href="/packages" className="ds-btn-signal art-btn-lg">
                  Configure Package <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/booking" className="ds-btn-glass art-btn-lg">
                  Book Site Survey
                </Link>
              </div>
            </div>
            <div className="board-page-visual" aria-label="Security architecture visual">
              <div className="board-camera-art" />
            </div>
          </div>
        </header>

        <section className="art-section" aria-label="Quick solution routes">
          <div className="board-card-strip">
            {QUICK_ROUTES.map(({ title, desc, href, Icon }) => (
              <Link
                key={href}
                href={href}
                className="board-card"
                style={{ textDecoration: "none", display: "block" }}
              >
                <span className="board-card-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="art-section" aria-labelledby="solutions-pillars-heading">
          <div className="art-section-head">
            <div>
              <div className="board-page-eyebrow">Capabilities</div>
              <h2 id="solutions-pillars-heading" className="art-section-title">
                Built for real-world deployment
              </h2>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.25rem",
            }}
          >
            {PILLARS.map(({ code, title, desc, Icon }) => (
              <article key={code} className="board-card">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "0.85rem",
                  }}
                >
                  <span>{code}</span>
                  <span className="board-card-icon" style={{ marginBottom: 0 }} aria-hidden="true">
                    <Icon size={17} />
                  </span>
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="art-section">
          <div className="board-card-strip" style={{ marginBottom: "1.25rem" }}>
            <article className="board-card">
              <span>DEPLOYMENTS</span>
              <h3>Permanent &amp; Rental</h3>
              <p>Flexible commercial installs or short-term event, exam, and election packages.</p>
            </article>
            <article className="board-card">
              <span>DOCUMENTATION</span>
              <h3>GST Invoices &amp; Challans</h3>
              <p>Itemized quotes, equipment manifests, and verified technician handover receipts.</p>
            </article>
            <article className="board-card">
              <span>RESPONSE</span>
              <h3>Callback &amp; WhatsApp Desk</h3>
              <p>Direct technical coordination from Purbasthali across West Bengal &amp; pan-India.</p>
            </article>
          </div>
          <div
            className="board-card"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1.5rem",
              padding: "2rem",
            }}
          >
            <div>
              <div className="board-page-eyebrow" style={{ marginBottom: "0.5rem" }}>
                <CheckCircle2 size={14} style={{ display: "inline", marginRight: 6 }} />
                Ready to plan
              </div>
              <h3 style={{ fontSize: "1.45rem", margin: 0 }}>Need a tailored surveillance layout?</h3>
              <p style={{ marginTop: "0.4rem", marginBottom: 0 }}>
                Explore our detailed services guide or schedule a callback with our Purbasthali team.
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <Link href="/services" className="ds-btn-signal art-btn-lg">
                View Services Guide
              </Link>
              <Link href="/contact" className="ds-btn-glass art-btn-lg">
                Contact Desk
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
