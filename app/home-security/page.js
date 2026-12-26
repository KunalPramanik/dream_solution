import Link from "next/link";
import CameraModel3D from "../../components/3d/CameraModel3D";
import { ArtPageHero, CoverageVisual } from "../../components/art/ArtPageHero";
import { Reveal } from "../../components/motion/MotionKit";

export const metadata = {
  title: "Home Security & Residential CCTV | M/S Dream Solutions",
  description:
    "Weather-sealed indoor dome, outdoor bullet, and Wi-Fi smart CCTV installations for homes, gates, driveways, and residential apartments.",
};

const RESIDENTIAL_ZONES = [
  {
    zone: "ZONE 01 · ENTRY GATE & DRIVEWAY",
    title: "IP67 Weather-Sealed Bullet Optics",
    detail:
      "Monsoon-sealed exterior housing with dual-light night IR for clear vehicle plates and boundary coverage after dusk.",
  },
  {
    zone: "ZONE 02 · LIVING & CORRIDOR",
    title: "Discreet Ceiling Dome & Wi-Fi",
    detail: "Compact indoor domes and two-way audio Wi-Fi nodes engineered to blend cleanly into residential ceilings.",
  },
  {
    zone: "ZONE 03 · RECORDING & MOBILE",
    title: "Concealed Conduit & NVR Playback",
    detail:
      "Surveillance-rated hard drive storage with neat PVC conduit runs and encrypted Android/iOS remote viewing.",
  },
];

export default function HomeSecurityPage() {
  return (
    <main className="art-page">
      <div className="art-page-inner">
        <ArtPageHero
          index="04"
          kicker="RESIDENTIAL ARCHITECTURE"
          title="Quiet protection built around your home."
          lede="Every residential layout is surveyed on site before a single cable is drawn — balancing gate clarity, discreet indoor placement and clean conduit work."
          variant="catalog"
          actions={[
            { href: "/booking", label: "Book home survey", primary: true },
            { href: "/packages", label: "View home packages" },
          ]}
          visual={
            <CoverageVisual zones={RESIDENTIAL_ZONES.map((zone) => ({ title: zone.title, detail: zone.detail }))} />
          }
        />

        <section className="art-section" aria-labelledby="residential-zones-title">
          <div className="art-section-head">
            <div>
              <div className="art-eyebrow">Residential coverage</div>
              <h2 className="art-section-title" id="residential-zones-title">
                Three zones, planned as one system.
              </h2>
            </div>
          </div>
          <div className="art-zone-list">
            {RESIDENTIAL_ZONES.map((item, i) => (
              <article className="art-zone-row" key={item.zone}>
                <div className="art-zone-num">{String(i + 1).padStart(2, "0")}</div>
                <div>
                  <div className="art-zone-kicker">{item.zone}</div>
                  <h3>{item.title}</h3>
                </div>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="art-band" aria-labelledby="residential-hardware-title">
          <div
            className="art-page-inner art-two-col--wide-right"
            style={{ display: "grid", gap: "clamp(20px, 3vw, 40px)" }}
          >
            <div>
              <div className="art-eyebrow">Illustrative hardware</div>
              <h2 className="art-section-title" id="residential-hardware-title">
                See the optical form before deployment.
              </h2>
              <p className="art-section-lede">
                Procedural 3D hardware is used only as a visual aid and is not represented as an exact manufacturer
                model.
              </p>
            </div>
            <div className="art-panel--soft art-panel" style={{ minHeight: 360 }}>
              <CameraModel3D model="turret" nightMode={false} interactive height={340} />
            </div>
          </div>
        </section>

        <section className="art-section">
          <div className="art-cta-row">
            <Link href="/booking" className="ds-btn-signal">
              Book home survey
            </Link>
            <Link href="/packages" className="ds-btn-glass">
              View home packages
            </Link>
            <Link href="/contact" className="ds-btn-glass">
              Request call back
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
