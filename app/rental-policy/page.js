import { Head } from "../../components/UI";
import { CO, DEPOSIT_PCT, ADVANCE_PCT } from "../../lib/data";

export const metadata = {
  title: "Rental, Deposit & Refund Policy – M/S Dream Solutions",
  description:
    "Plain language guidelines on security deposits, booking advances, cancellations, and return inspections for CCTV and IT equipment.",
};

export default function RentalPolicyPage() {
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
        <b>Notice for business owner:</b> This policy outlines standard security deposit, cancellation, and refund
        procedures for local rental operations. Please have it vetted by a legal advisor before applying it to
        high-value tenders.
      </div>

      <Head
        k="RENTAL POLICY"
        t="Rental policy"
        p="Rental rules and obligations — booking advances, refundable security deposits, and return inspections."
      />

      <div className="hud" style={{ lineHeight: 1.7, fontSize: 15 }}>
        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 0 }}>1. Advance Payment</h3>
        <p>
          To reserve cameras, monitors, or NVR recorders for specific dates (such as Durga Puja, Kali Puja, or
          block-level election monitoring), a standard advance of approximately <b>{ADVANCE_PCT}%</b> of the rental
          total is payable at the time of booking confirmation.
        </p>
        <p>
          The advance secures equipment reservation and technician scheduling. It is credited directly against the final
          billing amount.
        </p>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>2. Refundable Security Deposit</h3>
        <ul>
          <li>
            For short-term equipment rentals without an on-site Dream Solutions operator, a refundable security deposit
            of <b>{DEPOSIT_PCT}%</b> of the equipment value is collected prior to handover.
          </li>
          <li>
            <b>Deposit Return:</b> When the rental period concludes, our technician inspects the returned hardware
            (cameras, lenses, hard disk integrity, connectors, power boxes, and monitor screens).
          </li>
          <li>
            If all gear is received intact in working condition, the security deposit is refunded in full within{" "}
            <b>24 hours</b> via UPI or direct bank transfer.
          </li>
          <li>
            In case of missing power supplies, cut cables, or damaged cameras, actual repair or replacement cost is
            deducted from the deposit with an itemized receipt, and the remainder refunded immediately.
          </li>
        </ul>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>3. Cancellation &amp; Rescheduling</h3>
        <ul>
          <li>
            <b>Notice given 48 hours or more prior to delivery:</b> Full refund of the advance, or full credit
            transferred to your rescheduled date.
          </li>
          <li>
            <b>Notice given less than 24 hours prior to delivery:</b> A nominal mobilization fee (₹500 or 10% of order
            value) may be retained to cover transport and technician dispatch, and the remainder refunded.
          </li>
          <li>
            <b>Cancellations during election emergencies or official government orders:</b> Handled cooperatively with
            full reschedule flexibility without penalties.
          </li>
        </ul>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>4. Defective Equipment Replacement Guarantee</h3>
        <p>
          If any camera, cable, or power box experiences technical fault through normal operation during your event, our
          on-call technician will visit the site and repair or swap the unit at zero extra charge.
        </p>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>5. Contact for Billing &amp; Deposit Queries</h3>
        <p>For deposit receipts, refund tracking, or invoice copies, write directly to:</p>
        <p
          className="mono"
          style={{ background: "rgba(0,229,255,0.06)", padding: "10px 14px", border: "1px solid var(--line)" }}
        >
          Proprietor: {CO.owner}
          <br />
          Email: <a href={"mailto:" + CO.email}>{CO.email}</a>
          <br />
          Kasthasali, Purbasthali, Purba Bardhaman – 713513
        </p>
      </div>
    </section>
  );
}
