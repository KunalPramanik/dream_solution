import Link from "next/link";
import { ArtPageHero, CoverageVisual } from "../../components/art/ArtPageHero";
import LocalizedText from "../../components/ui/LocalizedText";
import { GlassPanel } from "../../components/ui/index";
import { Reveal } from "../../components/motion/MotionKit";
import { ServiceCardShell } from "../../components/services/ServiceMotionGraphic";
import HowItWorksSection from "../../components/home/HowItWorksSection";
import { SERVICES, CAMERA_SYSTEM_GUIDE, CAMERA_RESOLUTIONS, BRANDS } from "../../lib/data";
import { readDB } from "../../lib/server";
import { CameraTypeViewer } from "../../components/3d/ViewfinderShowcase";

export const metadata = {
  title: "Services – CCTV, Election & Exam Webcasting, IT Rental",
  description:
    "CCTV rental & permanent installation, election surveillance all over India, examination CCTV & webcasting across West Bengal & Pan-India, and IT hardware rental.",
};

function getServiceGraphicKind(service) {
  const id = (service?.id || "").toLowerCase();
  if (id.includes("election") || id.includes("exam") || id.includes("puja") || id.includes("event")) {
    return "floorplan";
  }
  if (id.includes("amc") || id.includes("repair") || id.includes("maint")) {
    return "signal";
  }
  if (id.includes("it") || id.includes("laptop") || id.includes("monitor") || id.includes("rental")) {
    return "hardware";
  }
  return "cabling";
}

export default function ServicesPage() {
  let activeBrandList = BRANDS;
  try {
    const db = readDB();
    if (db.activeBrands) {
      activeBrandList = [
        ...(db.activeBrands.cctv || []),
        ...(db.activeBrands.it || []),
        ...(db.activeBrands.fire || []),
        ...(db.activeBrands.storage || []),
      ];
    }
  } catch {}

  return (
    <div className="art-page">
      <div className="art-page-inner">
        <header className="board-page-hero">
          <div className="board-page-hero-inner">
            <div className="board-page-hero-copy">
              <div className="board-page-eyebrow">
                <span>04</span> OUR SERVICES
              </div>
              <h1>
                Comprehensive Security Solutions
                <br />
                for Every Need
              </h1>
              <p>
                CCTV installation, NVR monitoring, elections, IT rental and maintenance arranged as clear deployment
                systems.
              </p>
              <div className="board-page-actions">
                <Link href="/packages" className="ds-btn-signal art-btn-lg">
                  Explore All Services
                </Link>
                <Link href="/contact" className="ds-btn-glass art-btn-lg">
                  Request Callback
                </Link>
              </div>
            </div>
            <div className="board-page-visual" aria-label="Procedural monitoring and optical hardware visual">
              <div className="board-camera-art" />
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="board-service-list">
            {SERVICES.map((service, i) => (
              <article className="board-service-row" key={service.id || service.t}>
                <div className="board-index">{String(i + 1).padStart(2, "0")}</div>
                <div>
                  <h3>{service.t}</h3>
                  <p>{service.d}</p>
                </div>
                <ul>
                  {service.i.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
