"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Real-time interactive 60fps Canvas 2D optical surveillance network backdrop:
 * - Animated drifting optical nodes linked by dynamic proximity beams
 * - Mouse-reactive 3D parallax depth & subtle emerald focus pulse
 * - Sweeping diagonal volumetric scanner beam
 * - Automatically adapts colors between Dark Mode (midnight navy + emerald/cyan)
 *   and Light Mode (Optical Daylight + deep teal/sky blue)
 * - Respects prefers-reduced-motion and pauses when tab is hidden
 */
export default function Ambient3DBackdrop() {
  const pathname = usePathname();
  const canvasRef = useRef(null);

  const isPortal =
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login");

  useEffect(() => {
    if (isPortal) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const NODE_COUNT = Math.min(54, Math.max(26, Math.floor((w * h) / 28000)));
    const nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: 1.4 + Math.random() * 2.2,
      depth: 0.45 + Math.random() * 0.8,
      phase: i * 0.6,
    }));

    const pointer = { x: w * 0.65, y: h * 0.4, active: false };
    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave, { passive: true });

    let rafId = 0;
    let time = 0;
    let visible = !document.hidden;
    const onVis = () => {
      visible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVis);

    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (!visible) return;
      time += 0.008;

      const isLight = document.documentElement.dataset.theme === "light";
      ctx.clearRect(0, 0, w, h);

      // Sweeping diagonal optical scanner beam
      const sweepX = ((Math.sin(time * 0.35) + 1) * 0.5) * (w + 420) - 210;
      const beam = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, h * 0.6);
      if (isLight) {
        beam.addColorStop(0, "rgba(5, 150, 105, 0)");
        beam.addColorStop(0.5, "rgba(5, 150, 105, 0.07)");
        beam.addColorStop(1, "rgba(2, 132, 199, 0)");
      } else {
        beam.addColorStop(0, "rgba(16, 185, 129, 0)");
        beam.addColorStop(0.5, "rgba(16, 185, 129, 0.085)");
        beam.addColorStop(1, "rgba(56, 189, 248, 0)");
      }
      ctx.fillStyle = beam;
      ctx.fillRect(0, 0, w, h);

      // Draw & update nodes with subtle 3D parallax offset
      const ox = pointer.active ? (pointer.x - w / 2) * 0.025 : 0;
      const oy = pointer.active ? (pointer.y - h / 2) * 0.025 : 0;

      const maxDist = 148;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;

        const px = n.x + ox * n.depth;
        const py = n.y + oy * n.depth;

        // Proximity constellation lines
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const mx = m.x + ox * m.depth;
          const my = m.y + oy * m.depth;
          const dx = px - mx;
          const dy = py - my;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * (isLight ? 0.2 : 0.26);
            ctx.strokeStyle = isLight
              ? `rgba(5, 150, 105, ${alpha.toFixed(3)})`
              : `rgba(52, 211, 153, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(mx, my);
            ctx.stroke();
          }
        }

        // Cursor tether beam
        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const pDist = Math.hypot(dx, dy);
          if (pDist < 190) {
            const alpha = (1 - pDist / 190) * (isLight ? 0.28 : 0.42);
            ctx.strokeStyle = isLight
              ? `rgba(2, 132, 199, ${alpha.toFixed(3)})`
              : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Pulsing node core
        const pulse = 0.72 + Math.sin(time * 2.4 + n.phase) * 0.28;
        ctx.beginPath();
        ctx.arc(px, py, n.r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = isLight
          ? `rgba(5, 150, 105, ${(0.45 * pulse).toFixed(3)})`
          : `rgba(52, 211, 153, ${(0.68 * pulse).toFixed(3)})`;
        ctx.fill();
      }
    };
    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [isPortal]);

  if (isPortal) return null;

  return (
    <div className="ds-global-bg" aria-hidden="true">
      <div className="ds-global-bg-photo" />
      <canvas ref={canvasRef} className="ds-global-bg-canvas" />
      <span className="ds-g-wave ds-g-wave--1" />
      <span className="ds-g-wave ds-g-wave--2" />
      <span className="ds-g-orb ds-g-orb--1" />
      <span className="ds-g-orb ds-g-orb--2" />
    </div>
  );
}
