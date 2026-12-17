import Link from "next/link";
import { Head, Card } from "../../components/UI";

export const metadata = {
  title: "Business, Shop & Industrial CCTV | M/S Dream Solutions",
  description:
    "Commercial CCTV surveillance, POS billing counter cameras, warehouse NVR racks, and AMC support for shops, offices, and factories.",
};

const BIZ_FEATURES = [
  { code: "01", title: "Retail & Cash Counter Clarity", desc: "High-definition 4MP/5MP indoor dome coverage for billing desks, stock rooms, and entry doors." },
  { code: "02", title: "Factory & Warehouse Matrices", desc: "Long-range bullet and motorized PTZ cameras engineered for loading bays, yards, and godowns." },
  { code: "03", title: "Central NVR & UPS Redundancy", desc: "Structured rack cabling with surge protection and backup power to prevent recording gaps." },
  { code: "04", title: "Preventive AMC & Upgrades", desc: "Scheduled lens cleaning, drive health audits, and legacy DVR-to-IP migration." },
];

export default function BusinessSecurityPage() {
  return (
    <section>
      <Head
        k="BUSINESS SECURITY"
        t="Built for shops, offices & factories."
        p="Commercial-grade NVR/DVR surveillance architectures designed to eliminate blind spots across retail floors and industrial perimeters."
        sceneVariant="services"
      />
      <div className="grid">
        {BIZ_FEATURES.map((f) => (
          <Card key={f.code} cam={f.code} t={f.title}>
            <p style={{ lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/packages" className="ds-btn-signal">
          Configure Commercial System ↗
        </Link>
        <Link href="/booking" className="ds-btn-glass">
          Schedule Site Audit
        </Link>
      </div>
    </section>
  );
}
