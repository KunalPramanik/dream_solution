import { Head, Card } from "../../components/UI";
import Link from "next/link";
import { WHY } from "../../lib/data";

export const metadata = {
  title: "Why Us – M/S Dream Solutions",
  description: "Why choose M/S Dream Solutions for CCTV rental, election surveillance, and IT infrastructure.",
};

export default function WhyUsPage() {
  return (
    <section>
      <Head
        k="WHY CHOOSE US"
        t="Surveillance you can count on"
        p="Proven election and exam experience, certified authentic hardware, transparent pricing, and fast local deployment."
      />
      <div className="grid">
        {WHY.map(([t, d], i) => (
          <Card key={t} cam={"0" + (i + 1)} t={t}>
            <p style={{ lineHeight: 1.6 }}>{d}</p>
          </Card>
        ))}
      </div>
      <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link className="btn" href="/packages">
          Build Custom Package &amp; Estimate →
        </Link>
        <Link className="btn o" href="/contact">
          Request Call Back / Quote
        </Link>
      </div>
    </section>
  );
}
