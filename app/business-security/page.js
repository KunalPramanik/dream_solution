import Link from "next/link";
import Route3DBanner from "../../components/3d/Route3DBanner";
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
    <section style={{ maxWidth: 1320, margin: "0 auto", padding: "clamp(96px, 10vw, 128px) var(--site-pad-x) 64px" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 20,
          marginBottom: 32,
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <span className="ds-kicker" style={{ color: "var(--color-accent)" }}>
            COMMERCIAL &amp; INDUSTRIAL SURVEILLANCE
          </span>
          <h1
            style={{
              margin: "10px 0 12px",
              fontSize: "clamp(32px, 4.4vw, 52px)",
              lineHeight: 1.06,
              color: "var(--color-text)",
            }}
          >
            Engineered for retail floors, offices &amp; factories.
          </h1>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: "var(--color-text-muted)" }}>
            Structured NVR/PoE topologies with surge protection, UPS backup, and preventive AMC schedules so critical
            business footage never drops.
          </p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link href="/packages" className="ds-btn-signal" style={{ minHeight: 44 }}>
            Configure Commercial System ↗
          </Link>
          <Link href="/booking" className="ds-btn-glass" style={{ minHeight: 44 }}>
            Schedule Site Audit
          </Link>
        </div>
      </div>

      <Reveal>
        <div style={{ marginBottom: 28 }}>
          <Route3DBanner
            variant="services"
            kicker="COMMERCIAL TOPOLOGY"
            caption="Interactive 3D PoE & NVR hardware telemetry"
            height={190}
          />
        </div>
      </Reveal>

      <div className="ds-arch-frame" style={{ overflowX: "auto", marginBottom: 28 }}>
        <table className="ds-spec-ledger">
          <thead>
            <tr>
              <th>Operational Zone</th>
              <th>Recommended Optics</th>
              <th>Primary Coverage</th>
              <th>Storage &amp; Redundancy</th>
            </tr>
          </thead>
          <tbody>
            {COMMERCIAL_BLUEPRINT.map((row) => (
              <tr key={row.zone}>
                <td style={{ fontWeight: 700, color: "var(--color-text)" }}>{row.zone}</td>
                <td style={{ color: "var(--color-accent)", fontWeight: 600 }}>{row.cameraType}</td>
                <td style={{ color: "var(--color-text-muted)" }}>{row.coverage}</td>
                <td style={{ color: "var(--color-text)" }}>{row.storage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div
        className="ds-arch-frame"
        style={{
          padding: "20px 24px",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-accent)" }}>
            PREVENTIVE AMC &amp; UPGRADES
          </div>
          <p style={{ margin: "4px 0 0", fontSize: 14.5, color: "var(--color-text-muted)" }}>
            Scheduled quarterly lens calibration, hard-drive SMART diagnostics, and rapid replacement support across
            West Bengal.
          </p>
        </div>
        <Link href="/requests" className="ds-btn-glass" style={{ minHeight: 44 }}>
          Request Maintenance Check
        </Link>
      </div>
    </section>
  );
}
