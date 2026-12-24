import Link from "next/link";
import { Head, Card } from "../../components/UI";
import { CO } from "../../lib/data";

export const metadata = {
  title: "Service Areas – West Bengal & Pan-India Operations | M/S Dream Solutions",
  description:
    "District-by-district CCTV installation and rental coverage across Purba Bardhaman, Kolkata, Howrah, Hooghly, Durgapur, Siliguri, and pan-India election/exam deployments.",
};

const COVERAGE_ZONES = [
  {
    code: "HQ · PURBA BARDHAMAN",
    title: "Purbasthali, Kalna, Katwa & Bardhaman",
    detail:
      "Same-day site surveys, permanent home/shop wiring, and rapid technician dispatch from our Purbasthali headquarters.",
  },
  {
    code: "SOUTH BENGAL",
    title: "Kolkata, Howrah, Hooghly, Nadia & 24 Parganas",
    detail: "Commercial showrooms, offices, factories, Puja pandals, and residential apartment CCTV installations.",
  },
  {
    code: "INDUSTRIAL BELT",
    title: "Durgapur, Asansol, Paschim Bardhaman & Bankura",
    detail: "Heavy-duty IP67 outdoor bullet arrays, warehouse NVR racks, and perimeter night-vision monitoring.",
  },
  {
    code: "NORTH BENGAL & PAN-INDIA",
    title: "Siliguri, Malda, Murshidabad & Multi-State Projects",
    detail:
      "Dedicated mobile engineering crews for Parliamentary/Assembly elections, university exams, and large institutional venues.",
  },
];

export default function ServiceAreasPage() {
  return (
    <section>
      <Head
        k="SERVICE AREAS"
        t="Local accountability. Pan-India reach."
        p={`Headquartered at ${CO.address}, serving all 23 districts of West Bengal and pan-India election & examination deployments.`}
        sceneVariant="about"
      />
      <div className="grid">
        {COVERAGE_ZONES.map((z) => (
          <Card key={z.code} cam={z.code} t={z.title}>
            <p style={{ lineHeight: 1.6, margin: 0 }}>{z.detail}</p>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/booking" className="ds-btn-signal">
          Check Site Availability ↗
        </Link>
        <Link href="/packages" className="ds-btn-glass">
          Estimate Setup
        </Link>
      </div>
    </section>
  );
}
