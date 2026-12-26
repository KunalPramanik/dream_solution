import Link from "next/link";
import { ArtPageHero, WorkflowVisual } from "../../components/art/ArtPageHero";
import { Reveal } from "../../components/motion/MotionKit";

export const metadata = {
  title: "Business, Shop & Industrial CCTV | M/S Dream Solutions",
  description:
    "Commercial CCTV surveillance, POS billing counter cameras, warehouse NVR racks, and AMC support for shops, offices, and factories.",
};

const COMMERCIAL_BLUEPRINT = [
  {
    zone: "POS & Cash Counter",
    cameraType: "4MP / 5MP Indoor Dome",
    coverage: "Billing desk, cash drawer, customer queue & stock door",
    storage: "30–60 Days Continuous NVR + UPS",
  },
  {
    zone: "Warehouse & Loading Bay",
    cameraType: "IP67 Bullet + Motorized PTZ",
    coverage: "Truck gates, perimeter fencing, dispatch aisles",
    storage: "Dual-Stream NVR Rack + Surge Guard",
  },
  {
    zone: "Multi-Floor Office",
    cameraType: "PoE Turret Matrix",
    coverage: "Reception, server room, corridors, biometric entry",
    storage: "Central PoE Switch + Mobile Client View",
  },
  {
    zone: "Legacy System Upgrade",
    cameraType: "DVR-to-IP Hybrid Migration",
    coverage: "Retain usable coax runs while upgrading critical gates",
    storage: "Scheduled Preventive AMC & Drive Health Audit",
  },
];

export default function BusinessSecurityPage() {
  return (
    <main className="art-page">
      <div className="art-page-inner">
        <ArtPageHero
          index="03"
          kicker="COMMERCIAL & INDUSTRIAL SURVEILLANCE"
          title="Engineered for retail floors, offices and factories."
          lede="Structured NVR/PoE topologies with surge protection, UPS backup and preventive schedules so critical business footage stays available."
          variant="blueprint"
          actions={[
            { href: "/packages", label: "Configure commercial system", primary: true },
            { href: "/booking", label: "Schedule site audit" },
          ]}
          visual={
            <WorkflowVisual
              steps={[
                { title: "Site perimeter map", detail: "Entry, loading, POS and server zones" },
                { title: "Optics and cabling plan", detail: "PoE, IP67 and NVR topology" },
                { title: "Commission and maintenance", detail: "UPS, health checks and AMC" },
              ]}
            />
          }
        />

        <section className="art-section" aria-labelledby="commercial-topology-title">
          <div className="art-section-head">
            <div>
              <div className="art-eyebrow">Commercial topology</div>
              <h2 className="art-section-title" id="commercial-topology-title">
                Coverage mapped by operating zone.
              </h2>
            </div>
          </div>
          <div className="art-ledger">
            {COMMERCIAL_BLUEPRINT.map((row, i) => (
              <article className="art-ledger-row" key={row.zone}>
                <div className="art-ledger-num">{String(i + 1).padStart(2, "0")}</div>
                <h2>{row.zone}</h2>
                <p>
                  <b>{row.cameraType}</b>
                  <br />
                  {row.coverage}
                </p>
                <span className="art-ledger-tag">{row.storage}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="art-band" aria-labelledby="commercial-maintenance-title">
          <div className="art-page-inner art-two-col">
            <div>
              <div className="art-eyebrow">Preventive support</div>
              <h2 className="art-section-title" id="commercial-maintenance-title">
                AMC built around operational risk.
              </h2>
            </div>
            <div>
              <p className="art-section-lede">
                Scheduled lens calibration, hard-drive SMART diagnostics and rapid replacement support across West
                Bengal.
              </p>
              <div className="art-cta-row">
                <Link href="/requests" className="ds-btn-signal">
                  Request maintenance check
                </Link>
                <Link href="/contact" className="ds-btn-glass">
                  Speak to dispatch
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
