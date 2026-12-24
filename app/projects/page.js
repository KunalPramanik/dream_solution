import { Head, Card } from "../../components/UI";
import Link from "next/link";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";
import { PROJECTS } from "../../lib/data";

export const metadata = {
  title: "Projects – M/S Dream Solutions",
  description:
    "Surveillance projects delivered across West Bengal and nationwide for elections, university exams, industrial plants, and festivals.",
};

export default function ProjectsPage() {
  return (
    <section>
      <Head
        k="PROJECTS"
        t="Security in the field."
        p="A showcase of surveillance and election / exam deployments across all districts of West Bengal and pan-India locations."
      />
      <Reveal>
        <div style={{ marginBottom: 24 }}>
          <Route3DBanner
            variant="services"
            kicker="FIELD DEPLOYMENT LOG"
            caption="Election booths, exam centres, industrial & Puja sites"
            height={175}
          />
        </div>
      </Reveal>
      <Reveal delay={60}>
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
      </Reveal>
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
