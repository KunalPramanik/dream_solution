import { Head } from "../../components/UI";
import LiveSurveillanceMatrix from "../../components/LiveSurveillanceMatrix";
import Link from "next/link";

export const metadata = {
  title: "Live Surveillance Feeds & Field Deployments – M/S Dream Solutions",
  description:
    "Simulated 15-second real CCTV feeds of election booth webcasting, highway police naka checking, exam halls, and festival puja crowd surveillance.",
};

export default function LiveFeedsPage() {
  return (
    <section>
      <Head
        k="LIVE FEEDS DEMO"
        t="One view. Every angle."
        p="Explore a simulated multi-camera monitoring experience across election booths, highway police nakas, university exam halls, festival pandals, and industrial complexes."
      />

      <LiveSurveillanceMatrix />

      <div style={{ marginTop: 36, display: "flex", flexWrap: "wrap", gap: 14 }}>
        <Link className="ds-btn-signal" href="/packages">
          Configure package ↗
        </Link>
        <Link className="ds-btn-glass" href="/services">
          Explore all services
        </Link>
        <Link className="ds-btn-glass" href="/contact">
          Request call back
        </Link>
      </div>
    </section>
  );
}
