import { Head } from "../../components/UI";
import Link from "next/link";
import { CLIENTS } from "../../lib/data";

export const metadata = {
  title: "Clients & Sectors – M/S Dream Solutions",
  description: "Organizations, government bodies, factories, exam centers, and communities served by M/S Dream Solutions.",
};

export default function ClientsPage() {
  return (
    <section>
      <Head
        k="CLIENTS &amp; SECTORS"
        t="Who we serve"
        p="Serving election offices, state and central examination boards, universities, factories, residential complexes, and puja committees across West Bengal and India."
      />
      <div className="chips">
        {CLIENTS.map((c) => (
          <span key={c}>{c}</span>
        ))}
      </div>
      <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link className="btn" href="/contact">
          Inquire for Your Organization →
        </Link>
        <Link className="btn o" href="/requests">
          Submit Institutional / Contractor Request
        </Link>
      </div>
    </section>
  );
}
