"use client";
import React from "react";
import Link from "next/link";
import { GlassPanel } from "../components/ui/index";
import { FocusMarks } from "../components/motion/MotionKit";

export default function AppErrorBoundary({ error, reset }) {
  return (
    <section
      style={{
        minHeight: "65dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 20px",
      }}
    >
      <FocusMarks active style={{ maxWidth: 540, width: "100%", padding: 14 }}>
        <GlassPanel
          data-scene-avoid
          style={{
            padding: "clamp(24px, 4vw, 36px)",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          <p className="ds-kicker" style={{ margin: 0, color: "var(--color-primary)" }}>
            SYSTEM RECOVERY
          </p>
          <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: "var(--color-text)" }}>
            Something went wrong.
          </h2>
          <p style={{ margin: 0, fontSize: 16, color: "var(--color-text-muted)", lineHeight: 1.55 }}>
            An unexpected application error occurred. Your session and data remain safe.
          </p>
          <p className="mono" style={{ margin: 0, fontSize: 13, color: "var(--color-text-muted)" }}>
            Reference: {error?.digest || "DS-ERR-REF"}
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
            <button type="button" className="ds-btn-signal" style={{ minHeight: 44 }} onClick={() => reset?.()}>
              Try again
            </button>
            <Link href="/" className="ds-btn-glass" style={{ minHeight: 44 }}>
              Return home
            </Link>
          </div>
        </GlassPanel>
      </FocusMarks>
    </section>
  );
}
