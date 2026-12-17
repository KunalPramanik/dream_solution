import React from "react";
import Link from "next/link";
import { GlassPanel } from "../components/ui/index";
import { FocusMarks, Reveal } from "../components/motion/MotionKit";

export const metadata = {
  title: "Page Not Found – M/S Dream Solutions",
  description: "The page you requested could not be found.",
};

export default function NotFoundPage() {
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
      <Reveal>
        <FocusMarks active style={{ maxWidth: 540, width: "100%", padding: 14 }}>
          <GlassPanel
            data-scene-avoid
            style={{
              padding: "clamp(24px, 4vw, 36px)",
              textAlign: "center",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              aria-hidden="true"
              style={{
                width: 68,
                height: 68,
                borderRadius: "50%",
                background: "var(--color-surface)",
                border: "2px solid var(--color-signal)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--font-mono)",
                fontWeight: 700,
                fontSize: 18,
                color: "var(--color-primary)",
              }}
            >
              404
            </div>
            <p className="ds-kicker" style={{ margin: 0, color: "var(--color-primary)" }}>
              VIEWFINDER OUT OF FRAME
            </p>
            <h1 style={{ margin: 0, fontSize: 28, fontWeight: 700, color: "var(--color-text)" }}>
              We could not find that page.
            </h1>
            <p style={{ margin: 0, fontSize: 16, color: "var(--color-text-muted)", lineHeight: 1.55, maxWidth: 420 }}>
              The link may have moved or been typed incorrectly. You can return home or book a site visit directly.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center", marginTop: 8 }}>
              <Link href="/" className="ds-btn-signal" style={{ minHeight: 44 }}>
                Return home
              </Link>
              <Link href="/booking" className="ds-btn-glass" style={{ minHeight: 44 }}>
                Book a site visit
              </Link>
              <Link href="/contact" className="ds-btn-glass" style={{ minHeight: 44 }}>
                Contact us
              </Link>
            </div>
          </GlassPanel>
        </FocusMarks>
      </Reveal>
    </section>
  );
}
