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
        t="Security in the field."
        p="A showcase of surveillance and election / exam deployments across all districts of West Bengal and pan-India locations."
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
        <Link className="ds-btn-signal" href="/packages">
          Configure package ↗
        </Link>
        <Link className="ds-btn-glass" href="/contact">
          Request call back
        </Link>
      </div>
    </section>
  );
}
