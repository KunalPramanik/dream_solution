import Link from "next/link";
import { Head } from "../../components/UI";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";
import { HomeFaqAccordion } from "../../components/home/HomeInteractiveSections";

export const metadata = {
  title: "FAQ – CCTV Rental, Installation & Election Webcasting | M/S Dream Solutions",
  description:
    "Frequently asked questions on CCTV camera rental, permanent home and commercial installation, election webcasting, NVR/DVR storage, and site visits.",
};

export default function FaqPage() {
  return (
    <main className="art-page">
      <div className="art-page-inner art-page--narrow">
        <header className="art-page-hero art-page-hero--centered art-page-hero--document">
          <div className="art-page-hero-inner">
            <div className="art-page-hero-copy">
              <div className="art-page-hero-kicker">
                <span className="art-index">15</span>FREQUENTLY ASKED
              </div>
              <h1>Clear answers before you book.</h1>
              <p className="art-page-hero-lede">
                Site surveys, camera rentals, permanent installations, NVR storage and pan-India deployments.
              </p>
              <div className="art-page-hero-actions">
                <Link href="/booking" className="ds-btn-signal art-btn-lg">
                  Book a site visit
                </Link>
                <Link href="/contact" className="ds-btn-glass art-btn-lg">
                  Contact support
                </Link>
              </div>
            </div>
          </div>
        </header>
        <section className="art-section" aria-label="Frequently asked questions">
          <div className="art-panel--soft art-panel">
            <HomeFaqAccordion />
          </div>
        </section>
      </div>
    </main>
  );
}
