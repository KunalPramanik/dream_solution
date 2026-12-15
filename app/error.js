"use client";
import React from "react";
import Link from "next/link";

export default function AppErrorBoundary({ error, reset }) {
  return (
    <section
      style={{
        minHeight: "65vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 20px",
      }}
    >
      <div className="ds-figma-card" style={{ maxWidth: 520, width: "100%" }}>
        <p className="ds-kicker">SYSTEM RECOVERY</p>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600, color: "var(--color-text)" }}>
          Something went wrong.
        </h2>
        <p style={{ margin: 0, fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
          An unexpected application error occurred. Your session and data remain safe.
        </p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
          <button type="button" className="ds-btn-signal" onClick={() => reset?.()}>
            Try again
          </button>
          <Link href="/" className="ds-btn-glass">
            Return home
          </Link>
        </div>
      </div>
    </section>
  );
}
