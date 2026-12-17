"use client";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import CameraModel3D from "../3d/CameraModel3D";

const STORAGE_KEY = "ds_intro_seen_v1";

/**
 * Cinematic First-Visit 3D Welcome Intro
 * - Appears on first visit only (persisted in localStorage).
 * - Returning visitors enter the homepage immediately.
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
    } catch {
      // Ignore storage failures in private browsing
    }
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
  }, []);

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
        background: "radial-gradient(circle at 50% 42%, #132126 0%, #0A1014 72%)",
        color: "#F0EEE7",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(20px, 4vw, 40px)",
        opacity: closing ? 0 : 1,
        transition: "opacity 360ms ease",
      }}
    >
      <button
        type="button"
        onClick={dismiss}
        style={{
          position: "absolute",
          top: 20,
          right: 20,
          minHeight: 40,
          padding: "0 16px",
          borderRadius: 8,
          border: "1px solid rgba(240, 238, 231, 0.24)",
          background: "rgba(19, 29, 34, 0.72)",
          color: "#F0EEE7",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Skip Intro
      </button>

      <div style={{ width: "100%", maxWidth: 420 }}>
        <CameraModel3D model="ptz" nightMode showCone={false} interactive={false} height={260} />
      </div>

      <div style={{ textAlign: "center", maxWidth: 620, marginTop: 8 }}>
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
            color: "#B8B4A8",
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
