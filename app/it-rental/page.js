import Link from "next/link";
import { ArtPageHero, CatalogVisual } from "../../components/art/ArtPageHero";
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
    <main className="art-page">
      <div className="art-page-inner">
        <ArtPageHero
          index="06"
          kicker="IT & CONTROL-ROOM HARDWARE"
          title="Workstations, displays and backup power on demand."
          lede="Pre-tested laptops, control-room displays, printers and UPS units rented alongside CCTV deployments or as standalone office infrastructure."
          variant="catalog"
          actions={[
            { href: "/booking", label: "Request IT rental", primary: true },
            { href: "/packages", label: "Estimate bundle" },
          ]}
          visual={
            <CatalogVisual
              name="Control-room workstation"
              specs={[
                { label: "Display", value: "HD HDMI/VGA" },
                { label: "Compute", value: "NVR-ready" },
                { label: "Backup", value: "Load-matched UPS" },
                { label: "Term", value: "Daily/monthly" },
              ]}
            />
          }
        />

        <section className="art-section" aria-labelledby="it-catalogue-title">
          <div className="art-section-head">
            <div>
              <div className="art-eyebrow">IT rental catalogue</div>
              <h2 className="art-section-title" id="it-catalogue-title">
                Hardware matched to the room, load and term.
              </h2>
            </div>
          </div>
          <div className="art-ledger">
            {IT_SPECS.map((item, i) => (
              <article className="art-ledger-row" key={item.category}>
                <div className="art-ledger-num">{String(i + 1).padStart(2, "0")}</div>
                <h2>{item.category}</h2>
                <p>
                  <b>{item.spec}</b>
                  <br />
                  {item.useCase}
                </p>
                <span className="art-ledger-tag">{item.term}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="art-band" aria-labelledby="it-support-title">
          <div className="art-page-inner art-two-col">
            <div>
              <div className="art-eyebrow">Commissioned readiness</div>
              <h2 className="art-section-title" id="it-support-title">
                Delivered prepared, not merely delivered.
              </h2>
            </div>
            <div>
              <p className="art-section-lede">
                Systems can be prepared for election control rooms, exam verification desks, temporary offices and
                surveillance monitoring.
              </p>
              <div className="art-cta-row">
                <Link href="/booking" className="ds-btn-signal">
                  Request rental
                </Link>
                <Link href="/contact" className="ds-btn-glass">
                  Ask about configuration
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
