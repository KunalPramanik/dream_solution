"use client";
import React, { useState } from "react";

/**
 * Figma 3D Hero Camera Scene (Node 3:3457 / 3:3458)
 * Renders the layered SVG camera illustration inside a 1200px 3D perspective stage,
 * combining the Figma 6s orbital float/rotateY loop with interactive mouse 3D parallax.
 */
export default function HeroCameraScene() {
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
      aria-label="3D CCTV Camera Optical Preview"
    >
      <div
        className="ds-hero-camera-rig"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        <div className="ds-hero-camera-float">
          {/* Base Radial Frame */}
          <img
            src="/figma/hero-frame.svg"
            alt=""
            aria-hidden="true"
            className="ds-hero-layer ds-hero-layer-frame"
          />

          {/* Radar Telemetry Rings */}
          <img
            src="/figma/radar-details.svg"
            alt=""
            aria-hidden="true"
            className="ds-hero-layer ds-hero-layer-radar"
          />

          {/* Orbital Glass Planes */}
          <img
            src="/figma/lower-glass-plane.svg"
            alt=""
            aria-hidden="true"
            className="ds-hero-layer ds-hero-layer-plane-lower"
          />
          <img
            src="/figma/upper-glass-plane.svg"
            alt=""
            aria-hidden="true"
            className="ds-hero-layer ds-hero-layer-plane-upper"
          />

          {/* Camera Bracket & Optical Body */}
          <img
            src="/figma/mounting-bracket.svg"
            alt=""
            aria-hidden="true"
            className="ds-hero-layer ds-hero-layer-bracket"
          />
          <img
            src="/figma/camera-body.svg"
            alt="Precision CCTV Optical Unit"
            className="ds-hero-layer ds-hero-layer-body"
          />
        </div>
      </div>

      {/* Floating Optical Glass Label (Node 3:7590) */}
      <div className="ds-optics-badge">
        <span className="ds-optics-kicker">OPTICS / IN FOCUS</span>
        <span className="ds-optics-title">A clearer view, by design.</span>
      </div>
    </div>
  );
}
