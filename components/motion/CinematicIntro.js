"use client";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "ds_intro_seen_v1";

/**
 * Cinematic First-Visit 3D Welcome Intro
 * - Combines the liquid-chrome sculpture backdrop & photorealistic PTZ dome aperture.
 * - Appears on first visit only (persisted in localStorage).
 * - Supports Skip Intro, Explore Website, Escape key, Replay event, and prefers-reduced-motion.
 */
export default function CinematicIntro() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);

  const dismiss = () => {
    setClosing(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    window.setTimeout(() => {
      setVisible(false);
      setClosing(false);
    }, 360);
  };

  useEffect(() => {
    if (typeof window === "undefined" || pathname !== "/") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let seen = false;
    try {
      seen = window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      seen = false;
    }
    if (!seen) {
      setVisible(true);
    }

    const onReplay = () => {
      setClosing(false);
      setVisible(true);
    };
    window.addEventListener("ds:replay-intro", onReplay);
    return () => window.removeEventListener("ds:replay-intro", onReplay);
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    const timer = window.setTimeout(dismiss, 6200);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(timer);
    };
  }, [visible]);

  if (!visible || pathname !== "/") return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Dream Solutions 3D Welcome Experience"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 20000,
        background: "#0A1014",
        color: "#F0EEE7",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(20px, 4vw, 40px)",
        overflow: "hidden",
        opacity: closing ? 0 : 1,
        transition: "opacity 360ms ease",
      }}
    >
      {/* Liquid Chrome Ambient Backdrop */}
      <img
        src="/assets/showcase/chrome-sculpture.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.24,
          filter: "blur(2px) contrast(1.1)",
          pointerEvents: "none",
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 45%, rgba(19, 33, 38, 0.45) 0%, #0A1014 74%)",
          pointerEvents: "none",
        }}
      />

      <button
        type="button"
        onClick={dismiss}
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          zIndex: 2,
          minHeight: 40,
          padding: "0 16px",
          borderRadius: 8,
          border: "1px solid rgba(240, 238, 231, 0.28)",
          background: "rgba(19, 29, 34, 0.8)",
          color: "#F0EEE7",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Skip Intro
      </button>

      {/* Photorealistic PTZ Optical Aperture Medallion */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "min(340px, 78vw)",
          height: 200,
          borderRadius: 20,
          overflow: "hidden",
          border: "1px solid rgba(196, 164, 112, 0.42)",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.65)",
          marginBottom: 22,
        }}
      >
        <img
          src="/assets/showcase/ptz-dome-studio.jpg"
          alt="Dream Solutions PTZ Dome Optics"
          style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
        />
      </div>

      <div style={{ textAlign: "center", maxWidth: 620, position: "relative", zIndex: 2 }}>
        <p
          style={{
            margin: "0 0 8px",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.22em",
            color: "#C4A470",
            textTransform: "uppercase",
          }}
        >
          M/S DREAM SOLUTIONS
        </p>
        <h2
          style={{
            margin: "0 0 10px",
            fontFamily: "var(--font-display)",
            fontSize: "clamp(26px, 4.5vw, 44px)",
            fontWeight: 700,
            letterSpacing: "-0.02em",
            color: "#F0EEE7",
          }}
        >
          WELCOME TO DREAM SOLUTION
        </h2>
        <p
          style={{
            margin: "0 0 24px",
            fontSize: "clamp(15px, 2vw, 18px)",
            color: "#D4D0C5",
            lineHeight: 1.5,
          }}
        >
          Smart Security. Complete Protection.
        </p>
        <button
          type="button"
          onClick={dismiss}
          style={{
            minHeight: 48,
            padding: "0 28px",
            borderRadius: 10,
            border: "1px solid #C4A470",
            background: "#C4A470",
            color: "#0A1014",
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          Explore Website
        </button>
      </div>
    </div>
  );
}
