import Link from "next/link";
import { Head, Card } from "../../components/UI";

export const metadata = {
  title: "Election, Exam & Festival CCTV Rental | M/S Dream Solutions",
  description:
    "Rapid-deployment temporary CCTV rental for Parliamentary/Assembly elections, board & university exams, Puja pandals, and public events.",
};

const EVENT_FEATURES = [
  { code: "01", title: "Election Booths & Strongrooms", desc: "Multi-SIM 4G failover webcasting, dual recording redundancy, and 24/7 on-site technical operators." },
  { code: "02", title: "Examination Centres", desc: "Zero blind-spot classroom, corridor, and question-paper room coverage for board and university exams." },
  { code: "03", title: "Puja Pandals & Public Festivals", desc: "Short-term high-traffic crowd monitoring, entry/exit tracking, and prompt post-event dismantling." },
  { code: "04", title: "Power-Backed Rapid Setup", desc: "Pre-tested camera kits, UPS backup, and weather-sealed cabling delivered and commissioned on schedule." },
];

export default function ElectionCctvPage() {
  return (
    <section>
      <Head
        k="ELECTION & EVENT CCTV"
        t="Rapid, high-compliance temporary surveillance."
        p="Turnkey CCTV rental and live webcasting for elections, examination halls, Puja pandals, and large-scale public gatherings."
        sceneVariant="services"
      />
      <div className="grid">
        {EVENT_FEATURES.map((f) => (
          <Card key={f.code} cam={f.code} t={f.title}>
            <p style={{ lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/booking" className="ds-btn-signal">
          Book Event Rental ↗
        </Link>
        <Link href="/packages" className="ds-btn-glass">
          View Election Bundles
        </Link>
      </div>
    </section>
  );
}
