import Link from "next/link";
import { ArtPageHero, WorkflowVisual } from "../../components/art/ArtPageHero";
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
    <main className="art-page">
      <div className="art-page-inner">
        <ArtPageHero
          index="05"
          kicker="TEMPORARY HIGH-COMPLIANCE DEPLOYMENT"
          title="Election, examination and festival CCTV."
          lede="Turnkey temporary surveillance and live webcasting engineered for Parliamentary/Assembly booths, board exam halls and high-traffic public events."
          variant="workflow"
          actions={[
            { href: "/booking", label: "Book event rental", primary: true },
            { href: "/packages", label: "View election bundles" },
          ]}
          visual={
            <WorkflowVisual steps={DEPLOYMENT_PHASES.map((step) => ({ title: step.title, detail: step.detail }))} />
          }
        />

        <section className="art-section" aria-labelledby="deployment-lifecycle-title">
          <div className="art-section-head">
            <div>
              <div className="art-eyebrow">Deployment lifecycle</div>
              <h2 className="art-section-title" id="deployment-lifecycle-title">
                Readiness from survey to verified handover.
              </h2>
            </div>
          </div>
          <div className="art-timeline">
            {DEPLOYMENT_PHASES.map((step, i) => (
              <article className="art-timeline-step" key={step.phase}>
                <small>{step.phase}</small>
                <h3>{step.title}</h3>
                <p>{step.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="art-band" aria-labelledby="mission-readiness-title">
          <div className="art-page-inner art-two-col">
            <div>
              <div className="art-eyebrow">Mission-critical readiness</div>
              <h2 className="art-section-title" id="mission-readiness-title">
                Failover, field support and archive handover.
              </h2>
            </div>
            <div className="art-kv-grid">
              <div className="art-kv">
                <span>Connectivity</span>
                <b>Multi-SIM 4G failover</b>
              </div>
              <div className="art-kv">
                <span>Power</span>
                <b>UPS at every NVR/DVR rack</b>
              </div>
              <div className="art-kv">
                <span>Coverage</span>
                <b>Pan-India mobile engineers</b>
              </div>
              <div className="art-kv">
                <span>Handover</span>
                <b>Clean dismantling and archive verification</b>
              </div>
            </div>
          </div>
        </section>

        <section className="art-section">
          <div className="art-cta-row">
            <Link href="/booking" className="ds-btn-signal">
              Book event rental
            </Link>
            <Link href="/packages" className="ds-btn-glass">
              View event packages
            </Link>
            <Link href="/contact" className="ds-btn-glass">
              Contact dispatch desk
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
