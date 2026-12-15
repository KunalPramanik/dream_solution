"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { FocusMarks, useMotionQuality } from "./motion/MotionKit";

/**
 * Clear Glass Welcome Intro (INSTRUCTIONS.md §6)
 * - First visit per session, skippable, 4–5s timeline (1.8s on deep links)
 * - Abstract Viewfinder lens aperture opens and focuses, then reveals
 *   the Dream Solutions logo mark and "Welcome to Dream Solutions".
 * - Page loads behind it. Honours prefers-reduced-motion.
 */
export default function WelcomeIntro3D() {
  const pathname = usePathname();
  const { reduced, lowPower } = useMotionQuality();
  const [visible, setVisible] = useState(false);
  const [act, setAct] = useState(0); // 0: aperture closed, 1: aperture opens & focuses, 2: brand & welcome, 3: handoff
  const dismissedRef = useRef(false);

  // Portal and auth routes never show the public intro
  const isPortal =
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login");

  useEffect(() => {
    if (isPortal || reduced) return;

    try {
      const sessionSeen = window.sessionStorage.getItem("ds_intro_seen");
      if (sessionSeen) return;
    } catch {
      // Proceed if sessionStorage is unavailable
    }

    setVisible(true);
  }, [isPortal, reduced]);

  // Allow replay from footer/settings if desired
  useEffect(() => {
    if (isPortal || reduced) return;
    const onReplay = () => {
      dismissedRef.current = false;
      setAct(0);
      setVisible(true);
    };
    window.addEventListener("ds-replay-intro", onReplay);
    return () => window.removeEventListener("ds-replay-intro", onReplay);
  }, [isPortal, reduced]);

  const handleDismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    try {
      document.cookie = "ds_intro=1; path=/; samesite=lax; max-age=31536000";
      window.sessionStorage.setItem("ds_intro_seen", "1");
    } catch {}

    setAct(3);
    setTimeout(() => {
      setVisible(false);
    }, 280);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, handleDismiss]);

  useEffect(() => {
    if (!visible) return;

    const isDeepLink = pathname && pathname !== "/";
    if (isDeepLink) {
      setAct(1);
      const t1 = setTimeout(() => setAct(2), 500);
      const t2 = setTimeout(() => handleDismiss(), 1800);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    // 4.5s first-visit timeline on Home
    const tAct1 = setTimeout(() => setAct(1), 300);
    const tAct2 = setTimeout(() => setAct(2), 2200);
    const tAct3 = setTimeout(() => setAct(3), 3600);
    const tEnd = setTimeout(() => handleDismiss(), 4500);

    return () => {
      clearTimeout(tAct1);
      clearTimeout(tAct2);
      clearTimeout(tAct3);
      clearTimeout(tEnd);
    };
  }, [visible, pathname, handleDismiss]);

  if (!visible || isPortal || reduced) return null;

  const apertureScale = act === 0 ? 0.52 : act === 1 ? 0.92 : 1.05;
  const ringRotate = act === 0 ? -36 : act === 1 ? 18 : 48;

  return (
    <div
      role="dialog"
      aria-label="Welcome to Dream Solutions"
      aria-modal="true"
      onClick={handleDismiss}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "var(--color-bg)",
        color: "var(--color-text)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(20px, 5vw, 64px)",
        overflow: "hidden",
        clipPath: act === 3 ? "circle(0% at 50% 50%)" : "circle(150% at 50% 50%)",
        opacity: act === 3 ? 0 : 1,
        transform: act === 3 ? "scale(1.02)" : "scale(1)",
        transition:
          "clip-path 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        pointerEvents: act === 3 ? "none" : "auto",
      }}
    >
      {/* Subtle Viewfinder ambient colour washes behind Clear Glass */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 24% 28%, rgba(31, 94, 255, 0.14) 0%, transparent 52%), radial-gradient(circle at 76% 68%, rgba(255, 176, 32, 0.12) 0%, transparent 48%)",
          pointerEvents: "none",
        }}
      />

      <div
        onClick={(e) => e.stopPropagation()}
        className="ds-glass-panel"
        style={{
          position: "relative",
          maxWidth: 960,
          width: "100%",
          padding: "clamp(28px, 4vw, 52px)",
          borderRadius: 24,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          gap: "clamp(24px, 4vw, 48px)",
          alignItems: "center",
          backdropFilter: lowPower ? "blur(6px)" : undefined,
          WebkitBackdropFilter: lowPower ? "blur(6px)" : undefined,
        }}
      >
        {/* Left: Abstract Viewfinder Lens Aperture */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: 220,
          }}
        >
          <FocusMarks active={act >= 1} style={{ padding: 18 }}>
            <div
              aria-hidden="true"
              style={{
                width: 188,
                height: 188,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                transform: `scale(${apertureScale})`,
                transition: "transform 720ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {/* Outer precision ring */}
              <svg
                viewBox="0 0 188 188"
                width="188"
                height="188"
                style={{
                  position: "absolute",
                  inset: 0,
                  transform: `rotate(${ringRotate}deg)`,
                  transition: "transform 850ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <circle
                  cx="94"
                  cy="94"
                  r="86"
                  fill="none"
                  stroke="var(--color-primary)"
                  strokeWidth="1.5"
                  strokeDasharray="10 8"
                  opacity="0.7"
                />
                <circle
                  cx="94"
                  cy="94"
                  r="66"
                  fill="none"
                  stroke="var(--color-signal)"
                  strokeWidth="2"
                  strokeDasharray="36 18"
                  opacity={act >= 1 ? 0.9 : 0.35}
                />
              </svg>

              {/* Inner lens glass disc & Dream Solutions monogram */}
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: "50%",
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border-strong)",
                  boxShadow: "var(--shadow-card)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "var(--font-display)",
                  fontWeight: 700,
                  fontSize: 24,
                  letterSpacing: "0.06em",
                  color: "var(--color-primary)",
                }}
              >
                DS
              </div>
            </div>
          </FocusMarks>
        </div>

        {/* Right: Logo, Welcome Copy & Skip Action */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "flex-start" }}>
          <span className="ds-kicker" style={{ color: "var(--color-primary)" }}>
            {act >= 2 ? "DREAM SOLUTIONS" : "FOCUSING VIEWFINDER"}
          </span>

          <h2
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 700,
              lineHeight: 1.15,
              color: "var(--color-text)",
              opacity: act >= 1 ? 1 : 0.35,
              transform: act >= 1 ? "translateY(0)" : "translateY(8px)",
              transition: "opacity 420ms ease, transform 420ms ease",
            }}
          >
            {act >= 2 ? "Welcome to Dream Solutions" : "Clarity in every angle."}
          </h2>

          <p
            style={{
              margin: 0,
              fontSize: 16,
              lineHeight: 1.55,
              color: "var(--color-text-muted)",
              maxWidth: 420,
            }}
          >
            Surveillance, site survey, and scheduled installation across West Bengal and pan-India deployments.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginTop: 8 }}>
            <button
              type="button"
              onClick={handleDismiss}
              className="ds-btn-signal"
              style={{ minWidth: 44, minHeight: 44, padding: "10px 22px" }}
            >
              Skip intro
            </button>
            <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
              Press Esc or tap anywhere
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
