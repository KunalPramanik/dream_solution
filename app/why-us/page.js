import { Head, Card } from "../../components/UI";
import LocalizedText from "../../components/ui/LocalizedText";
import Link from "next/link";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";
import { WHY } from "../../lib/data";

export const metadata = {
  title: "Why Us – M/S Dream Solutions",
  description: "Why choose M/S Dream Solutions for CCTV rental, election surveillance, and IT infrastructure.",
};

export default function WhyUsPage() {
  return (
    <main className="art-page">
      <div className="art-page-inner">
        <header className="art-page-hero art-page-hero--editorial">
          <div className="art-page-hero-inner">
            <div className="art-page-hero-copy">
              <div className="art-page-hero-kicker">
                <span className="art-index">14</span>WHY DREAM SOLUTIONS
              </div>
              <h1>
                <LocalizedText k="pages.whyUsTitle" fallback="Considered systems. Connected support." />
              </h1>
              <p className="art-page-hero-lede">
                <LocalizedText
                  k="pages.whyUsSubtitle"
                  fallback="A clear view of field experience, hardware standards, transparent pricing and fast local deployment."
                />
              </p>
              <div className="art-page-hero-actions">
                <Link className="ds-btn-signal art-btn-lg" href="/packages">
                  Configure package
                </Link>
                <Link className="ds-btn-glass art-btn-lg" href="/contact">
                  Request call back
                </Link>
              </div>
            </div>
            <div className="art-page-hero-visual">
              <div className="art-hero-visual--editorial">
                <div className="art-editorial-mark">
                  <span>WHY</span>
                  <span>
                    EVIDENCE-LED
                    <br />
                    DIFFERENTIATORS
                  </span>
                </div>
                <ul className="art-fact-list">
                  {WHY.slice(0, 4).map((item, i) => (
                    <li key={item[0]}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <b>{item[0]}</b>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="art-ledger">
            {WHY.map((item, i) => (
              <article className="art-ledger-row" key={item[0]}>
                <div className="art-ledger-num">{String(i + 1).padStart(2, "0")}</div>
                <h2>{item[0]}</h2>
                <p>{item[1]}</p>
                <span className="art-ledger-tag">Operating commitment</span>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
