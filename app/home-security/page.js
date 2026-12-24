import Link from "next/link";
import CameraModel3D from "../../components/3d/CameraModel3D";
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
    <section style={{ maxWidth: 1320, margin: "0 auto", padding: "clamp(96px, 10vw, 128px) var(--site-pad-x) 64px" }}>
      <Reveal>
        <div className="ds-editorial-split">
          <div>
            <span className="ds-kicker" style={{ color: "var(--color-accent)" }}>
              RESIDENTIAL ARCHITECTURE
            </span>
            <h1
              style={{
                margin: "10px 0 14px",
                fontSize: "clamp(32px, 4.4vw, 54px)",
                lineHeight: 1.06,
                color: "var(--color-text)",
              }}
            >
              Quiet protection built around your home.
            </h1>
            <p
              style={{
                margin: "0 0 24px",
                fontSize: 16,
                lineHeight: 1.65,
                color: "var(--color-text-muted)",
                maxWidth: 560,
              }}
            >
              Every residential layout is surveyed on site before a single cable is drawn — balancing night-time gate
              clarity, discreet indoor placement, and zero exposed wire clutter.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 28 }}>
              {RESIDENTIAL_ZONES.map((item) => (
                <div key={item.zone} className="ds-arch-frame" style={{ padding: "16px 20px" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-accent)" }}>
                    {item.zone}
                  </div>
                  <h2 style={{ margin: "6px 0 4px", fontSize: 18, fontWeight: 700, color: "var(--color-text)" }}>
                    {item.title}
                  </h2>
                  <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.55, color: "var(--color-text-muted)" }}>
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Link href="/booking" className="ds-btn-signal" style={{ minHeight: 44 }}>
                Book Home Survey ↗
              </Link>
              <Link href="/packages" className="ds-btn-glass" style={{ minHeight: 44 }}>
                View Home Packages
              </Link>
            </div>
          </div>

          <div className="ds-arch-frame" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span
                style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "var(--color-text-muted)" }}
              >
                ILLUSTRATIVE 3D HARDWARE
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, color: "var(--color-accent)" }}>
                IP67 OUTDOOR DOME / TURRET
              </span>
            </div>
            <CameraModel3D model="turret" nightMode={false} interactive height={340} />
            <p style={{ margin: "12px 0 0", fontSize: 13, lineHeight: 1.5, color: "var(--color-text-muted)" }}>
              Drag or use arrow keys to inspect the recessed IR array and weather-sealed housing. Installed by in-house
              technicians with concealed PVC conduit.
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
