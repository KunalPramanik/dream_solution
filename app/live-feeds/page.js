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
    <section>
      <Head
        k="MONITORING ARCHITECTURE"
        t="One view. Every angle."
        p="Real surveillance architecture for election booths, examination centres, commercial premises, and festival venues — configured around your site survey."
      />

      <Reveal>
        <div style={{ marginBottom: 24 }}>
          <Route3DBanner
            variant="services"
            kicker="TELEMETRY & NVR ARCHITECTURE"
            caption="Multi-zone optical coverage & failover routing"
            height={180}
          />
        </div>
      </Reveal>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 20,
          marginBottom: 32,
        }}
      >
        {MONITORING_SCENARIOS.map((item, idx) => (
          <Reveal key={item.code} delay={idx * 70}>
            <GlassPanel data-scene-avoid style={{ padding: 24, height: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
              <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
                {item.code}
              </span>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "var(--color-text)" }}>
                {item.title}
              </h2>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.55, color: "var(--color-text-muted)" }}>
                {item.desc}
              </p>
            </GlassPanel>
          </Reveal>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
        <Link className="ds-btn-signal" href="/booking" style={{ minHeight: 44 }}>
          Book a site visit
        </Link>
        <Link className="ds-btn-glass" href="/packages" style={{ minHeight: 44 }}>
          Plan my cameras
        </Link>
        <Link className="ds-btn-glass" href="/services" style={{ minHeight: 44 }}>
          Explore all services
        </Link>
      </div>
    </section>
  );
}
