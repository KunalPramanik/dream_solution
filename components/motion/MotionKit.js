"use client";
import React, { useState, useEffect, useRef } from "react";

/**
 * Shared Motion Quality & Reduced-Motion Hook
 * Automatically detects prefers-reduced-motion, Save-Data, and weak hardware,
 * and sets data-low-power="true" on <html> for low-power glass/motion fallbacks.
 */
export function useMotionQuality() {
  const [state, setState] = useState({ reduced: false, lowPower: false });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compute = () => {
      const reduced = mq.matches;
      const saveData = navigator.connection?.saveData === true;
      const cores = navigator.hardwareConcurrency || 4;
      const memory = navigator.deviceMemory || 4;
      const lowPower = reduced || saveData || cores < 2 || memory < 2;
      if (lowPower) {
        document.documentElement.setAttribute("data-low-power", "true");
      } else {
        document.documentElement.removeAttribute("data-low-power");
      }
      setState({ reduced, lowPower });
    };
    compute();
    mq.addEventListener?.("change", compute);
    return () => mq.removeEventListener?.("change", compute);
  }, []);

  return state;
}

export function Reveal({ children, delay = 0, style = {}, className = "" }) {
  const ref = useRef(null);
  const { reduced } = useMotionQuality();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reduced) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible || reduced ? 1 : 0,
        transform: visible || reduced ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, 16px, 0) scale(0.985)",
        transition: reduced
          ? "none"
          : `opacity 420ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 460ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function DepthTilt({ children, maxTilt = 8, style = {}, className = "" }) {
  const { reduced, lowPower } = useMotionQuality();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  if (reduced || lowPower) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }

  return (
    <div
      className={className}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ x: -ny * maxTilt, y: nx * maxTilt });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        perspective: 900,
        ...style,
      }}
    >
      <div
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: "transform 220ms var(--ease-standard)",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function FocusMarks({ active = false, children, className = "", style = {} }) {
  return (
    <div
      className={`vf-focus ${className}`}
      data-selected={active ? "true" : "false"}
      style={style}
    >
      {children}
    </div>
  );
}

export function LineDraw({ d, viewBox = "0 0 240 48", stroke = "var(--color-primary)", width = "100%", height = 48 }) {
  const { reduced } = useMotionQuality();
  const ref = useRef(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (reduced) {
      setDrawn(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setDrawn(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setDrawn(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  return (
    <svg ref={ref} viewBox={viewBox} style={{ width, height, overflow: "visible" }} aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="100"
        strokeDashoffset={drawn ? 0 : 100}
        style={{
          transition: reduced ? "none" : "stroke-dashoffset 750ms var(--ease-standard)",
        }}
      />
    </svg>
  );
}

export function CountUp({ value = 0, duration = 600, prefix = "", suffix = "" }) {
  const { reduced } = useMotionQuality();
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(reduced ? target : 0);

  useEffect(() => {
    if (reduced || target === 0) {
      setDisplay(target);
      return;
    }
    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(target * progress));
      if (progress < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, reduced]);

  return (
    <span>
      {prefix}
      {display.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

export function ViewConeSweep({ angle = 35, size = 140, active = true }) {
  const { reduced } = useMotionQuality();
  return (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "conic-gradient(from 0deg, rgba(163, 138, 98, 0.34) 0deg, rgba(163, 138, 98, 0.05) 68deg, transparent 72deg)",
        transform: `rotate(${angle}deg)`,
        transition: reduced ? "none" : "transform 650ms var(--ease-standard)",
        opacity: active ? 1 : 0.4,
        pointerEvents: "none",
      }}
    />
  );
}

/**
 * KineticText: Staggered word/phrase entrance for Clear Glass headlines.
 */
export function KineticText({ text, delay = 0, style = {}, className = "" }) {
  const { reduced } = useMotionQuality();
  const words = String(text || "").split(" ");
  return (
    <span className={className} style={{ display: "inline", ...style }}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          style={{
            display: "inline-block",
            marginRight: idx < words.length - 1 ? "0.28em" : 0,
            opacity: 1,
            transform: reduced ? "none" : "translate3d(0, 0, 0)",
            transition: reduced
              ? "none"
              : `transform 480ms cubic-bezier(0.16, 1, 0.3, 1) ${delay + idx * 36}ms, opacity 360ms ease ${delay + idx * 36}ms`,
          }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

/**
 * BentoGlassCard: Responsive 3D tilt + Viewfinder focus marks for both phone and desktop.
 */
export function BentoGlassCard({ children, delay = 0, maxTilt = 5, style = {}, className = "", ...rest }) {
  const [focused, setFocused] = useState(false);
  return (
    <Reveal delay={delay} style={{ height: "100%" }}>
      <DepthTilt maxTilt={maxTilt} style={{ height: "100%" }}>
        <FocusMarks active={focused} style={{ height: "100%" }}>
          <div
            className={`ds-glass-panel glass--strong ${className}`}
            data-scene-avoid
            {...rest}
            onMouseEnter={() => setFocused(true)}
            onMouseLeave={() => setFocused(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={{
              borderRadius: "var(--radius-card, 20px)",
              padding: "var(--card-padding, 24px)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              boxSizing: "border-box",
              ...style,
            }}
          >
            {children}
          </div>
        </FocusMarks>
      </DepthTilt>
    </Reveal>
  );
}
