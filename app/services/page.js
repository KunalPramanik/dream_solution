import Link from "next/link";
import { Head } from "../../components/UI";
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
    <section>
      <Head
        k="SERVICES"
        t={<LocalizedText k="pages.servicesTitle" fallback="Security starts with the right system." />}
        p={
          <LocalizedText
            k="pages.servicesSubtitle"
            fallback="Surveillance, deployment and rental solutions, built for West Bengal and pan-India operations."
          />
        }
      />

      <div className="grid ds-equal-grid" style={{ marginBottom: 40 }}>
        {SERVICES.map((s, i) => (
          <Reveal key={s.id || s.t} delay={(i % 3) * 60}>
            <ServiceCardShell kind={getServiceGraphicKind(s)}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
                  0{i + 1} / SERVICE
                </span>
                {s.tagline && <span className="tag">{s.tagline}</span>}
              </div>

              <h3
                className="ds-clamp-2"
                style={{ margin: "0 0 8px", fontSize: 20, fontWeight: 600, color: "var(--color-text)" }}
              >
                {s.t}
              </h3>

              <p
                className="ds-clamp-3"
                style={{ margin: "0 0 12px", fontSize: 16, lineHeight: 1.55, color: "var(--color-text-muted)" }}
              >
                {s.d}
              </p>

              <ul
                style={{
                  margin: "0 0 16px",
                  paddingLeft: 18,
                  fontSize: 15,
                  lineHeight: 1.6,
                  color: "var(--color-text)",
                }}
              >
                {s.i.map((x) => (
                  <li key={x} style={{ marginBottom: 4 }}>
                    {x}
                  </li>
                ))}
              </ul>

              <div
                style={{
                  marginTop: "auto",
                  paddingTop: 16,
                  borderTop: "1px solid var(--color-border-subtle)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <Link
                  className="ds-btn-signal"
                  href={`/packages?service=${s.id}&mode=${s.defaultMode}&scale=${s.defaultScale}&rec=${encodeURIComponent(s.defaultSys)}&mp=${s.defaultMp}`}
                  style={{ width: "100%", minHeight: 44, textAlign: "center" }}
                >
                  Configure {s.t.split(" ")[0]} Package
                </Link>
                <Link
                  className="ds-btn-glass"
                  href={`/contact?service=${encodeURIComponent(s.t)}`}
                  style={{ width: "100%", minHeight: 44, textAlign: "center" }}
                >
                  Request Call Back
                </Link>
              </div>
            </ServiceCardShell>
          </Reveal>
        ))}
      </div>

      {/* How It Works 3-step scroll line */}
      <HowItWorksSection />

      {/* Guide: Which camera system is needed for your project */}
      <Reveal>
        <GlassPanel style={{ padding: "clamp(20px, 3vw, 32px)", marginBottom: 40 }}>
          <span className="tag">SYSTEM RECOMMENDATION GUIDE</span>
          <h3 style={{ fontSize: 22, margin: "12px 0 8px", color: "var(--color-text)" }}>
            Which camera system is needed for your project?
          </h3>
          <p
            style={{ color: "var(--color-text-muted)", fontSize: 16, marginBottom: 20, maxWidth: 840, lineHeight: 1.5 }}
          >
            Camera selection depends on viewing distance, room lighting, compliance requirements, and whether live
            streaming is mandatory. Use our quick guide below to pick the right resolution and recorder.
          </p>

          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th>Requirement / Scenario</th>
                  <th>Recommended System</th>
                  <th>Resolution</th>
                  <th>Brands</th>
                  <th>Why This System Is Needed</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {CAMERA_SYSTEM_GUIDE.map((g, idx) => (
                  <tr key={idx}>
                    <td>
                      <b>{g.scenario}</b>
                    </td>
                    <td style={{ color: "var(--color-primary)", fontWeight: 600 }}>{g.recommended}</td>
                    <td>
                      <span className="tag">{g.mp}</span>
                    </td>
                    <td>{g.brand}</td>
                    <td style={{ fontSize: 15, color: "var(--color-text)" }}>{g.reasons}</td>
                    <td>
                      <Link
                        className="ds-btn-glass"
                        style={{ minHeight: 44, padding: "8px 14px", whiteSpace: "nowrap" }}
                        href={`/packages?rec=NVR&mp=${g.mp}&brand=${encodeURIComponent(g.brand.split(" / ")[0])}`}
                      >
                        Pre-select
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassPanel>
      </Reveal>

      {/* Camera Megapixel (MP) Specifications */}
      <Reveal>
        <GlassPanel style={{ padding: "clamp(20px, 3vw, 32px)", marginBottom: 40 }}>
          <span className="tag">CAMERA RESOLUTIONS &amp; OPTICS</span>
          <h3 style={{ fontSize: 22, margin: "12px 0 8px", color: "var(--color-text)" }}>
            Camera Resolution (Megapixel) Standards
          </h3>
          <p style={{ color: "var(--color-text-muted)", fontSize: 16, marginBottom: 16 }}>
            We provide high-grade optics from 2MP up to 8MP 4K Ultra HD across all major surveillance manufacturers.
          </p>
          <div className="grid">
            {CAMERA_RESOLUTIONS.map((res) => (
              <div
                key={res.mp}
                style={{
                  padding: 18,
                  borderRadius: 14,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border-subtle)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
                  {res.mp}
                </span>
                <h4 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "var(--color-text)" }}>{res.label}</h4>
                <p style={{ margin: 0, fontSize: 15, color: "var(--color-text)", lineHeight: 1.5 }}>{res.details}</p>
                <div style={{ fontSize: 14, color: "var(--color-text-muted)" }}>
                  <div>
                    <b>Best for:</b> {res.bestFor}
                  </div>
                  <div>
                    <b>Lens / FPS:</b> {res.lens} · {res.fps}
                  </div>
                </div>
                <div style={{ marginTop: "auto", paddingTop: 8 }}>
                  <Link
                    className="ds-btn-glass"
                    style={{ width: "100%", minHeight: 44, textAlign: "center" }}
                    href={`/packages?mp=${res.mp}`}
                  >
                    Choose {res.mp} in Package Builder
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </Reveal>

      {/* Interactive Camera Type Viewer (auto-hidden when real photos absent) */}
      <div style={{ marginBottom: 40 }}>
        <CameraTypeViewer />
      </div>

      {/* Brands & Compliance */}
      <Reveal>
        <GlassPanel style={{ padding: "clamp(20px, 3vw, 32px)", marginBottom: 30 }}>
          <span className="tag">AUTHORIZED &amp; SUPPORTED BRANDS</span>
          <h3 style={{ fontSize: 20, margin: "12px 0 8px", color: "var(--color-text)" }}>
            Original Hardware from Leading Manufacturers
          </h3>
          <p style={{ color: "var(--color-text-muted)", fontSize: 16, lineHeight: 1.55 }}>
            We supply and service authentic cameras, recorders, and accessories from:{" "}
            <b style={{ color: "var(--color-primary)" }}>{activeBrandList.join(" · ")}</b>. All installations come with
            genuine manufacturer warranty and on-call local support.
          </p>
          <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <Link className="ds-btn-signal" href="/packages" style={{ minHeight: 44 }}>
              Go to Live Package Builder &amp; Cost Estimator
            </Link>
            <Link className="ds-btn-glass" href="/contact" style={{ minHeight: 44 }}>
              Request Site Inspection &amp; Quote
            </Link>
          </div>
        </GlassPanel>
      </Reveal>
    </section>
  );
}
