import Link from "next/link";
import { Head } from "../../components/UI";
import { GlassPanel } from "../../components/ui/index";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";

export const metadata = {
  title: "Deployment Architecture & Monitoring – M/S Dream Solutions",
  description:
    "How Dream Solutions structures multi-camera NVR monitoring, encrypted remote viewing, and standby power for elections, exams, and commercial sites.",
};

const MONITORING_SCENARIOS = [
  {
    code: "01 / ELECTION & EXAM",
    title: "Centralised NVR & compliance logging",
    desc: "Local NVR archiving with dual-SIM 4G failover routers and UPS backup for uninterrupted venue recording.",
  },
  {
    code: "02 / COMMERCIAL & FACTORY",
    title: "Multi-zone perimeter & gate coverage",
    desc: "Structured PoE cabling, weatherproof IP67 bullet cameras, and indoor dome units mapped during our site survey.",
  },
  {
    code: "03 / PUJA & FESTIVALS",
    title: "Temporary high-traffic crowd supervision",
    desc: "Rapid deployment, dedicated local monitor desk, and scheduled dismantling after event completion.",
  },
];

export default function LiveFeedsPage() {
  return (
    <main className="art-page">
      <div className="art-page-inner">
        <header className="art-page-hero art-page-hero--video">
          <div className="art-page-hero-inner">
            <div className="art-page-hero-copy">
              <div className="art-page-hero-kicker">
                <span className="art-index">16</span>MONITORING ARCHITECTURE
              </div>
              <h1>One view. Every angle.</h1>
              <p className="art-page-hero-lede">
                Public architecture only: understand how NVR, 4G failover and UPS-backed monitoring are organized.
                Private camera feeds are never exposed here.
              </p>
              <div className="art-page-hero-actions">
                <Link href="/booking" className="ds-btn-signal art-btn-lg">
                  Book a site visit
                </Link>
                <Link href="/packages" className="ds-btn-glass art-btn-lg">
                  Plan cameras
                </Link>
              </div>
            </div>
            <div className="art-page-hero-visual">
              <div className="art-hero-visual--video">
                <div className="art-video-tile">
                  <b>
                    <i />
                    CAM 01
                  </b>
                </div>
                <div className="art-video-tile">
                  <b>
                    <i />
                    CAM 02
                  </b>
                </div>
                <div className="art-video-tile">
                  <b>
                    <i />
                    CAM 03
                  </b>
                </div>
                <div className="art-video-tile">
                  <b>
                    <i />
                    CAM 04
                  </b>
                </div>
              </div>
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="art-ledger">
            {MONITORING_SCENARIOS.map((item, i) => (
              <article className="art-ledger-row" key={item.code}>
                <div className="art-ledger-num">{String(i + 1).padStart(2, "0")}</div>
                <h2>{item.title}</h2>
                <p>{item.desc}</p>
                <span className="art-ledger-tag">{item.code}</span>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
