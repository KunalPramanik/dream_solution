"use client";
import React from "react";
import { useMotionQuality } from "../motion/MotionKit";

/**
 * ScanningRingFrame (INSTRUCTIONS.md §6 - Login motion)
 * - Animated Viewfinder scanning ring around the login form.
 * - Subtle field focus glow.
 * - Zero fake camera drawings; respects prefers-reduced-motion.
 */
export default function ScanningRingFrame({ active = true, turnedAway = false, focusedField = "idle", children }) {
  const { reduced, lowPower } = useMotionQuality();

  const glowColor = turnedAway
    ? "rgba(81, 101, 122, 0.14)"
    : focusedField === "otp"
      ? "rgba(255, 176, 32, 0.22)"
      : focusedField !== "idle"
        ? "rgba(31, 94, 255, 0.2)"
        : "rgba(31, 94, 255, 0.08)";

  return (
    <div
      style={{
        position: "relative",
        maxWidth: 492,
        width: "100%",
        justifySelf: "center",
        padding: 6,
        borderRadius: 24,
        boxShadow: `0 18px 46px ${glowColor}`,
        transition: "box-shadow 260ms var(--ease-standard)",
      }}
    >
      {/* Perimeter Scanning Ring SVG */}
      <svg
        aria-hidden="true"
        viewBox="0 0 492 560"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 0,
        }}
      >
        <rect
          x="2"
          y="2"
          width="488"
          height="556"
          rx="22"
          fill="none"
          stroke={turnedAway ? "var(--color-border-strong)" : "var(--color-primary)"}
          strokeWidth="1.5"
          strokeOpacity={turnedAway ? 0.35 : 0.45}
        />
        {!reduced && active && !turnedAway && (
          <rect
            x="2"
            y="2"
            width="488"
            height="556"
            rx="22"
            fill="none"
            stroke="var(--color-signal)"
            strokeWidth="2"
            strokeDasharray="110 1980"
            strokeLinecap="round"
            style={{
              animation: lowPower ? "none" : "dsScanRing 4.2s linear infinite",
            }}
          />
        )}
      </svg>

      <style>{`
        @keyframes dsScanRing {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -2090; }
        }
      `}</style>

      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}
