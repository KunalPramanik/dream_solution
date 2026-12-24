import Link from "next/link";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";

export const metadata = {
  title: "Election, Exam & Festival CCTV Rental | M/S Dream Solutions",
  description:
    "Rapid-deployment temporary CCTV rental for Parliamentary/Assembly elections, board & university exams, Puja pandals, and public events.",
};

const DEPLOYMENT_PHASES = [
  {
    phase: "STAGE 01 · PRE-EVENT SURVEY & MANIFEST",
    title: "Booth, Hall & Pandal Coverage Mapping",
    detail:
      "Camera counts, blind-spot angles, and NVR rack positions are locked into a signed manifest prior to dispatch.",
  },
  {
    phase: "STAGE 02 · RAPID COMMISSIONING",
    title: "4G Multi-SIM Failover & Strongroom Feeds",
    detail:
      "Pre-tested kits with dual recording redundancy and encrypted live webcasting commissioned on schedule across districts.",
  },
  {
    phase: "STAGE 03 · CONTINUOUS FIELD SUPPORT",
    title: "UPS Power Backup & On-Site Technicians",
    detail:
      "Dedicated field engineers monitor uptime, storage health, and power failover throughout polling, exams, or festival nights.",
  },
  {
    phase: "STAGE 04 · VERIFIED HANDOVER",
    title: "Clean Dismantling & Footage Archival",
    detail:
      "Prompt post-event tear-down with zero property damage and verified archive handover to authorized coordinators.",
  },
];

export default function ElectionCctvPage() {
  return (
    <section style={{ maxWidth: 1240, margin: "0 auto", padding: "clamp(96px, 10vw, 128px) var(--site-pad-x) 64px" }}>
      <Reveal>
        <div style={{ marginBottom: 28 }}>
          <Route3DBanner
            variant="booking"
            kicker="ELECTION & EXAM COMMAND"
            caption="Rapid 4G failover & strongroom telemetry"
            height={190}
          />
        </div>
      </Reveal>
      <div className="ds-editorial-split">
        <div>
          <span className="ds-kicker" style={{ color: "var(--color-accent)" }}>
            TEMPORARY HIGH-COMPLIANCE DEPLOYMENT
          </span>
          <h1
            style={{
              margin: "10px 0 14px",
              fontSize: "clamp(32px, 4.4vw, 52px)",
              lineHeight: 1.06,
              color: "var(--color-text)",
            }}
          >
            Election, Examination &amp; Festival CCTV.
          </h1>
          <p style={{ margin: "0 0 24px", fontSize: 16, lineHeight: 1.6, color: "var(--color-text-muted)" }}>
            Turnkey temporary surveillance and live webcasting engineered for Parliamentary/Assembly booths, board exam
            halls, and high-traffic Puja pandals.
          </p>

          <div className="ds-arch-frame" style={{ padding: "20px 22px", marginBottom: 24 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.08em",
                color: "var(--color-accent)",
                marginBottom: 8,
              }}
            >
              MISSION-CRITICAL READINESS
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14.5, lineHeight: 1.75, color: "var(--color-text)" }}>
              <li>Multi-SIM 4G failover routers for remote polling stations</li>
              <li>UPS battery backup paired with every NVR/DVR rack</li>
              <li>Pan-India mobile engineering teams for multi-district tenders</li>
            </ul>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <Link href="/booking" className="ds-btn-signal" style={{ minHeight: 44 }}>
              Book Event Rental ↗
            </Link>
            <Link href="/packages" className="ds-btn-glass" style={{ minHeight: 44 }}>
              View Election Bundles
            </Link>
          </div>
        </div>

        <div className="ds-arch-frame" style={{ padding: "22px 26px" }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "var(--color-text-muted)",
              marginBottom: 10,
            }}
          >
            DEPLOYMENT LIFECYCLE
          </div>
          <div className="ds-timeline-rail">
            {DEPLOYMENT_PHASES.map((step) => (
              <div key={step.phase} className="ds-timeline-step">
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-accent)" }}>
                  {step.phase}
                </div>
                <h2 style={{ margin: "4px 0 6px", fontSize: 17, fontWeight: 700, color: "var(--color-text)" }}>
                  {step.title}
                </h2>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.55, color: "var(--color-text-muted)" }}>
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
