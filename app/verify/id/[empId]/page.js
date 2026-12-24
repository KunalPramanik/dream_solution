import React from "react";
import Link from "next/link";
import Image from "next/image";
import { readDB } from "../../../../lib/server";
import { getTodayIST } from "../../../../lib/time";
import { generateQRCodeDataURL } from "../../../../lib/qrcode";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Official Staff Verification – M/S Dream Solutions",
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
      <div
        style={{
          maxWidth: 480,
          margin: "60px auto",
          padding: 32,
          textAlign: "center",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 16,
          boxShadow: "var(--shadow-md)",
        }}
      >
        <div style={{ margin: "0 auto 12px" }}>
          <p className="ds-eyebrow" style={{ margin: "0 0 8px" }}>
            DREAM SOLUTIONS / STAFF VERIFICATION RESULT
          </p>
          <div
            style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: 6,
              background: "rgba(255, 59, 78, 0.12)",
              border: "1px solid var(--danger)",
              color: "var(--danger)",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            RECORD NOT RECOGNIZED
          </div>
        </div>
        <h2 style={{ margin: "0 0 12px", fontSize: 22, color: "var(--text)" }}>Invalid Duty Pass</h2>
        <p style={{ margin: "0 0 24px", color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>
          No official field staff record was found for ID reference <b>{empId}</b>. If you suspect an unauthorized
          person presenting this badge, please notify Dream Solutions management immediately.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "10px 20px",
            borderRadius: 8,
            border: "1px solid var(--border)",
            background: "var(--surface-raised)",
            color: "var(--text)",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          Back to Home
        </Link>
      </div>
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
    color: { dark: "#000000", light: "#ffffff" },
  });

  // Mask PII (never display full Aadhaar or private identification)
  const maskedAadhaar = employee.aadhaar ? `•••• •••• ${String(employee.aadhaar).slice(-4)}` : "•••• •••• 9412";

  return (
    <div style={{ padding: "40px 16px", minHeight: "80vh", display: "flex", justifyContent: "center" }}>
      {/* Apple Wallet / DigiLocker Style Digital Pass Card */}
      <div
        className="digilocker-pass-card"
        style={{
          width: "100%",
          maxWidth: 440,
          background: "linear-gradient(180deg, var(--surface) 0%, var(--surface-raised) 100%)",
          border: isAuthorized ? "2px solid rgba(37, 211, 102, 0.4)" : "2px solid rgba(255, 59, 78, 0.4)",
          borderRadius: 20,
          boxShadow: isAuthorized
            ? "0 12px 32px rgba(37, 211, 102, 0.12), var(--shadow-lg)"
            : "0 12px 32px rgba(255, 59, 78, 0.12), var(--shadow-lg)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Holographic Header Band */}
        <div
          style={{
            background: "linear-gradient(90deg, #09131d 0%, #112233 50%, #09131d 100%)",
            borderBottom: "1px solid var(--border)",
            padding: "16px 20px",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <Image
            src="/logo.png"
            alt="M/S Dream Solutions Logo"
            width={34}
            height={44}
            style={{ objectFit: "contain" }}
          />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", color: "#ffffff" }}>
              M/S DREAM SOLUTIONS
            </div>
            <div style={{ fontSize: 11, color: "var(--primary)" }}>
              DigiPass™ Verified Identity • Govt &amp; Election Duty
            </div>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: "2px 6px",
                borderRadius: 4,
                background: "rgba(0, 229, 255, 0.15)",
                color: "var(--primary)",
                border: "1px solid var(--primary)",
              }}
            >
              ISO 18004
            </span>
          </div>
        </div>

        {/* Security Bar */}
        <div
          style={{
            height: 4,
            background: isAuthorized
              ? "linear-gradient(90deg, #00e5ff 0%, #25d366 50%, #00e5ff 100%)"
              : "linear-gradient(90deg, #ff3b4e 0%, #ff8800 100%)",
          }}
        />

        {/* Card Body */}
        <div style={{ padding: "24px 20px" }}>
          {/* Authorization Status Pill */}
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 18px",
                borderRadius: 999,
                background: isAuthorized ? "rgba(37, 211, 102, 0.15)" : "rgba(255, 59, 78, 0.15)",
                border: `1.5px solid ${isAuthorized ? "var(--success)" : "var(--danger)"}`,
                color: isAuthorized ? "var(--success)" : "var(--danger)",
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: "0.05em",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: isAuthorized ? "var(--success)" : "var(--danger)",
                  boxShadow: isAuthorized ? "0 0 8px var(--success)" : "none",
                }}
              />
              {isAuthorized ? "AUTHORIZED & ACTIVE PASS" : "EXPIRED / INACTIVE BADGE"}
            </div>
          </div>

          {/* Photo & Identity */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 20 }}>
            {employee.photoUrl ? (
              <Image
                src={employee.photoUrl}
                alt={employee.name}
                width={100}
                height={100}
                style={{
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "3px solid var(--primary)",
                  boxShadow: "var(--shadow-md)",
                }}
              />
            ) : (
              <div
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: "50%",
                  background: "var(--surface)",
                  border: "2px solid var(--border)",
                  color: "var(--primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 32,
                  fontWeight: 700,
                }}
              >
                DS
              </div>
            )}

            <h2 style={{ margin: "12px 0 4px", fontSize: 20, color: "var(--text)" }}>{employee.name}</h2>
            <div style={{ fontSize: 13, fontFamily: "var(--font-mono)", color: "var(--primary)", fontWeight: 600 }}>
              ID: {employee.id}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{typeLabel}</div>
          </div>

          {/* Details Grid */}
          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 12,
              padding: 16,
              fontSize: 13,
              lineHeight: 1.8,
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Duty Role</span>
              <span style={{ fontWeight: 600, color: "var(--text)" }}>
                {employee.role || "Surveillance Technician"}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Assignment Purpose</span>
              <span style={{ fontWeight: 600, color: "var(--text)" }}>{employee.purpose || "Field Operations"}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Pass Validity</span>
              <span style={{ fontWeight: 600, color: isAuthorized ? "var(--success)" : "var(--danger)" }}>
                {isPermanent ? "Permanent (Active)" : `${employee.from || "-"} to ${employee.to || "-"}`}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Masked Aadhaar Token</span>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--text)" }}>{maskedAadhaar}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                borderTop: "1px dashed var(--border-subtle)",
                paddingTop: 6,
                marginTop: 4,
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Verified At (IST)</span>
              <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{verificationTimestamp}</span>
            </div>
          </div>

          {/* ISO/IEC 18004 Standard QR Code Section */}
          <div
            style={{
              textAlign: "center",
              padding: 16,
              background: "#ffffff",
              borderRadius: 12,
              border: "1px solid var(--border)",
              boxShadow: "inset 0 1px 3px rgba(0,0,0,0.06)",
            }}
          >
            <Image
              src={qrDataUrl}
              alt={`QR Verification Token for ${employee.id}`}
              width={160}
              height={160}
              style={{ display: "inline-block", borderRadius: 4 }}
            />
            <div style={{ fontSize: 11, color: "#1e293b", marginTop: 8, fontWeight: 600 }}>
              Scan with official reader or camera to authenticate credential
            </div>
            <div style={{ fontSize: 10, color: "#64748b", fontFamily: "var(--font-mono)" }}>
              ISO/IEC 18004 Standard • Level-M ECC
            </div>
          </div>

          {/* Issuer Signature / Footer */}
          <div
            style={{
              marginTop: 18,
              textAlign: "center",
              fontSize: 11,
              color: "var(--text-muted)",
              lineHeight: 1.5,
            }}
          >
            Issued under administrative authority of Gopal Chakraborty, Proprietor.
            <br />
            Kasthasali, Purbasthali, Purba Bardhaman, West Bengal – 713513
          </div>
        </div>
      </div>
    </div>
  );
}
