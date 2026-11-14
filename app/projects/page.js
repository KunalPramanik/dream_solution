import { Head, Card } from "../../components/UI";
import Link from "next/link";
import { PROJECTS } from "../../lib/data";

export const metadata = {
  title: "Projects – M/S Dream Solutions",
  description: "Surveillance projects delivered across West Bengal and nationwide for elections, university exams, industrial plants, and festivals.",
};

export default function ProjectsPage() {
  return (
    <section>
      <Head
        k="PROJECTS"
        t="Surveillance Deployments"
        p="Proven security, live webcasting, and infrastructure deployments across all districts of West Bengal and pan-India locations."
      />
      <div className="grid">
        {PROJECTS.map((p) => (
          <Card key={p.t} cam={p.l.toUpperCase()} t={p.t}>
            <p>{p.d}</p>
            <p className="mono" style={{ marginTop: 10, color: "var(--b)", fontSize: 13 }}>
              Location: {p.a}
            </p>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 30, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link className="btn" href="/packages">
          Configure Your Project Package →
        </Link>
        <Link className="btn o" href="/contact">
          Request Project Inspection &amp; Estimate
        </Link>
      </div>
    </section>
  );
}
