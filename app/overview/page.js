import { Head, Card } from "../../components/UI";
import Counter from "../../components/Counter";
import Link from "next/link";
import { STATS, SERVICES } from "../../lib/data";

export const metadata = {
  title: "Overview – M/S Dream Solutions",
  description: "Executive summary and capabilities overview of M/S Dream Solutions.",
};

export default function OverviewPage() {
  return (
    <section>
      <Head
        k="OVERVIEW"
        t="The whole picture."
        p="From planning a system to coordinating field operations — full-service surveillance contracting and IT infrastructure across West Bengal and Pan-India."
      />

      <div className="stats">
        {STATS.map(([n, s, l]) => (
          <div key={l}>
            <Counter n={n} s={s} />
            <span>{l}</span>
          </div>
        ))}
      </div>

      <div className="grid" style={{ marginTop: 30 }}>
        <Card t="Coverage Area" cam="STAT 01">
          <p style={{ lineHeight: 1.6 }}>
            Complete technical deployment across all 23 districts of West Bengal and other states nationwide.
          </p>
        </Card>
        <Card t="Project Scale" cam="STAT 02">
          <p style={{ lineHeight: 1.6 }}>
            From single residential systems to massive thousand-camera election booths and university examination halls.
          </p>
        </Card>
        <Card t="Comprehensive Services" cam="STAT 03">
          <p style={{ lineHeight: 1.6 }}>
            {SERVICES.length} specialized service lines covering CCTV rental, permanent install, webcasting, IT rental,
            and maintenance.
          </p>
        </Card>
        <Card t="Rapid Turnaround" cam="STAT 04">
          <p style={{ lineHeight: 1.6 }}>
            Same-day local site inspections across Purba Bardhaman and Nadia; 24-48 hour mobilization for outstation
            election work.
          </p>
        </Card>
        <Card t="Genuine Hardware" cam="STAT 05">
          <p style={{ lineHeight: 1.6 }}>
            100% authentic CP Plus, TrueView, NexusView, Hikvision, and Dahua cameras with surveillance-rated storage.
          </p>
        </Card>
        <Card t="Digital Staff Management" cam="STAT 06">
          <p style={{ lineHeight: 1.6 }}>
            Proprietary mobile app and private console for geofenced technician attendance, stock control, and incident
            reporting.
          </p>
        </Card>
      </div>

      <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link className="btn" href="/packages">
          Configure System Package →
        </Link>
        <Link className="btn o" href="/services">
          View Detailed Services Guide
        </Link>
        <Link className="btn o" href="/contact">
          Request Site Visit
        </Link>
      </div>
    </section>
  );
}
