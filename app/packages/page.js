import { Suspense } from "react";
import { Calculator, HardDrive, Layers } from "lucide-react";
import PackageBuilder from "../../components/PackageBuilder";

export const metadata = {
  title: "Surveillance & IT Packages, Turn-Key Bundles & Live Estimator – M/S Dream Solutions",
  description:
    "Turn-key CCTV packages from 2MP to 8MP 4K, CP Plus, TrueView, NexusView. Election booth webcasting setups, examination anti-malpractice suites, and IT workstation rental with real-time GST cost estimation across West Bengal.",
};

export default function PackagesPage() {
  return (
    <div className="art-page">
      <div className="art-page-inner">
        <header className="board-page-hero">
          <div className="board-page-hero-inner">
            <div className="board-page-hero-copy">
              <div className="board-page-eyebrow">
                <span>08</span> PACKAGES &amp; ESTIMATOR
              </div>
              <h1>
                Configure Your
                <br />
                System Package
              </h1>
              <p>
                Select cameras, recorder channels, storage capacity, and on-site installation with live GST calculation.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem", marginTop: "1.4rem" }}>
                <span
                  className="board-card"
                  style={{ padding: "0.6rem 1rem", display: "inline-flex", alignItems: "center", gap: 8 }}
                >
                  <Layers size={15} /> Scalable Channels
                </span>
                <span
                  className="board-card"
                  style={{ padding: "0.6rem 1rem", display: "inline-flex", alignItems: "center", gap: 8 }}
                >
                  <HardDrive size={15} /> Configured Storage
                </span>
                <span
                  className="board-card"
                  style={{ padding: "0.6rem 1rem", display: "inline-flex", alignItems: "center", gap: 8 }}
                >
                  <Calculator size={15} /> Live GST Estimate
                </span>
              </div>
            </div>
            <div className="board-page-visual" aria-label="Optical lens configuration visual">
              <div className="board-camera-art" />
            </div>
          </div>
        </header>

        <section className="art-section">
          <Suspense
            fallback={
              <div className="hud" style={{ textAlign: "center", padding: 40 }}>
                <p className="mono">Loading package configuration tools...</p>
              </div>
            }
          >
            <PackageBuilder />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
