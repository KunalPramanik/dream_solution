import { readDB } from "../../../../lib/server";
import { getTodayIST } from "../../../../lib/time";
import Link from "next/link";
import Image from "next/image";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Official Staff Verification – M/S Dream Solutions",
  robots: { index: false, follow: false },
};

export default function VerifyIDPage({ params }) {
  const { empId } = params;
  const db = readDB();
  const emp = (db.emp || []).find((e) => e.id.toUpperCase() === String(empId).toUpperCase());

  if (!emp) {
    return (
      <div style={{ maxWidth: 480, margin: "60px auto", padding: 24, textAlign: "center" }} className="hud">
        <span className="tag" style={{ borderColor: "var(--r)", color: "var(--r)" }}>NOT FOUND</span>
        <h2 style={{ marginTop: 12 }}>ID Not Recognized</h2>
        <p className="l" style={{ margin: "16px auto" }}>
          No official record was found for employee reference <b>{empId}</b>. If you suspect an unauthorized badge, please report to Dream Solutions management.
        </p>
        <Link href="/" className="btn o" style={{ marginTop: 20 }}>
          Back to Home
        </Link>
      </div>
    );
  }

  const today = getTodayIST();
  const isPerm = emp.empType === "permanent" || emp.duration === "3650";
  const isDateValid = isPerm || (!emp.from || !emp.to || (today >= emp.from && today <= emp.to));
  const isValid = emp.active && isDateValid;

  const typeLabels = {
    temp: "Temporary Field Staff / Technician Pass",
    permanent: "Permanent Employee Identification",
    election_officer: "Election Observer / Surveillance Officer Pass",
    school_office: "School / Exam Authority In-Charge Pass",
  };
  const typeLabel = typeLabels[emp.empType] || "Official Field Pass";

  return (
    <div style={{ maxWidth: 440, margin: "40px auto", padding: 24 }} className="hud">
      <div style={{ textAlign: "center", borderBottom: "1px solid var(--line)", paddingBottom: 16, marginBottom: 20 }}>
        <img
          src="/logo.png"
          alt="Dream Solutions Logo"
          style={{ width: 48, height: "auto", display: "inline-block", marginBottom: 8 }}
        />
        <h3 style={{ margin: 0, fontSize: 18, color: "var(--fg)" }}>M/S DREAM SOLUTIONS</h3>
        <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--mut)" }}>
          Official Field Staff Identification &amp; Surveillance Duty Pass
        </p>
      </div>

      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <span
          className="tag"
          style={{
            fontSize: 11,
            display: "inline-block",
            marginBottom: 10,
            borderColor: isValid ? "var(--a)" : "var(--r)",
            color: isValid ? "var(--a)" : "var(--r)",
          }}
        >
          {typeLabel.toUpperCase()}
        </span>
        <br />
        {emp.photoUrl ? (
          <img
            src={emp.photoUrl}
            alt={emp.name}
            style={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              objectFit: "cover",
              border: "3px solid var(--a)",
              display: "inline-block",
            }}
          />
        ) : (
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: "rgba(0,229,255,0.1)",
              border: "3px solid var(--line)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              color: "var(--a)",
            }}
          >
            DS
          </div>
        )}

        <h2 style={{ margin: "14px 0 4px", fontSize: 22 }}>{emp.name}</h2>
        <p className="mono" style={{ margin: 0, color: "var(--a)", fontSize: 14 }}>
          ID: {emp.id}
        </p>
      </div>

      <div style={{ textAlign: "center", marginBottom: 20 }}>
        {isValid ? (
          <span
            style={{
              background: "rgba(37,211,102,0.15)",
              color: "var(--g)",
              border: "1px solid var(--g)",
              padding: "6px 18px",
              borderRadius: 4,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.1em",
              display: "inline-block",
            }}
          >
            ✓ ACTIVE &amp; AUTHORIZED
          </span>
        ) : (
          <span
            style={{
              background: "rgba(255,59,78,0.15)",
              color: "var(--r)",
              border: "1px solid var(--r)",
              padding: "6px 18px",
              borderRadius: 4,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.1em",
              display: "inline-block",
            }}
          >
            ✕ INACTIVE / EXPIRED
          </span>
        )}
      </div>

      <div style={{ fontSize: 13, lineHeight: 1.8, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
        <div>
          <span style={{ color: "var(--mut)" }}>Duty Purpose: </span>
          <b>{emp.purpose || "Field Technician"}</b>
        </div>
        {emp.purposeCategory && (
          <div>
            <span style={{ color: "var(--mut)" }}>Category: </span>
            <b>{emp.purposeCategory}</b>
          </div>
        )}
        <div>
          <span style={{ color: "var(--mut)" }}>Pass Validity: </span>
          <b>{isPerm ? "Permanent (Ongoing)" : `${emp.from || "Open"} to ${emp.to || "Open"}`}</b>
        </div>
        <div>
          <span style={{ color: "var(--mut)" }}>Assigned Role: </span>
          <b>{emp.role || "Technician"}</b>
        </div>
        {(emp.assignmentHistory || []).length > 0 && (
          <div>
            <span style={{ color: "var(--mut)" }}>Previous Deployments: </span>
            <b>{(emp.assignmentHistory || []).length} past duty assignments</b>
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: 20,
          padding: 12,
          background: "rgba(0,0,0,0.2)",
          border: "1px dashed var(--line)",
          fontSize: 11,
          color: "var(--mut)",
          lineHeight: 1.5,
          textAlign: "center",
        }}
      >
        Verified digital identity badge. Issued under authority of Gopal Chakraborty (Proprietor), M/S Dream Solutions. Kasthasali, Purbasthali, Purba Bardhaman – 713513. Contact: dreamsolution97@gmail.com
      </div>
    </div>
  );
}
