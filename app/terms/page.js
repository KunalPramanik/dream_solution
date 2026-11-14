import { Head } from "../../components/UI";
import { CO } from "../../lib/data";

export const metadata = {
  title: "Terms of Service – M/S Dream Solutions",
  description: "General terms and conditions for camera rental, installation, and IT services provided by M/S Dream Solutions.",
};

export default function TermsPage() {
  return (
    <section>
      <div
        style={{
          background: "rgba(255, 159, 28, 0.12)",
          border: "1px solid var(--b)",
          padding: "12px 16px",
          marginBottom: 24,
          fontSize: 13,
          color: "var(--b)",
        }}
      >
        <b>Notice for business owner:</b> These terms are drafted in plain terms based on your rental and installation operations. You should have them reviewed by an advocate prior to formal execution on commercial contracts.
      </div>

      <Head
        k="LEGAL &amp; AGREEMENTS"
        t="Terms of Service"
        p="Standard commercial terms governing camera rental, permanent security setups, and equipment handling."
      />

      <div className="hud" style={{ lineHeight: 1.7, fontSize: 15 }}>
        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 0 }}>1. Agreement Scope</h3>
        <p>
          These Terms govern all bookings, equipment rentals, permanent installations, and maintenance services agreed between <b>{CO.name}</b> (managed by proprietor <b>{CO.owner}</b>) and the customer (individual, commercial enterprise, puja committee, or government authority).
        </p>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>2. Booking &amp; Confirmation</h3>
        <ul>
          <li>Rental and installation bookings are confirmed once equipment availability is checked and any agreed advance payment is recorded.</li>
          <li>Dates requested via the online builder represent scheduled deployment windows. Site preparation (electric power points, permission to run conduit or clips) is the responsibility of the customer unless an electrician service has been explicitly booked.</li>
        </ul>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>3. Equipment Care &amp; Custody</h3>
        <p>
          During the rental period (from setup to scheduled pickup):
        </p>
        <ul>
          <li>The customer is responsible for the physical security of all installed cameras, recorders (NVR/DVR), hard disks, monitors, cables, and power adapters at the site.</li>
          <li>Equipment must not be moved, altered, opened, or repaired by unauthorized personnel.</li>
          <li>Any physical damage resulting from fire, water submersion beyond IP rating, severe power surges without UPS protection, or theft must be compensated at the replacement value specified in the rental bill.</li>
        </ul>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>4. Payment Terms</h3>
        <ul>
          <li>Rental charges are billed on a daily or event basis as stated in the invoice.</li>
          <li>Balance dues must be cleared upon completion of setup or according to agreed credit milestones.</li>
          <li>Invoices remaining unpaid past 3 days receive periodic reminder notices. Dream Solutions reserves the right to retrieve equipment if payment terms are violated.</li>
        </ul>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>5. Jurisdiction</h3>
        <p>
          All contracts and disputes shall be subject to the exclusive jurisdiction of the civil courts in Purba Bardhaman district, West Bengal.
        </p>
      </div>
    </section>
  );
}
