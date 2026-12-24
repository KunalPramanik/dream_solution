import { Suspense } from "react";
import { Head } from "../../components/UI";
import PackageBuilder from "../../components/PackageBuilder";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";

export const metadata = {
  title: "Surveillance & IT Packages, Turn-Key Bundles & Live Estimator – M/S Dream Solutions",
  description:
    "Turn-key CCTV packages from 2MP to 8MP 4K, CP Plus, TrueView, Hikvision. Election booth webcasting setups, examination anti-malpractice suites, and IT workstation rental with real-time GST cost estimation across West Bengal.",
};

export default function PackagesPage() {
  return (
    <section>
      <Head
        k="PACKAGES &amp; ESTIMATOR"
        t="A clearer configuration."
        p="Explore packages and assemble the equipment your project requires. Select a verified turn-key package below or configure custom channels, brands, hard drives, laptops, and electrical support with real-time GST calculation."
      />
      <Reveal>
        <div style={{ marginBottom: 24 }}>
          <Route3DBanner
            variant="packages"
            kicker="SYSTEM CONFIGURATOR"
            caption="Live channel, storage & power topology"
            height={180}
          />
        </div>
      </Reveal>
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
  );
}
