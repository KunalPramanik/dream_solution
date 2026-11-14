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
        k="LIVE OPERATIONS"
        t="Field Surveillance & Webcasting Feeds"
        p="Real-time multi-channel surveillance simulations across election booths, highway police nakas, university exam halls, festival pandals, and industrial complexes."
      />

      <LiveSurveillanceMatrix />

      <div style={{ marginTop: 36, display: "flex", flexWrap: "wrap", gap: 14 }}>
        <Link className="btn" href="/packages">
          Configure Custom Surveillance Package →
        </Link>
        <Link className="btn o" href="/services">
          Explore All 12 Service Lines
        </Link>
        <Link className="btn o" href="/contact">
          Request Field Technician Call Back
        </Link>
      </div>
    </section>
  );
}
