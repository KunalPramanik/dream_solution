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
    <section>
      <Head
        k="WHY US"
        t={<LocalizedText k="pages.whyUsTitle" fallback="Considered systems. Connected support." />}
        p={
          <LocalizedText
            k="pages.whyUsSubtitle"
            fallback="A clear view of our field experience, hardware standards, transparent pricing, and fast local deployment."
          />
        }
      />
      <Reveal>
        <div style={{ marginBottom: 24 }}>
          <Route3DBanner
            variant="about"
            kicker="ENGINEERING STANDARDS"
            caption="Hardware quality, transparent pricing & rapid deployment"
            height={170}
          />
        </div>
      </Reveal>
      <Reveal delay={60}>
        <div className="grid">
          {WHY.map(([t, d], i) => (
            <Card key={t} cam={"0" + (i + 1)} t={t}>
              <p style={{ lineHeight: 1.6 }}>{d}</p>
            </Card>
          ))}
        </div>
      </Reveal>
      <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link className="ds-btn-signal" href="/packages">
          Configure package ↗
        </Link>
        <Link className="ds-btn-glass" href="/contact">
          Request call back
        </Link>
      </div>
    </section>
  );
}
