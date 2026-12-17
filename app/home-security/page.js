import Link from "next/link";
import { Head, Card } from "../../components/UI";

export const metadata = {
  title: "Home Security & Residential CCTV | M/S Dream Solutions",
  description:
    "Weather-sealed indoor dome, outdoor bullet, and Wi-Fi smart CCTV installations for homes, gates, driveways, and residential apartments.",
};

const HOME_FEATURES = [
  { code: "01", title: "Gate & Perimeter Bullet Cameras", desc: "IP67 weather-sealed outdoor cameras with IR night vision for gates, alleys, and balconies." },
  { code: "02", title: "Indoor Dome & Wi-Fi Cameras", desc: "Discreet ceiling domes and two-way audio Wi-Fi cameras for living rooms, nurseries, and stairs." },
  { code: "03", title: "Mobile App & NVR Playback", desc: "Surveillance-grade hard drive storage with encrypted remote viewing on Android and iPhone." },
  { code: "04", title: "Clean Concealed Wiring", desc: "Neat PVC conduit and zero wall clutter installed by our in-house technicians." },
];

export default function HomeSecurityPage() {
  return (
    <section>
      <Head
        k="HOME SECURITY"
        t="Quiet protection for your home."
        p="Tailored residential CCTV layouts balancing clear night-time visibility, neat concealed cabling, and reliable mobile viewing."
        sceneVariant="services"
      />
      <div className="grid">
        {HOME_FEATURES.map((f) => (
          <Card key={f.code} cam={f.code} t={f.title}>
            <p style={{ lineHeight: 1.6, margin: 0 }}>{f.desc}</p>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link href="/booking" className="ds-btn-signal">
          Book Home Survey ↗
        </Link>
        <Link href="/packages" className="ds-btn-glass">
          View Home Packages
        </Link>
      </div>
    </section>
  );
}
