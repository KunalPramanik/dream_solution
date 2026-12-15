"use client";
import React, { useState } from "react";

/**
 * Hero Optical Stage
 * Renders real camera photo layers when supplied from public/assets/cameras/,
 * or an abstract Viewfinder lens-aperture & amber radar-sweep graphic (zero drawn cameras).
 */
export default function HeroCameraScene({ heroPhoto = null, heroAlt = "" }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 8, y: nx * 10 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      className="ds-hero-camera-stage"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={heroPhoto ? heroAlt || "Featured CCTV Camera" : "Viewfinder Optical Focus Stage"}
    >
      <div
        className="ds-hero-camera-rig"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {heroPhoto ? (
          <img
            src={heroPhoto}
            alt={heroAlt || "CCTV Camera"}
            style={{
              maxWidth: "86%",
              maxHeight: "86%",
              objectFit: "contain",
              filter: "drop-shadow(0 18px 32px rgba(16, 28, 44, 0.28))",
            }}
          />
        ) : (
          /* Abstract Viewfinder Aperture & Amber View-Cone Sweep (no drawn camera product) */
          <div
            aria-hidden="true"
            style={{
              position: "relative",
              width: 260,
              height: 260,
              borderRadius: "50%",
              border: "1px solid var(--color-border-subtle)",
              background: "radial-gradient(circle, rgba(31, 94, 255, 0.14) 0%, rgba(255, 176, 32, 0.06) 58%, transparent 74%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "var(--shadow-2)",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 14,
                borderRadius: "50%",
                background: "conic-gradient(from 0deg, rgba(255, 176, 32, 0.28) 0deg, transparent 68deg)",
              }}
            />
            <div
              style={{
                width: 156,
                height: 156,
                borderRadius: "50%",
                border: "2px dashed var(--color-primary)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  border: "2.5px solid var(--color-signal)",
                  background: "var(--color-surface)",
                  boxShadow: "var(--shadow-1)",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Floating Optical Glass Label */}
      <div className="ds-optics-badge">
        <span className="ds-optics-kicker">OPTICS / IN FOCUS</span>
        <span className="ds-optics-title">A clearer view, by design.</span>
      </div>
    </div>
  );
}
