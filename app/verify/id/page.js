"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Icons } from "../../../components/UI";

export default function VerifyIdLookupPage() {
  const [empId, setEmpId] = useState("");
  const router = useRouter();

  const handleLookup = (e) => {
    e.preventDefault();
    const clean = empId.trim().toUpperCase();
    if (!clean) return;
    router.push(`/verify/id/${clean}`);
  };

  return (
    <div style={{ maxWidth: 460, margin: "60px auto", padding: 24 }} className="hud">
      <div style={{ textAlign: "center", borderBottom: "1px solid var(--line)", paddingBottom: 16, marginBottom: 20 }}>
        <Image
          src="/logo.png"
          alt="Dream Solutions Logo"
          width={48}
          height={66}
          style={{ width: 48, height: "auto", display: "inline-block", marginBottom: 8 }}
        />
        <h3 style={{ margin: 0, fontSize: 18, color: "var(--fg)" }}>M/S DREAM SOLUTIONS</h3>
        <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--mut)" }}>
          Official Staff Credential Verification
        </p>
      </div>

      <p style={{ fontSize: 14, color: "var(--mut)", lineHeight: 1.5, marginBottom: 20 }}>
        For election officers, law enforcement, venue administrators, and clients: Enter the technician or supervisor Employee ID printed on their physical or digital badge to verify active employment and work validity dates.
      </p>

      <form onSubmit={handleLookup} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <label>
          Employee ID Reference *
          <input
            type="text"
            value={empId}
            onChange={(e) => setEmpId(e.target.value)}
            placeholder="e.g. DS-T101 or DS-T..."
            required
            autoCapitalize="characters"
            style={{ textTransform: "uppercase" }}
          />
        </label>

        <button type="submit" className="btn" style={{ minHeight: 44, width: "100%" }}>
          Verify Credentials →
        </button>
      </form>

      <div style={{ marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--line)", textAlign: "center" }}>
        <Link href="/" className="btn o" style={{ fontSize: 13, minHeight: 38 }}>
          Back to Main Site
        </Link>
      </div>
    </div>
  );
}
