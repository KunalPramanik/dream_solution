import Link from "next/link";
import LocalizedText from "../../components/ui/LocalizedText";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";
import { CO, BRANDS } from "../../lib/data";

export const metadata = {
  title: "About Us – M/S Dream Solutions",
  description:
    "About M/S Dream Solutions, Proprietor Gopal Chakraborty, and our surveillance and IT rental operations.",
};

const PILLARS = [
  {
    code: "01 / FIELD ACCOUNTABILITY",
    title: "Proprietor-Led Operations",
    detail: `Headquartered at Kasthasali, Purbasthali, Purba Bardhaman (WB 713513) and led directly by ${CO.owner} (${CO.title}).`,
  },
  {
    code: "02 / GEOGRAPHIC REACH",
    title: "23 Districts + Pan-India",
    detail:
      "Permanent residential and commercial installations across West Bengal, plus mobile election and institutional teams pan-India.",
  },
  {
    code: "03 / TRANSPARENT TERMS",
    title: "Itemized Quotes & Clean Cabling",
    detail:
      "Surveillance-rated hard drives, neat concealed conduit work, and plain-language rental & security deposit receipts.",
  },
];

export default function AboutPage() {
  return (
    <section style={{ maxWidth: 1320, margin: "0 auto", padding: "clamp(96px, 10vw, 128px) var(--site-pad-x) 64px" }}>
      <Reveal>
        <div style={{ marginBottom: 28 }}>
          <Route3DBanner
            variant="about"
            kicker="FIELD ACCOUNTABILITY"
            caption="Proprietor-led surveillance engineering across West Bengal"
            height={180}
          />
        </div>
      </Reveal>
      <div className="ds-editorial-split" style={{ marginBottom: 36 }}>
        <div>
          <span className="ds-kicker" style={{ color: "var(--color-accent)" }}>
            ABOUT M/S DREAM SOLUTIONS
          </span>
          <h1
            style={{
              margin: "10px 0 14px",
              fontSize: "clamp(34px, 4.6vw, 56px)",
              lineHeight: 1.04,
              color: "var(--color-text)",
            }}
          >
            <LocalizedText k="pages.aboutTitle" fallback="People behind the picture." />
          </h1>
          <p style={{ margin: 0, fontSize: 16.5, lineHeight: 1.65, color: "var(--color-text-muted)", maxWidth: 620 }}>
            {CO.name} is a proprietorship directed by {CO.owner} ({CO.title}), delivering permanent CCTV engineering,
            live election/exam webcasting, and IT hardware rental across West Bengal and pan-India.
          </p>
        </div>

        <div className="ds-arch-frame" style={{ padding: "22px 24px" }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "var(--color-accent)",
              marginBottom: 8,
            }}
          >
            AUTHORIZED HARDWARE ECOSYSTEM
          </div>
          <p style={{ margin: "0 0 14px", fontSize: 14, lineHeight: 1.55, color: "var(--color-text-muted)" }}>
            We deploy original, manufacturer-backed cameras, NVRs, and surveillance-grade drives from verified partners:
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {BRANDS.slice(0, 8).map((brand) => (
              <span
                key={brand}
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "6px 12px",
                  borderRadius: 6,
                  background: "var(--color-surface-2)",
                  color: "var(--color-text)",
                  border: "1px solid var(--color-border-subtle)",
                }}
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))",
          gap: 18,
          marginBottom: 32,
        }}
      >
        {PILLARS.map((p) => (
          <div key={p.code} className="ds-arch-frame" style={{ padding: "20px 22px" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-accent)" }}>
              {p.code}
            </div>
            <h2 style={{ margin: "8px 0 6px", fontSize: 19, fontWeight: 700, color: "var(--color-text)" }}>
              {p.title}
            </h2>
            <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.6, color: "var(--color-text-muted)" }}>{p.detail}</p>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link className="ds-btn-signal" href="/services" style={{ minHeight: 44 }}>
          View All Services →
        </Link>
        <Link className="ds-btn-glass" href="/packages" style={{ minHeight: 44 }}>
          Live Cost Estimator
        </Link>
        <Link className="ds-btn-glass" href="/contact" style={{ minHeight: 44 }}>
          Contact Dispatch Desk
        </Link>
      </div>
    </section>
  );
}
