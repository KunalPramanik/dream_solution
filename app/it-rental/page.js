import Link from "next/link";
import { Head, Card } from "../../components/UI";

export const metadata = {
  title: "IT Hardware Rental – Laptops, Monitors & Printers | M/S Dream Solutions",
  description:
    "Short-term and project-based rental of laptops, desktop workstations, control-room monitors, and printers for offices, exams, and election hubs.",
};

const IT_ITEMS = [
  { code: "01", title: "Laptops & Command Workstations", desc: "Pre-configured laptops and desktops for election control rooms, exam centres, and temporary offices." },
  { code: "02", title: "Control-Room Monitors", desc: "22-inch to 43-inch HDMI/VGA displays for multi-camera NVR quad-view monitoring." },
  { code: "03", title: "Printers & Peripherals", desc: "Laser printers, networking switches, 4G routers, and heavy-duty UPS backup units." },
  { code: "04", title: "Flexible Daily & Monthly Terms", desc: "Delivered, tested on site, and supported throughout your event or project duration." },
];

export default function ItRentalPage() {
  return (
    <section>
      <Head
        k="IT EQUIPMENT RENTAL"
        t="Workstations, displays & control-room gear."
        p="Reliable laptops, monitoring displays, printers, and power-backup equipment rented alongside or independent of CCTV setups."
        sceneVariant="packages"
      />
      <div className="grid">
        {IT_ITEMS.map((i) => (
          <Card key={i.code} cam={i.code} t={i.title}>
            <p style={{ lineHeight: 1.6, margin: 0 }}>{i.desc}</p>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/booking" className="ds-btn-signal">
          Request IT Rental ↗
        </Link>
        <Link href="/packages" className="ds-btn-glass">
          Estimate Bundle
        </Link>
      </div>
    </section>
  );
}
