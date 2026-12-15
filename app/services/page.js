import { Head, Card } from "../../components/UI";
import Link from "next/link";
import { SERVICES, CAMERA_SYSTEM_GUIDE, CAMERA_RESOLUTIONS, BRANDS } from "../../lib/data";
import { readDB } from "../../lib/server";
import { CameraTypeViewer } from "../../components/3d/ViewfinderShowcase";

export const metadata = {
  title: "Services – CCTV, Election & Exam Webcasting, IT Rental",
  description: "CCTV rental & permanent installation, election surveillance all over India, examination CCTV & webcasting across West Bengal & Pan-India, and IT hardware rental.",
};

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
        t="Security starts with the right system."
        p="Surveillance, deployment and rental solutions, built for West Bengal and pan-India operations."
      />

      <div className="grid" style={{ marginBottom: 40 }}>
        {SERVICES.map((s, i) => (
          <Card key={s.id || s.t} cam={`0${i + 1} / SERVICE`} t={s.t}>
            {s.tagline && (
              <span className="tag" style={{ marginBottom: 8, display: "inline-block" }}>
                {s.tagline}
              </span>
            )}
            <p style={{ marginTop: 6, lineHeight: 1.5 }}>{s.d}</p>
            
            <ul style={{ margin: "14px 0", paddingLeft: 18, fontSize: 13, lineHeight: 1.6, color: "var(--fg)" }}>
              {s.i.map((x) => (
                <li key={x} style={{ marginBottom: 4 }}>{x}</li>
              ))}
            </ul>

            <div style={{ marginTop: "auto", paddingTop: 16, borderTop: "1px solid var(--line)", display: "flex", flexDirection: "column", gap: 8 }}>
              <Link
                className="btn"
                href={`/packages?service=${s.id}&mode=${s.defaultMode}&scale=${s.defaultScale}&rec=${encodeURIComponent(s.defaultSys)}&mp=${s.defaultMp}`}
                style={{
                  fontSize: 13,
                  padding: "10px 14px",
                  minHeight: 40,
                  width: "100%",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  boxSizing: "border-box",
                }}
              >
                Configure {s.t.split(" ")[0]} Package →
              </Link>
              <Link
                className="btn o"
                href={`/contact?service=${encodeURIComponent(s.t)}`}
                style={{
                  fontSize: 13,
                  padding: "10px 14px",
                  minHeight: 40,
                  width: "100%",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  boxSizing: "border-box",
                }}
              >
                Request Call Back
              </Link>
            </div>
          </Card>
        ))}
      </div>

      {/* Guide: Which camera system is needed for your project */}
      <div className="hud" style={{ marginBottom: 40 }}>
        <span className="tag">SYSTEM RECOMMENDATION GUIDE</span>
        <h3 style={{ fontSize: 20, margin: "10px 0" }}>Which camera system is needed for your project?</h3>
        <p style={{ color: "var(--mut)", fontSize: 14, marginBottom: 20, maxWidth: 840 }}>
          Camera selection depends on viewing distance, room lighting, compliance requirements, and whether live streaming is mandatory. Use our quick guide below to pick the right resolution and recorder.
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
                  <td><b>{g.scenario}</b></td>
                  <td style={{ color: "var(--a)", fontWeight: 600 }}>{g.recommended}</td>
                  <td><span className="tag">{g.mp}</span></td>
                  <td>{g.brand}</td>
                  <td style={{ fontSize: 13, color: "var(--fg)" }}>{g.reasons}</td>
                  <td>
                    <Link
                      className="btn"
                      style={{ fontSize: 12, padding: "6px 12px", minHeight: 34, whiteSpace: "nowrap" }}
                      href={`/packages?rec=NVR&mp=${g.mp}&brand=${encodeURIComponent(g.brand.split(" / ")[0])}`}
                    >
                      Pre-select →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Camera Megapixel (MP) Specifications */}
      <div className="hud" style={{ marginBottom: 40 }}>
        <span className="tag">CAMERA RESOLUTIONS &amp; OPTICS</span>
        <h3 style={{ fontSize: 20, margin: "10px 0" }}>Camera Resolution (Megapixel) Standards</h3>
        <p style={{ color: "var(--mut)", fontSize: 14, marginBottom: 16 }}>
          We provide high-grade optics from 2MP up to 8MP 4K Ultra HD across all major surveillance manufacturers.
        </p>
        <div className="grid">
          {CAMERA_RESOLUTIONS.map((res) => (
            <Card key={res.mp} cam={res.mp} t={res.label}>
              <p style={{ fontSize: 13, color: "var(--fg)", lineHeight: 1.5 }}>{res.details}</p>
              <div style={{ marginTop: 10, fontSize: 12, color: "var(--mut)" }}>
                <div><b>Best for:</b> {res.bestFor}</div>
                <div><b>Lens / FPS:</b> {res.lens} · {res.fps}</div>
              </div>
              <div style={{ marginTop: 12 }}>
                <Link
                  className="btn o"
                  style={{
                    fontSize: 12,
                    padding: "8px 14px",
                    minHeight: 36,
                    width: "100%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    textAlign: "center",
                    boxSizing: "border-box",
                  }}
                  href={`/packages?mp=${res.mp}`}
                >
                  Choose {res.mp} in Package Builder
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Interactive Dome / Bullet / PTZ Camera Type Viewer */}
      <div style={{ marginBottom: 40 }}>
        <CameraTypeViewer />
      </div>

      {/* Brands & Compliance */}
      <div className="hud" style={{ marginBottom: 30 }}>
        <span className="tag">AUTHORIZED &amp; SUPPORTED BRANDS</span>
        <h3 style={{ fontSize: 18, margin: "10px 0" }}>Original Hardware from Leading Manufacturers</h3>
        <p style={{ color: "var(--mut)", fontSize: 14 }}>
          We supply and service authentic cameras, recorders, and accessories from:{" "}
          <b style={{ color: "var(--a)" }}>{activeBrandList.join(" · ")}</b>. All installations come with genuine manufacturer warranty and on-call local support.
        </p>
        <div style={{ marginTop: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Link className="btn" href="/packages" style={{ minHeight: 44 }}>
            Go to Live Package Builder &amp; Cost Estimator
          </Link>
          <Link className="btn o" href="/contact" style={{ minHeight: 44 }}>
            Request Site Inspection &amp; Quote
          </Link>
        </div>
      </div>
    </section>
  );
}
