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
    <div style={{ maxWidth: 520, margin: "60px auto", padding: 28 }} className="ds-figma-card">
      <div
        style={{
          textAlign: "center",
          borderBottom: "1px solid var(--color-border-subtle)",
          paddingBottom: 16,
          marginBottom: 20,
        }}
      >
        <Image
          src="/logo.png"
          alt="Dream Solutions Logo"
          width={48}
          height={66}
          style={{ width: 48, height: "auto", display: "inline-block", marginBottom: 8 }}
        />
        <p className="ds-eyebrow" style={{ margin: "4px 0 6px" }}>
          DREAM SOLUTIONS / VERIFY STAFF ID
        </p>
        <h1 style={{ margin: 0, fontSize: 28, color: "var(--fg)" }}>Know who’s at your door.</h1>
      </div>

      <p style={{ fontSize: 14, color: "var(--mut)", lineHeight: 1.5, marginBottom: 20 }}>
        Verify a field technician using their employee ID printed on their physical or digital badge to confirm active
        employment and duty validity dates.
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

        <button type="submit" className="ds-btn-signal" style={{ minHeight: 46, width: "100%" }}>
          Verify credentials ↗
        </button>
      </form>

      <div
        style={{
          marginTop: 24,
          paddingTop: 16,
          borderTop: "1px solid var(--color-border-subtle)",
          textAlign: "center",
        }}
      >
        <Link href="/" className="ds-btn-glass" style={{ fontSize: 13, minHeight: 38 }}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
