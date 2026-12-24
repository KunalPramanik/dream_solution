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
    <section>
      <Head
        k="FAQ"
        t="Clear answers before you book."
        p="Everything you need to know about site surveys, camera rentals, permanent installations, NVR storage, and pan-India event deployments."
        sceneVariant="about"
      />
      <Reveal>
        <div style={{ marginBottom: 24 }}>
          <Route3DBanner
            variant="about"
            kicker="FREQUENTLY ASKED"
            caption="Site surveys, NVR storage & pan-India event rentals"
            height={170}
          />
        </div>
      </Reveal>
      <Reveal delay={60}>
        <HomeFaqAccordion />
      </Reveal>
      <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/booking" className="ds-btn-signal">
          Book a Site Visit ↗
        </Link>
        <Link href="/contact" className="ds-btn-glass">
          Contact Support
        </Link>
      </div>
    </section>
  );
}
