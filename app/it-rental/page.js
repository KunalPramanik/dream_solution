import Link from "next/link";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";

export const metadata = {
  title: "IT Hardware Rental – Laptops, Monitors & Printers | M/S Dream Solutions",
  description:
    "Short-term and project-based rental of laptops, desktop workstations, control-room monitors, and printers for offices, exams, and election hubs.",
};

const IT_SPECS = [
  {
    category: "Command Laptops & Desktops",
    spec: "Pre-imaged Windows/Ubuntu, NVR VMS ready, SSD storage",
    useCase: "Election control rooms, exam verification desks, temporary offices",
    term: "Daily / Weekly / Monthly",
  },
  {
    category: "Control-Room Monitors",
    spec: "22-inch to 43-inch Full HD HDMI/VGA continuous-duty panels",
    useCase: "Multi-camera NVR quad-view and strongroom wall monitoring",
    term: "Paired or Standalone",
  },
  {
    category: "Printers & Networking",
    spec: "Laser printers, Gigabit PoE switches, 4G failover routers",
    useCase: "Field documentation, multi-camera backbone switching, uplink",
    term: "On-Site Commissioned",
  },
  {
    category: "Heavy-Duty UPS Backup",
    spec: "Line-interactive & pure sine wave battery backup units",
    useCase: "Uninterrupted camera + router + monitor operation during cuts",
    term: "Load-Matched Delivery",
  },
];

export default function ItRentalPage() {
  return (
    <section style={{ maxWidth: 1320, margin: "0 auto", padding: "clamp(96px, 10vw, 128px) var(--site-pad-x) 64px" }}>
      <div style={{ maxWidth: 740, marginBottom: 30 }}>
        <span className="ds-kicker" style={{ color: "var(--color-accent)" }}>
          IT &amp; CONTROL-ROOM HARDWARE
        </span>
        <h1
          style={{
            margin: "10px 0 12px",
            fontSize: "clamp(32px, 4.4vw, 52px)",
            lineHeight: 1.06,
            color: "var(--color-text)",
          }}
        >
          Workstations, displays &amp; backup power on demand.
        </h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: "var(--color-text-muted)" }}>
          Pre-tested laptops, control-room displays, printers, and UPS units rented alongside CCTV deployments or as
          standalone office infrastructure.
        </p>
      </div>

      <Reveal>
        <div style={{ marginBottom: 28 }}>
          <Route3DBanner
            variant="packages"
            kicker="CONTROL ROOM HARDWARE"
            caption="Workstations, displays & backup power units"
            height={190}
          />
        </div>
      </Reveal>

      <div className="ds-arch-frame" style={{ overflowX: "auto", marginBottom: 28 }}>
        <table className="ds-spec-ledger">
          <thead>
            <tr>
              <th>Equipment Class</th>
              <th>Technical Readiness</th>
              <th>Typical Deployment</th>
              <th>Rental Structure</th>
            </tr>
          </thead>
          <tbody>
            {IT_SPECS.map((item) => (
              <tr key={item.category}>
                <td style={{ fontWeight: 700, color: "var(--color-text)" }}>{item.category}</td>
                <td style={{ color: "var(--color-text-muted)" }}>{item.spec}</td>
                <td style={{ color: "var(--color-text-muted)" }}>{item.useCase}</td>
                <td style={{ color: "var(--color-accent)", fontWeight: 600 }}>{item.term}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/booking" className="ds-btn-signal" style={{ minHeight: 44 }}>
          Request IT Rental ↗
        </Link>
        <Link href="/packages" className="ds-btn-glass" style={{ minHeight: 44 }}>
          Estimate Bundle
        </Link>
      </div>
    </section>
  );
}
