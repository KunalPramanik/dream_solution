import { Head, Card } from "../../components/UI";
import Link from "next/link";
import { CO } from "../../lib/data";

export const metadata = {
  title: "CCTV & IT Service Policy (SLA) – M/S Dream Solutions",
  description:
    "Service Level Agreement (SLA), warranty coverage, maintenance response times, and installation workmanship standards for M/S Dream Solutions.",
};

export default function ServicePolicyPage() {
  return (
    <section>
      <Head
        k="SERVICE POLICY"
        t="Service policy"
        p="Service policy and SLA documentation — response times, warranty coverage, and workmanship standards."
      />

      <div
        style={{
          borderLeft: "3px solid var(--a)",
          padding: "16px 20px",
          backgroundColor: "rgba(0, 229, 255, 0.05)",
          marginBottom: 32,
          fontSize: 14,
          lineHeight: 1.6,
        }}
      >
        <p style={{ margin: 0 }}>
          <b>Notice:</b> This Service Policy outlines our operational standards, technician commitments, and warranty
          procedures. While written to reflect our day-to-day business practices, institutional clients and government
          procurement bodies may review these terms with their legal counsel for contractual tenders.
        </p>
      </div>

      <div className="grid">
        <Card t="Emergency Response SLA" cam="SLA 01">
          <p style={{ lineHeight: 1.6 }}>
            <b>Local Purba Bardhaman &amp; Nadia:</b> On-site technician arrival within <b>2 to 4 hours</b> for camera
            blackout, video loss, or recording failures.
            <br />
            <br />
            <b>Greater West Bengal:</b> Same-day or next-day dispatch for North Bengal, Kolkata, and industrial belts.
            <br />
            <br />
            <b>Outstation Election Deployments:</b> 24–48 hour advance mobilization with standby buffer equipment.
          </p>
        </Card>

        <Card t="Hardware Warranty &amp; Sales Terms" cam="SLA 02">
          <p style={{ lineHeight: 1.6 }}>
            <b>100% Genuine Manufacturer Warranty:</b> All permanent CCTV cameras (CP Plus, TrueView, Hikvision, Dahua,
            Uniview) carry standard <b>1-year to 3-year</b> replacement warranties.
            <br />
            <br />
            <b>Surveillance Hard Disks:</b> Western Digital Purple and Seagate SkyHawk drives carry full manufacturer
            warranty against bad sectors.
            <br />
            <br />
            Dream Solutions handles warranty claims and replacement RMA directly so the customer never deals with
            service center queues.
          </p>
        </Card>

        <Card t="Rental Equipment Quality Guarantee" cam="SLA 03">
          <p style={{ lineHeight: 1.6 }}>
            Every rented camera, DVR/NVR, laptop, desktop, and UPS undergoes multi-point bench testing before dispatch:
            <br />
            <br />
            • Continuous 12-hour burn-in recording test.
            <br />
            • IR night vision lux level check.
            <br />
            • Battery health verification for UPS backup units.
            <br />• Pre-installed authorized surveillance software and clean OS on rental laptops.
          </p>
        </Card>

        <Card t="Clean Turnkey Workmanship Standards" cam="SLA 04">
          <p style={{ lineHeight: 1.6 }}>
            Our field electricians and technicians adhere to strict installation protocols:
            <br />
            <br />
            • Concealed or neatly clipped PVC casing to prevent wire sagging.
            <br />
            • IP66 weatherproof junction boxes for all external BNC/RJ45 connectors.
            <br />
            • Power lines isolated from data lines to prevent electrical ground loop hum.
            <br />• Zero structural damage to walls, door frames, or pandal scaffolding.
          </p>
        </Card>

        <Card t="Annual Maintenance Contracts (AMC)" cam="SLA 05">
          <p style={{ lineHeight: 1.6 }}>
            We provide comprehensive AMC coverage for factories, rice mills, educational campuses, and housing
            societies:
            <br />
            <br />• <b>Quarterly Preventive Maintenance:</b> Lens cleaning, focus calibration, PSU voltage checks, and
            dust removal.
            <br />• <b>Unlimited Breakdown Calls:</b> Priority on-call service at no additional labor cost.
            <br />• <b>Backup Loaner Units:</b> Immediate standby cameras provided while any faulty unit is under
            repair.
          </p>
        </Card>

        <Card t="Data Privacy &amp; Footage Custody" cam="SLA 06">
          <p style={{ lineHeight: 1.6 }}>
            All recorded CCTV footage remains strictly the private property of the client or election/examination
            authority:
            <br />
            <br />
            • Technicians never access, copy, or retain customer video recordings.
            <br />
            • Default factory passwords are changed immediately during handover with admin rights given only to the
            client.
            <br />• Election/Exam footages are sealed on physical media and handed over to designated returning
            officers.
          </p>
        </Card>
      </div>

      <div style={{ marginTop: 36, display: "flex", flexWrap: "wrap", gap: 14 }}>
        <Link className="btn" href="/contact">
          Inquire for AMC or Service Call →
        </Link>
        <Link className="btn o" href="/packages">
          Build Custom System Estimate
        </Link>
        <Link className="btn o" href="/fire-safety-policy">
          View Fire &amp; Life Safety Policy →
        </Link>
      </div>
    </section>
  );
}
