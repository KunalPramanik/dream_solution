import { Head, Card } from "../../components/UI";
import LocalizedText from "../../components/ui/LocalizedText";
import Link from "next/link";
import { CO } from "../../lib/data";

export const metadata = {
  title: "About Us – M/S Dream Solutions",
  description: "About M/S Dream Solutions, Proprietor Gopal Chakraborty, and our surveillance and IT rental operations.",
};

export default function AboutPage() {
  return (
    <section>
      <Head
        k="ABOUT"
        t={<LocalizedText k="pages.aboutTitle" fallback="People behind the picture." />}
        p={`${CO.name} — a proprietorship directed by ${CO.owner} (${CO.title}), based in Purbasthali, Purba Bardhaman, delivering surveillance, live election/exam webcasting, and IT equipment rental across West Bengal and Pan-India.`}
      />
      <div className="grid">
        <Card t="Founding & Leadership" cam="INFO 01">
          <p style={{ lineHeight: 1.6 }}>
            Founded and actively managed by <b>{CO.owner}</b> ({CO.title}). Headquartered at Kasthasali, Purbasthali, Purba Bardhaman (WB 713513). We bring genuine field technical expertise and personal accountability to every job.
          </p>
        </Card>

        <Card t="Operational Coverage" cam="INFO 02">
          <p style={{ lineHeight: 1.6 }}>
            Serving all 23 districts of West Bengal from North Bengal to South Bengal, plus pan-India mobile teams dispatched for multi-state election surveillance and large institutional events.
          </p>
        </Card>

        <Card t="Genuine Hardware Standards" cam="INFO 03">
          <p style={{ lineHeight: 1.6 }}>
            We work exclusively with authorized security manufacturers: CP Plus, TrueView, NexusView, Hikvision, Dahua, Uniview, and Honeywell. Every system uses surveillance-rated hard disks and original power boxes.
          </p>
        </Card>

        <Card t="Clean Turnkey Workmanship" cam="INFO 04">
          <p style={{ lineHeight: 1.6 }}>
            Whether permanent home wiring or temporary festival rental, our technicians ensure concealed cabling, neat clips, and zero damage to interior decor or exterior walls.
          </p>
        </Card>

        <Card t="Election & Exam Webcasting" cam="INFO 05">
          <p style={{ lineHeight: 1.6 }}>
            Proven track record deploying thousands of secure camera booths for parliamentary elections, university semester exams, and competitive test centers with encrypted streaming and UPS backup.
          </p>
        </Card>

        <Card t="Transparent Pricing & Terms" cam="INFO 06">
          <p style={{ lineHeight: 1.6 }}>
            Clear itemized quotes with zero hidden charges. Plain-language rental policies, security deposits handled with receipts, and prompt refunds immediately upon safe return of equipment.
          </p>
        </Card>
      </div>
      <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 12 }}>
        <Link className="btn" href="/services">
          View All Services →
        </Link>
        <Link className="btn o" href="/packages">
          Live Cost Estimator
        </Link>
        <Link className="btn o" href="/contact">
          Contact Dispatch Desk
        </Link>
      </div>
    </section>
  );
}
