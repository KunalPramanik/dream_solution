"use client";
import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import HeroCameraScene from "./3d/HeroCameraScene";

/**
 * Figma Welcome Intro v2 (Nodes 3:8055, 3:8132, 3:8209 + 06_PRODUCTION_MASTER_PROMPT.md §4)
 * 3-Act Cinematic Sequence:
 *   Act 1 (300–2200ms): "WELCOME / 01 — Find your focus." + 3D perspective camera rig entrance
 *   Act 2 (2200–3600ms): "Welcome to Dream Solutions — We watch. You rest."
 *   Act 3 (3600–4400ms): Expanding circular lens clipPath reveal handoff to page
 * Hard cap 4500ms. Always skippable via click, tap, Esc, Enter, Space.
 */
export default function WelcomeIntro3D() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [act, setAct] = useState(0); // 0: init, 1: focus, 2: welcome, 3: lens reveal
  const [revealPct, setRevealPct] = useState(0);
  const dismissedRef = useRef(false);

  // Portal routes & API routes NEVER show intro per 06 §4
  const isPortal =
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login");

  useEffect(() => {
    if (isPortal) return;

    // Respect prefers-reduced-motion
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // Check if seen in this session (or cookie)
    try {
      const match = document.cookie.match(/(?:^|; )ds_intro=([^;]*)/);
      const localSeen = window.localStorage.getItem("ds_intro_seen");
      const sessionSeen = window.sessionStorage.getItem("ds_intro_seen");
      if (match || localSeen || sessionSeen) {
        return;
      }
    } catch {
      // Proceed if cookie/sessionStorage blocked
    }

    setVisible(true);
  }, [isPortal]);

  const handleDismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    try {
      document.cookie = "ds_intro=1; path=/; samesite=lax; max-age=31536000";
      window.localStorage.setItem("ds_intro_seen", "1");
      window.sessionStorage.setItem("ds_intro_seen", "1");
    } catch {}

    setAct(3);
    setRevealPct(100);
    setTimeout(() => {
      setVisible(false);
    }, 220);
  };

  // Keyboard controls: Esc, Enter, Space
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
  }, [visible]);

  // Master timeline orchestration with hard cap at 4500ms
  useEffect(() => {
    if (!visible) return;

    const isDeepLink = pathname && pathname !== "/";

    // Deep link short version (1800ms total)
    if (isDeepLink) {
      setAct(2);
      const t1 = setTimeout(() => {
        setAct(3);
        setRevealPct(100);
      }, 1000);
      const t2 = setTimeout(() => {
        handleDismiss();
      }, 1800);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    // Full 3-Act timeline on Home
    const tAct1 = setTimeout(() => setAct(1), 300);
    const tAct2 = setTimeout(() => setAct(2), 2200);
    const tAct3 = setTimeout(() => {
      setAct(3);
      setRevealPct(100);
    }, 3600);
    const tEnd = setTimeout(() => handleDismiss(), 4500);

    return () => {
      clearTimeout(tAct1);
      clearTimeout(tAct2);
      clearTimeout(tAct3);
      clearTimeout(tEnd);
    };
  }, [visible, pathname]);

  if (!visible || isPortal) return null;

  return (
    <div
      role="dialog"
      aria-label="Welcome to Dream Solutions Intro"
      aria-modal="true"
      onClick={handleDismiss}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "var(--color-bg, #07131b)",
        color: "var(--color-text, #eef8f9)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(24px, 5vw, 80px)",
        overflow: "hidden",
        clipPath:
          act === 3
            ? `circle(${100 - revealPct}% at 68% 50%)`
            : "circle(150% at 50% 50%)",
        transition:
          act === 3
            ? "clip-path 700ms cubic-bezier(0.16, 1, 0.3, 1), opacity 220ms ease"
            : "none",
        opacity: act === 3 && revealPct === 100 ? 0 : 1,
        pointerEvents: act === 3 ? "none" : "auto",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: 1280,
          width: "100%",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
          gap: "clamp(24px, 4vw, 56px)",
          alignItems: "center",
        }}
      >
        {/* Left: Figma Intro Copy & Skip Action (Node 3:8056) */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "flex-start" }}>
          <span className="ds-kicker">
            {act >= 2 ? "WELCOME TO" : "WELCOME / 01"}
          </span>

          <h2
            className="ds-hero-title-anim"
            style={{
              margin: 0,
              fontSize: "clamp(36px, 5vw, 64px)",
              fontWeight: 600,
              lineHeight: 1.15,
              textTransform: "none",
              color: "var(--color-text, #eef8f9)",
            }}
          >
            {act >= 2 ? "Dream Solutions" : "Find your focus."}
          </h2>

          <p
            style={{
              margin: 0,
              fontSize: 17,
              color: "var(--color-text-muted, #a5bdc5)",
              lineHeight: 1.45,
            }}
          >
            {act >= 2
              ? "We watch. You rest."
              : "Dream Solutions / Surveillance · Deployment · Support"}
          </p>

          <button
            type="button"
            onClick={handleDismiss}
            className="ds-btn-signal"
            style={{
              minWidth: 44,
              minHeight: 44,
              padding: "12px 24px",
              marginTop: 8,
            }}
          >
            Skip intro ↗
          </button>
        </div>

        {/* Right: Figma 3D Camera Stage (Node 3:8062) */}
        <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
          <HeroCameraScene />
        </div>
      </div>
    </div>
  );
}
