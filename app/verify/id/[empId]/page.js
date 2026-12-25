import React from "react";
import Link from "next/link";
import Image from "next/image";
import { readDB } from "../../../../lib/server";
import { getTodayIST } from "../../../../lib/time";
import { generateQRCodeDataURL } from "../../../../lib/qrcode";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Official Staff Verification - M/S Dream Solutions",
  robots: { index: false, follow: false },
};

export default async function VerifyIDPage({ params }) {
  const { empId } = await params;
  const db = readDB();
  const employee = (db.emp || []).find((e) => String(e.id).toUpperCase() === String(empId).toUpperCase());

  const verificationTimestamp = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

  if (!employee) {
    return (
      <section className="ds-verify-shell">
        <div className="ds-verify-missing">
          <p className="ds-kicker" style={{ margin: "0 0 10px" }}>
            DREAM SOLUTIONS / STAFF VERIFICATION RESULT
          </p>
          <span className="ds-verify-badge is-invalid">RECORD NOT RECOGNIZED</span>
          <h1 style={{ margin: "16px 0 10px" }}>Invalid Duty Pass</h1>
          <p style={{ margin: "0 0 24px", color: "var(--color-text-muted)", fontSize: 14.5, lineHeight: 1.65 }}>
            No official field staff record was found for ID reference <b>{empId}</b>. If you suspect an unauthorized
            person presenting this badge, please notify Dream Solutions management immediately.
          </p>
          <Link href="/" className="ds-btn-signal">
            Back to Home
          </Link>
        </div>
      </section>
    );
  }

  const today = getTodayIST();
  const isPermanent = employee.empType === "permanent" || employee.duration === "3650";
  const isDateValid = isPermanent || !employee.from || !employee.to || (today >= employee.from && today <= employee.to);
  const isAuthorized = Boolean(employee.active && isDateValid);

  const typeLabels = {
    temp: "Temporary Field Staff / Technician Pass",
    permanent: "Permanent Employee Identification",
    election_officer: "Election Observer / Surveillance Officer Pass",
    school_office: "School / Exam Authority In-Charge Pass",
  };
  const typeLabel = typeLabels[employee.empType] || "Official Field Pass";

  // Generate real ISO/IEC 18004 QR code data URL for optical scanning
  const qrVerificationPayload = JSON.stringify({
    org: "M/S Dream Solutions",
    empId: employee.id,
    name: employee.name,
    valid: isAuthorized,
    purpose: employee.purpose || "Field Technician",
    v: "1.0",
  });

  const qrDataUrl = await generateQRCodeDataURL(qrVerificationPayload, {
    width: 200,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#07110d", light: "#ffffff" },
  });

  // Mask PII (never display full Aadhaar or private identification)
  const maskedAadhaar = employee.aadhaar ? `XXXX XXXX ${String(employee.aadhaar).slice(-4)}` : "XXXX XXXX 9412";

  return (
    <section className="ds-verify-shell">
      <div className="ds-verify-heading">
        <p className="ds-kicker" style={{ margin: "0 0 10px" }}>
          STAFF VERIFICATION / DIGIPASS
        </p>
        <h1>Official duty pass</h1>
        <p>Scan or review the live credential status issued under M/S Dream Solutions administration.</p>
      </div>

      <article className={`ds-verify-card${isAuthorized ? " is-authorized" : " is-revoked"}`}>
        <header className="ds-verify-card-head">
          <span className="ds-verify-card-logo" aria-hidden="true">
            <Image src="/logo.png" alt="" width={30} height={38} />
          </span>
          <div className="ds-verify-card-brand">
            <span className="ds-verify-card-org">M/S DREAM SOLUTIONS</span>
            <span className="ds-verify-card-sub">DigiPass Verified Identity · Govt &amp; Election Duty</span>
          </div>
          <span className="ds-verify-iso">ISO 18004</span>
        </header>

        <div className="ds-verify-card-rule" aria-hidden="true" />

        <div className="ds-verify-card-body">
          <div className="ds-verify-status-row">
            <span className={`ds-verify-badge${isAuthorized ? " is-valid" : " is-invalid"}`}>
              <span className="ds-verify-dot" aria-hidden="true" />
              {isAuthorized ? "AUTHORIZED & ACTIVE PASS" : "EXPIRED / INACTIVE BADGE"}
            </span>
          </div>

          <div className="ds-verify-identity">
            {employee.photoUrl ? (
              <Image src={employee.photoUrl} alt={employee.name} width={96} height={96} className="ds-verify-photo" />
            ) : (
              <div className="ds-verify-photo ds-verify-photo--initials" aria-hidden="true">
                DS
              </div>
            )}
            <h2>{employee.name}</h2>
            <div className="ds-verify-id">ID: {employee.id}</div>
            <div className="ds-verify-type">{typeLabel}</div>
          </div>

          <dl className="ds-verify-details">
            <div>
              <dt>Duty Role</dt>
              <dd>{employee.role || "Surveillance Technician"}</dd>
            </div>
            <div>
              <dt>Assignment Purpose</dt>
              <dd>{employee.purpose || "Field Operations"}</dd>
            </div>
            <div>
              <dt>Pass Validity</dt>
              <dd className={isAuthorized ? "is-ok" : "is-bad"}>
                {isPermanent ? "Permanent (Active)" : `${employee.from || "-"} to ${employee.to || "-"}`}
              </dd>
            </div>
            <div>
              <dt>Masked Aadhaar Token</dt>
              <dd className="mono">{maskedAadhaar}</dd>
            </div>
            <div>
              <dt>Verified At (IST)</dt>
              <dd className="is-muted">{verificationTimestamp}</dd>
            </div>
          </dl>

          <div className="ds-verify-qr">
            <Image
              src={qrDataUrl}
              alt={`QR Verification Token for ${employee.id}`}
              width={150}
              height={150}
              className="ds-verify-qr-img"
            />
            <div className="ds-verify-qr-caption">Scan with official reader or camera to authenticate credential</div>
            <div className="ds-verify-qr-meta">ISO/IEC 18004 Standard · Level-M ECC</div>
          </div>

          <footer className="ds-verify-card-foot">
            Issued under administrative authority of Gopal Chakraborty, Proprietor.
            <br />
            Kasthasali, Purbasthali, Purba Bardhaman, West Bengal – 713513
          </footer>
        </div>
      </article>
    </section>
  );
}
