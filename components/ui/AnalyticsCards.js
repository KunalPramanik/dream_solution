"use client";
import React from "react";
import Link from "next/link";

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

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      className={`ds-sparkline ${className}`}
      style={{ overflow: "visible", display: "inline-block", ...style }}
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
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
            {value}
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
