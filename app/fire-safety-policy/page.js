import { Head, Card } from "../../components/UI";
import Link from "next/link";
import { CO } from "../../lib/data";

export const metadata = {
  title: "Fire Alarm & Life Safety Policy – M/S Dream Solutions",
  description:
    "Standards, calibration procedures, event safety protocols, and compliance guidelines for Fire Alarm, Smoke Detection and PA Systems by M/S Dream Solutions.",
};

export default function FireSafetyPolicyPage() {
  return (
    <section>
      <Head
        k="FIRE SAFETY POLICY"
        t="Fire safety policy"
        p="Fire-safety documentation — detector calibration guidelines, pandal clearance protocols, and emergency evacuation standards."
      />

      <div
        style={{
          borderLeft: "3px solid var(--r)",
          padding: "16px 20px",
          backgroundColor: "rgba(255, 59, 78, 0.05)",
          marginBottom: 32,
          fontSize: 14,
          lineHeight: 1.6,
        }}
      >
        <p style={{ margin: 0 }}>
          <b>Regulatory Notice:</b> Fire detection and smoke alarm systems supplied by M/S Dream Solutions are deployed
          in accordance with the National Building Code of India (NBC) Part 4 and West Bengal Fire &amp; Emergency
          Services guidelines. Puja committees and commercial clients should submit system layouts to local fire
          authorities during formal inspection.
        </p>
      </div>

      <div className="grid">
        <Card t="Photoelectric Smoke Detection" cam="FIRE 01">
          <p style={{ lineHeight: 1.6 }}>
            <b>Optical Smoke Chambers:</b> Detectors use dual-spectrum photoelectric chambers capable of detecting
            smoldering fires before open flames erupt.
            <br />
            <br />
            <b>Dust &amp; Insect Filtering:</b> Fine mesh screens prevent false alarms caused by airborne dust in rice
            mills or festival pandals.
            <br />
            <br />
            <b>Testing Protocol:</b> Each unit is tested with UL-listed aerosol smoke spray during pre-commissioning.
          </p>
        </Card>

        <Card t="Thermal &amp; Rate-of-Rise Sensors" cam="FIRE 02">
          <p style={{ lineHeight: 1.6 }}>
            <b>High-Temperature Environments:</b> Deployed in commercial kitchens, generator rooms, and boiler areas
            where optical smoke sensors would produce false alarms.
            <br />
            <br />
            <b>Dual-Action Trigger:</b> Activates if ambient temperature exceeds 57°C (135°F) or if temperature rises
            faster than 8°C per minute.
            <br />
            <br />
            Instant circuit trip to central fire panel within 3 seconds of threshold breach.
          </p>
        </Card>

        <Card t="Manual Call Points &amp; Strobe Hooters" cam="FIRE 03">
          <p style={{ lineHeight: 1.6 }}>
            <b>Glass Break / Push-Button Call Points:</b> Installed along exit pathways at an accessible height of 1.2
            to 1.4 meters with clear signage.
            <br />
            <br />
            <b>Audible Strobe Alarm:</b> Electronic sounder hooters produce &gt;85 dB sound at 3 meters accompanied by
            high-intensity flashing red xenon/LED strobes for noisy environments.
          </p>
        </Card>

        <Card t="Puja Pandal &amp; Temporary Event Safety" cam="FIRE 04">
          <p style={{ lineHeight: 1.6 }}>
            <b>Pandal Clearance Support:</b> We provide temporary addressable fire alarm panels, optical smoke sensors
            in VIP gates, and battery-backed sirens required for local police and fire brigade NOCs.
            <br />
            <br />
            <b>Standby Maintenance:</b> On-site technicians check battery backups, sounders, and MCP loops twice daily
            throughout puja festival days.
          </p>
        </Card>

        <Card t="Public Address (PA) Evacuation Audio" cam="FIRE 05">
          <p style={{ lineHeight: 1.6 }}>
            <b>Voice Override:</b> In the event of an alarm, emergency evacuation microphones automatically override any
            background music or festival audio.
            <br />
            <br />
            <b>Horn Speakers:</b> Directional weatherproof horns ensure audible evacuation instructions can be clearly
            understood across crowded grounds and industrial yards.
          </p>
        </Card>

        <Card t="Gas Leak &amp; Industrial Carbon Monoxide" cam="FIRE 06">
          <p style={{ lineHeight: 1.6 }}>
            <b>Early Gas Leak Warning:</b> Catalytic combustion sensors detect LPG, CNG, and methane gas accumulation
            before explosive air-fuel ratios develop.
            <br />
            <br />
            <b>Automated Solenoid Shutoff:</b> Panels can interface with magnetic solenoid valves to immediately cut off
            main gas pipeline supply when an alarm triggers.
          </p>
        </Card>
      </div>

      <div style={{ marginTop: 36, display: "flex", flexWrap: "wrap", gap: 14 }}>
        <Link className="btn" href="/packages">
          Configure Fire Alarm &amp; CCTV System →
        </Link>
        <Link className="btn o" href="/service-policy">
          View CCTV &amp; IT Service Policy
        </Link>
        <Link className="btn o" href="/rental-policy">
          Rental &amp; Deposit Policy
        </Link>
      </div>
    </section>
  );
}
