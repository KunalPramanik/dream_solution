import { Suspense } from "react";
import { Head } from "../../components/UI";
import PackageBuilder from "../../components/PackageBuilder";

export const metadata = {
  title: "Packages & Custom Estimate – M/S Dream Solutions",
  description: "CCTV packages from 2MP to 8MP 4K, CP Plus, TrueView, NexusView, Hikvision, Dahua. NVR, DVR, WiFi, laptops, desktops, memory cards, and election/exam surveillance setups with live availability.",
};

export default function PackagesPage() {
  return (
    <section>
      <Head
        k="PACKAGES"
        t="Build your surveillance & IT system"
        p="Select camera megapixels (2MP to 8MP 4K), brand, recorder (NVR/DVR/WiFi), memory cards, laptops, desktops, with or without electrician. Rent or buy, single or bulk across West Bengal and all states in India."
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
