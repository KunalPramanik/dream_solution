import { Head, Card } from "../../components/UI";
import Link from "next/link";
import { CO } from "../../lib/data";

export const metadata = {
  title: "Mobile App & Field Console – M/S Dream Solutions",
  description: "Download and launch the Dream Solutions mobile applications for field technicians and customer bookings.",
};

export default function AppPage() {
  return (
    <section>
      <Head
        k="MOBILE APPS"
        t="Installable Apps &amp; Field Console"
        p="Fast mobile access for field technicians, election operators, and customer bookings."
      />

      <div className="grid" style={{ marginBottom: 30 }}>
        {/* Field Technician Console */}
        <Card cam="STAFF CONSOLE" t="Field Staff &amp; Technician Portal">
          <span className="tag" style={{ marginBottom: 10, display: "inline-block" }}>
            AUTHORIZED STAFF ONLY
          </span>
          <p style={{ fontSize: 14, lineHeight: 1.5 }}>
            Dedicated mobile application for Dream Solutions on-site technicians, election booth supervisors, and exam
            webcasting operators.
          </p>

          <ul style={{ margin: "14px 0", paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>
            <li><b>OTP Sign-In:</b> No passwords or PINs. Instant login with your registered 10-digit mobile number.</li>
            <li><b>GPS Attendance:</b> Geotagged clock-in and selfie attendance on site.</li>
            <li><b>Equipment Barcode Scanner:</b> Scan camera and DVR serial numbers directly from your phone camera.</li>
            <li><b>Work Orders &amp; Locations:</b> Real-time daily assigned jobs and client addresses.</li>
            <li><b>Verified Digital ID Card:</b> Government and election authority verifiable identity badge.</li>
            <li><b>Offline Sync:</b> Works smoothly in remote rural blocks with automated upload when back online.</li>
          </ul>

          <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link className="btn" href="/contact" style={{ minHeight: 44, fontSize: 14 }}>
              Contact Field Support Desk →
            </Link>
            <a
              className="btn o"
              href="/verify/id"
              style={{ minHeight: 44, fontSize: 13 }}
            >
              Verify Employee ID
            </a>
          </div>
        </Card>

        {/* Public Customer App */}
        <Card cam="PUBLIC APP" t="Customer Booking &amp; Estimate App">
          <span className="tag" style={{ marginBottom: 10, display: "inline-block" }}>
            FOR CUSTOMERS &amp; CLIENTS
          </span>
          <p style={{ fontSize: 14, lineHeight: 1.5 }}>
            Install our lightweight Progressive Web App (PWA) directly to your Android or iOS home screen for instant camera
            rental calculations and rapid service requests.
          </p>

          <ul style={{ margin: "14px 0", paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>
            <li><b>Instant Estimates:</b> Configure 2MP to 8MP 4K systems, laptops, and memory cards in seconds.</li>
            <li><b>Live Availability Calendar:</b> Check free cameras per day in real-time.</li>
            <li><b>Advance Booking:</b> Reserve equipment with verified advance payment and transparent deposit.</li>
            <li><b>Direct WhatsApp Channel:</b> One-click connection to our dispatch desk.</li>
            <li><b>Zero App Store Clutter:</b> Installs in under 3 seconds without taking up device storage.</li>
          </ul>

          <div style={{ marginTop: 20, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link className="btn" href="/packages" style={{ minHeight: 44, fontSize: 14 }}>
              Build Package Online →
            </Link>
            <Link className="btn o" href="/contact" style={{ minHeight: 44, fontSize: 13 }}>
              Request Call Back
            </Link>
          </div>
        </Card>
      </div>

      {/* Installation Instructions */}
      <div className="hud" style={{ marginBottom: 30 }}>
        <span className="tag">INSTALLATION GUIDE</span>
        <h3 style={{ fontSize: 18, margin: "10px 0" }}>How to install on your mobile device</h3>

        <div className="grid">
          <div>
            <h4 style={{ color: "var(--a)", marginBottom: 6 }}>Android (Chrome)</h4>
            <ol style={{ fontSize: 13, lineHeight: 1.6, paddingLeft: 18, color: "var(--fg)" }}>
              <li>Open <b>dreamsolutions.in</b> in Google Chrome.</li>
              <li>Tap the three dots (<b>⋮</b>) in the top-right corner.</li>
              <li>Tap <b>Add to Home screen</b> or <b>Install app</b>.</li>
              <li>The Dream Solutions icon will appear on your app drawer.</li>
            </ol>
          </div>

          <div>
            <h4 style={{ color: "var(--a)", marginBottom: 6 }}>Apple iOS (iPhone / iPad)</h4>
            <ol style={{ fontSize: 13, lineHeight: 1.6, paddingLeft: 18, color: "var(--fg)" }}>
              <li>Open <b>dreamsolutions.in</b> in Apple Safari.</li>
              <li>Tap the <b>Share</b> button (square with arrow pointing up) at the bottom.</li>
              <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
              <li>Tap <b>Add</b> in the top right to complete installation.</li>
            </ol>
          </div>
        </div>

        <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--line)" }}>
          <p className="mono" style={{ fontSize: 12, color: "var(--mut)" }}>
            <b>Security Note for Staff:</b> The private management system requires active employment registration by Proprietor Gopal Chakraborty. OTP codes are dispatched only to pre-registered mobile numbers.
          </p>
        </div>
      </div>
    </section>
  );
}
