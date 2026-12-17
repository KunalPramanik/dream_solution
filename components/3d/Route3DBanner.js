"use client";
import React from "react";
import dynamic from "next/dynamic.js";

const RouteSceneCanvas = dynamic(() => import("./RouteSceneCanvas.js"), {
  ssr: false,
  loading: () => React.createElement("div", { style: { height: 180 } }),
});

export default function Route3DBanner({
  variant = "services",
  kicker = "OPTICAL SYSTEM",
  caption = "Interactive 3D hardware telemetry",
  height = 180,
}) {
  return React.createElement(
    "div",
    {
      className: "ds-glass-panel ds-hero-stage",
      style: {
        borderRadius: "var(--radius-card, 20px)",
        padding: 14,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        overflow: "hidden",
      },
    },
    [
      React.createElement(
        "div",
        {
          key: "header",
          style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
        },
        [
          React.createElement(
            "span",
            {
              key: "kicker",
              className: "ds-kicker",
              style: { margin: 0, fontSize: 11, color: "var(--color-primary)" },
            },
            kicker
          ),
          React.createElement(
            "span",
            {
              key: "caption",
              style: { fontSize: 11, color: "var(--color-text-muted)", fontWeight: 500 },
            },
            caption
          ),
        ]
      ),
      React.createElement(
        "div",
        {
          key: "canvas-wrap",
          style: {
            borderRadius: 12,
            background: "var(--color-bg)",
            border: "1px solid var(--color-border-subtle)",
            overflow: "hidden",
          },
        },
        React.createElement(RouteSceneCanvas, { variant, height })
      ),
    ]
  );
}
