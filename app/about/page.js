import Link from "next/link";
import LocalizedText from "../../components/ui/LocalizedText";
import { ArtPageHero, EditorialVisual } from "../../components/art/ArtPageHero";
import { Reveal } from "../../components/motion/MotionKit";
import { CO, BRANDS } from "../../lib/data";

export const metadata = {
  title: "About Us – M/S Dream Solutions",
  description:
    "About M/S Dream Solutions, Proprietor Gopal Chakraborty, and our surveillance and IT rental operations.",
};

const PILLARS = [
  {
    code: "01 / FIELD ACCOUNTABILITY",
    title: "Proprietor-Led Operations",
    detail: `Headquartered at Kasthasali, Purbasthali, Purba Bardhaman (WB 713513) and led directly by ${CO.owner} (${CO.title}).`,
  },
  {
    code: "02 / GEOGRAPHIC REACH",
    title: "23 Districts + Pan-India",
    detail:
      "Permanent residential and commercial installations across West Bengal, plus mobile election and institutional teams pan-India.",
  },
  {
    code: "03 / TRANSPARENT TERMS",
    title: "Itemized Quotes & Clean Cabling",
    detail:
      "Surveillance-rated hard drives, neat concealed conduit work, and plain-language rental & security deposit receipts.",
  },
];

export default function AboutPage() {
  return (
    <div className="art-page board-page">
      <div className="art-page-inner">
        <header className="board-page-hero">
          <div className="board-page-hero-inner">
            <div className="board-page-hero-copy">
              <div className="board-page-eyebrow">
                <span>01</span> ABOUT US
              </div>
              <h1>
                Innovating Security,
                <br />
                Building Trust
              </h1>
              <p>
                M/S Dream Solutions is your trusted security partner, delivering CCTV and surveillance solutions for
                homes, offices, businesses and institutions.
              </p>
              <div className="board-page-actions">
                <Link href="/services" className="ds-btn-signal art-btn-lg">
                  Discover More
                </Link>
                <Link href="/contact" className="ds-btn-glass art-btn-lg">
                  Contact Dispatch
                </Link>
              </div>
            </div>
            <div className="board-page-visual" aria-label="Procedural architectural security environment">
              <div className="board-building-art" />
            </div>
          </div>
        </header>

        <section className="art-section" aria-labelledby="about-metrics">
          <div className="board-card-strip">
            <article className="board-card">
              <span>Leadership</span>
              <h3>Proprietor-led</h3>
              <p>
                {CO.owner}, {CO.title}
              </p>
            </article>
            <article className="board-card">
              <span>Coverage</span>
              <h3>23 Districts</h3>
              <p>West Bengal base with pan-India mobile teams</p>
            </article>
            <article className="board-card">
              <span>Hardware</span>
              <h3>Authorized Brands</h3>
              <p>CP Plus, TrueView &amp; NexusView systems</p>
            </article>
            <article className="board-card">
              <span>Support</span>
              <h3>24/7</h3>
              <p>Monitoring and support readiness</p>
            </article>
          </div>
        </section>

        <section className="art-section" aria-labelledby="about-mission">
          <div className="art-two-col">
            <div>
              <div className="board-page-eyebrow">Our mission</div>
              <h2 className="art-section-title">A considered security environment for every site.</h2>
            </div>
            <div>
              <p className="art-section-lede">
                Our work is led by proprietor Gopal Chakraborty and supported by field engineering, transparent terms
                and clear handover.
              </p>
              <div className="art-cta-row">
                <Link href="/booking" className="ds-btn-signal">
                  Schedule Survey
                </Link>
                <Link href="/packages" className="ds-btn-glass">
                  Plan Cameras
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
