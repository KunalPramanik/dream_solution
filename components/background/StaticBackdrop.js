"use client";
import React from "react";

export function StaticBackdrop() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        zIndex: -2,
        pointerEvents: "none",
        background: `
          radial-gradient(ellipse 65% 50% at 15% 20%, rgba(31, 94, 255, 0.10), transparent 68%),
          radial-gradient(ellipse 55% 50% at 85% 28%, rgba(125, 162, 255, 0.10), transparent 70%),
          radial-gradient(ellipse 50% 55% at 78% 78%, rgba(255, 176, 32, 0.08), transparent 70%),
          var(--color-bg)
        `,
      }}
    >
      {/* Subtle architectural grid pattern */}
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.12,
        }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="ds-grid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.8"
              opacity="0.35"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ds-grid)" />
      </svg>
    </div>
  );
}
