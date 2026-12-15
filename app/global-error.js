"use client";
import React from "react";

export default function GlobalError({ reset }) {
  return (
    <html lang="en" data-theme="dark">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#060F15",
          color: "#EEF8F9",
          fontFamily: "Inter, system-ui, sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <div
          style={{
            maxWidth: 480,
            width: "100%",
            background: "#10242E",
            border: "1px solid #26434E",
            borderRadius: 20,
            padding: 28,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: "#64EAD3", letterSpacing: "0.08em" }}>
            CRITICAL RECOVERY
          </span>
          <h2 style={{ margin: 0, fontSize: 24, fontWeight: 600 }}>Application Error</h2>
          <p style={{ margin: 0, fontSize: 14, color: "#A3BAC3", lineHeight: 1.5 }}>
            The interface encountered a critical fault. Tap below to reload the workspace.
          </p>
          <button
            type="button"
            onClick={() => reset?.()}
            style={{
              minHeight: 44,
              padding: "12px 20px",
              borderRadius: 10,
              border: "none",
              background: "#64EAD3",
              color: "#06211F",
              fontWeight: 600,
              cursor: "pointer",
              alignSelf: "flex-start",
            }}
          >
            Reload application
          </button>
        </div>
      </body>
    </html>
  );
}
