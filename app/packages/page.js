import { Suspense } from "react";
import { Head } from "../../components/UI";
import PackageBuilder from "../../components/PackageBuilder";

export const metadata = {
  title: "Surveillance & IT Packages, Turn-Key Bundles & Live Estimator – M/S Dream Solutions",
  description:
    "Turn-key CCTV packages from 2MP to 8MP 4K, CP Plus, TrueView, Hikvision. Election booth webcasting setups, examination anti-malpractice suites, and IT workstation rental with real-time GST cost estimation across West Bengal.",
};

export default function PackagesPage() {
  return (
    <section>
      <Head
        k="SURVEILLANCE &amp; IT PACKAGES"
        t="Pre-Engineered Kits &amp; Custom Cost Estimator"
        p="Select a verified turn-key package below or configure custom channels, brands, hard drives, laptops, and electrical support. Real-time GST calculation and instant availability checks across all 23 districts of West Bengal and Pan-India deployment zones."
      />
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
