"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FocusMarks, Reveal, useMotionQuality } from "../motion/MotionKit";
import { GlassPanel } from "../ui/index";

const STEPS = [
  {
    step: "01",
    title: "Choose place & cameras",
    desc: "Select rental or permanent setup, camera count (or \"Not sure\"), and optional camera placement.",
  },
  {
    step: "02",
    title: "Share address & date",
    desc: "Enter your site location, preferred visit date, and phone number.",
  },
  {
    step: "03",
    title: "Get booking reference",
    desc: "Receive an instant BK- reference number while our team confirms your on-site visit.",
  },
];

/**
 * Three-step "How it works" section with a scroll-drawn progress line
 * and moving amber Viewfinder marker (INSTRUCTIONS.md §6).
 * Renders complete line immediately when prefers-reduced-motion is enabled.
 */
export default function HowItWorksSection() {
  const sectionRef = useRef(null);
  const { reduced } = useMotionQuality();
  const [progress, setProgress] = useState(reduced ? 1 : 0.12);

  useEffect(() => {
    if (reduced) {
      setProgress(1);
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Map section entry through center of viewport to [0.1, 1]
      const raw = (vh * 0.85 - rect.top) / (vh * 0.55 + rect.height * 0.35);
      const clamped = Math.max(0.1, Math.min(1, raw));
      setProgress(clamped);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reduced]);

  const pct = Math.round(progress * 100);

  return (
    <section
      ref={sectionRef}
      data-scene="ambient"
      style={{
        minHeight: "auto",
        padding: "0 var(--site-pad-x) clamp(48px, 6vw, 80px)",
        maxWidth: 1440,
        margin: "0 auto",
      }}
    >
      <Reveal>
        <GlassPanel data-scene-avoid style={{ padding: "clamp(24px, 3vw, 36px)" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: 16,
              marginBottom: 24,
            }}
          >
            <div>
              <p className="ds-kicker" style={{ marginBottom: 6 }}>
                HOW IT WORKS
              </p>
              <h2
                style={{
                  margin: 0,
                  fontSize: "clamp(24px, 3vw, 36px)",
                  fontWeight: 600,
                  color: "var(--color-text)",
                }}
              >
                Book a site visit in three simple steps.
              </h2>
            </div>
            <Link href="/booking" className="ds-btn-signal">
              Book a site visit
            </Link>
          </div>

          {/* Scroll-drawn 3-step Viewfinder line with moving marker */}
          <div
            aria-hidden="true"
            style={{
              position: "relative",
              height: 16,
              marginBottom: 20,
              display: "flex",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: "100%",
                height: 3,
                borderRadius: 999,
                background: "var(--color-border-subtle)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: "100%",
                  background: "var(--color-primary)",
                  transition: reduced ? "none" : "width 120ms linear",
                }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                left: `calc(${pct}% - 7px)`,
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "var(--color-signal)",
                border: "2px solid var(--color-surface)",
                boxShadow: "var(--shadow-card)",
                transition: reduced ? "none" : "left 120ms linear",
              }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            {STEPS.map((item, idx) => {
              const stepThreshold = (idx + 1) / STEPS.length - 0.15;
              const isActive = progress >= stepThreshold;
              return (
                <FocusMarks key={item.step} active={isActive}>
                  <div
                    style={{
                      padding: 18,
                      borderRadius: 14,
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border-subtle)",
                      height: "100%",
                      boxSizing: "border-box",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "var(--color-primary)",
                        marginBottom: 6,
                      }}
                    >
                      STEP {item.step}
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 700,
                        color: "var(--color-text)",
                        marginBottom: 6,
                      }}
                    >
                      {item.title}
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 16,
                        color: "var(--color-text-muted)",
                        lineHeight: 1.5,
                      }}
                    >
                      {item.desc}
                    </p>
                  </div>
                </FocusMarks>
              );
            })}
          </div>
        </GlassPanel>
      </Reveal>
    </section>
  );
}
