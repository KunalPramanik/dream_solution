"use client";
import React from "react";
import Link from "next/link";
import { CountUp, LineDraw } from "../motion/MotionKit";

export function Sparkline({
  data = [], // number[]
  width = 80,
  height = 24,
  strokeColor = "var(--color-primary)",
  className = "",
  style = {},
}) {
  if (!data || data.length < 2) {
    return null;
  }

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const d = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <span className={`ds-sparkline ${className}`} style={{ display: "inline-block", ...style }}>
      <LineDraw d={d} viewBox={`0 0 ${width} ${height}`} width={width} height={height} stroke={strokeColor} />
    </span>
  );
}

export function KpiCard({
  label,
  value,
  delta, // { percent, isPositive, text }
  sparklineData,
  href,
  empty = false,
  className = "",
  style = {},
}) {
  const content = (
    <div
      className={`ds-kpi-card ${className}`}
      style={{
        background: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-5)",
        boxShadow: "var(--shadow-1)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        minHeight: 110,
        transition: "border-color var(--duration-hover) var(--ease-standard)",
        ...style,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "var(--space-2)",
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-muted)" }}>
          {label}
        </span>
        {sparklineData && sparklineData.length > 1 && (
          <Sparkline data={sparklineData} />
        )}
      </div>

      {empty ? (
        <div style={{ fontSize: 13, color: "var(--color-text-muted)", fontStyle: "italic" }}>
          No data yet
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
          <div
            style={{
              fontSize: 24,
              fontWeight: 700,
              color: "var(--color-text)",
              fontFamily: "var(--font-mono)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {typeof value === "number" || /^\d+$/.test(String(value || "").trim()) ? (
              <CountUp value={Number(value)} />
            ) : (
              value
            )}
          </div>

          {delta && (
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: delta.isPositive ? "var(--color-success)" : "var(--color-danger)",
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--space-1)",
              }}
            >
              <span>{delta.isPositive ? "↑" : "↓"}</span>
              <span>{delta.text || `${Math.abs(delta.percent)}%`}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return href ? (
    <Link href={href} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
      {content}
    </Link>
  ) : (
    content
  );
}
