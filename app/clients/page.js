import { Head } from "../../components/UI";
import Link from "next/link";
import { CLIENTS } from "../../lib/data";

export const metadata = {
  title: "Clients & Sectors – M/S Dream Solutions",
  description:
    "Organizations, government bodies, factories, exam centers, and communities served by M/S Dream Solutions.",
};

export default function ClientsPage() {
  return (
    <section>
      <Head
        k="CLIENTS"
        t="Built on trusted relationships."
        p="Institutional and government client portfolio across election offices, examination boards, universities, factories, residential complexes, and puja committees."
      />
      <div className="chips">
        {CLIENTS.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
      <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link className="ds-btn-signal" href="/contact">
          Start a conversation ↗
        </Link>
        <Link className="ds-btn-glass" href="/requests">
          Submit institutional request
        </Link>
      </div>
    </section>
  );
}
