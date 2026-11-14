import { Head } from "../../components/UI";
import { CO } from "../../lib/data";

export const metadata = {
  title: "Privacy Policy – M/S Dream Solutions",
  description: "Privacy and personal data handling policy for customers and staff of M/S Dream Solutions.",
};

export default function PrivacyPage() {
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
        <b>Notice for business owner:</b> This privacy policy is written in plain language to describe our actual data practices. You should have it reviewed by a qualified Indian legal counsel to confirm compliance with the Digital Personal Data Protection Act (DPDP).
      </div>

      <Head
        k="LEGAL &amp; PRIVACY"
        t="Privacy Policy"
        p="How M/S Dream Solutions collects, uses, and safeguards personal data of customers, site visitors, and staff."
      />

      <div className="hud" style={{ lineHeight: 1.7, fontSize: 15 }}>
        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 0 }}>1. Who We Are</h3>
        <p>
          <b>{CO.name}</b> is an individual proprietorship managed by <b>{CO.owner}</b> ({CO.title}), having its principal place of business at {CO.address}, West Bengal. We provide short-term CCTV rental, permanent security system installation, election surveillance, and IT hardware rental across West Bengal and other states.
        </p>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>2. Information We Collect from Customers</h3>
        <p>When you request a service, rental quote, or call back, we collect:</p>
        <ul>
          <li>Your name, mobile phone number, and optional email address.</li>
          <li>Installation or event location (such as village, town, municipality, or landmark).</li>
          <li>Details of the system required (camera count, recorder preference, brand preference, rental dates).</li>
          <li>Billing and transaction records for invoices and refundable security deposits.</li>
        </ul>
        <p>
          We do not sell, rent, or trade your contact information to any third-party marketing companies. Contact numbers are used strictly to coordinate delivery, site inspection, billing, and technical service.
        </p>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>3. Information Collected from Field Staff &amp; Technicians</h3>
        <p>
          To maintain field security during election surveillance and factory deployments, we collect identity verification from employees:
        </p>
        <ul>
          <li>Full name, family contact, residential address, emergency contact, and bank details for wage payouts.</li>
          <li>Identity proof: government-issued ID (such as Voter ID, PAN, or masked Aadhaar showing only last 4 digits).</li>
          <li>
            On-duty location verification: while logged into the staff portal during an active shift, the application verifies GPS coordinates solely to confirm attendance within the assigned job perimeter. Location tracking ceases when work is marked ended or when outside work dates.
          </li>
        </ul>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>4. Document Storage &amp; Retention</h3>
        <p>
          Uploaded documents are stored in private, protected storage and accessed only through short-lived signed links by authorized management. Location activity logs are retained for operational verification and automatically purged after 60 days.
        </p>

        <h3 style={{ color: "var(--a)", fontSize: 18, marginTop: 24 }}>5. Your Rights and Inquiries</h3>
        <p>
          If you wish to review the information we hold about you, request a correction, or request deletion of former employee records after settlement, please contact us by email:
        </p>
        <p className="mono" style={{ background: "rgba(0,229,255,0.06)", padding: "10px 14px", border: "1px solid var(--line)" }}>
          Data Officer: {CO.owner}<br />
          Email: <a href={"mailto:" + CO.email}>{CO.email}</a><br />
          Postal Address: {CO.address}
        </p>
      </div>
    </section>
  );
}
