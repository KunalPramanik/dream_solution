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
    <div className="art-page">
      <div className="art-page-inner">
        <header className="board-page-hero">
          <div className="board-page-hero-inner">
            <div className="board-page-hero-copy">
              <div className="board-page-eyebrow">
                <span>09</span> OUR GALLERY
              </div>
              <h1>
                Security Projects <br />
                in the Field
              </h1>
              <p>
                Existing project records appear here. Real installation photographs remain clearly separated until
                owner-approved assets are available.
              </p>
              <div className="board-page-actions">
                <Link href="/packages" className="ds-btn-signal art-btn-lg">
                  Configure Package
                </Link>
                <Link href="/contact" className="ds-btn-glass art-btn-lg">
                  Request Callback
                </Link>
              </div>
            </div>
            <div className="board-page-visual" aria-label="Procedural gallery preview">
              <div className="board-building-art" />
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="art-section-head">
            <div>
              <div className="board-page-eyebrow">Project evidence</div>
              <h2 className="art-section-title">Existing project records</h2>
            </div>
          </div>
          <div className="board-card-strip">
            {PROJECTS.slice(0, 4).map((project, i) => (
              <article className="board-card" key={project.t}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <h3>{project.t}</h3>
                <p>{project.a}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="art-section">
          <div className="art-ledger">
            {PROJECTS.map((project, i) => (
              <article className="art-ledger-row" key={project.t}>
                <div className="art-ledger-num">{String(i + 1).padStart(2, "0")}</div>
                <h2>{project.t}</h2>
                <p>{project.d}</p>
                <span className="art-ledger-tag">{project.a}</span>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
