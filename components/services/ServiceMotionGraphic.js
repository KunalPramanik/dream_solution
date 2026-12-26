"use client";
import React, { useState } from "react";
import { FocusMarks, LineDraw, useMotionQuality, ViewConeSweep } from "../motion/MotionKit";

/**
 * ServiceMotionGraphic (INSTRUCTIONS.md §6)
 * - Short purposeful graphic for each service type:
 *   - "cabling": Cabling path drawing itself from NVR to camera nodes
 *   - "signal": Fault-to-fixed diagnostic signal line
 *   - "floorplan": Simple room plan with camera markers and view cone
 *   - "hardware": Connected IT / peripheral bus
 * - Viewfinder corners close in on hover or keyboard focus via FocusMarks.
 * - Static crisp vector when prefers-reduced-motion is enabled.
 */
export function ServiceCardShell({ kind = "cabling", children }) {
  const [active, setActive] = useState(false);
  const { reduced } = useMotionQuality();

  return (
    <div
      className="ds-glass-panel"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- informational card is focusable so keyboard users can trigger its focus motion state
      tabIndex={0}
      style={{
        padding: "var(--card-padding, 24px)",
        borderRadius: "var(--radius-card, 20px)",
        display: "flex",
        flexDirection: "column",
        height: "100%",
        boxSizing: "border-box",
        outline: "none",
      }}
    >
      <FocusMarks active={active} style={{ marginBottom: 14, padding: 10 }}>
        <div
          aria-hidden="true"
          style={{
            height: 76,
            borderRadius: 10,
            background: "var(--color-surface)",
            border: "1px solid var(--color-border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            position: "relative",
            padding: "0 12px",
          }}
        >
          {kind === "cabling" && (
            <div
              style={{
                width: "100%",
                maxWidth: "100%",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 3,
                  background: "var(--color-primary)",
                  flexShrink: 0,
                }}
              />
              <LineDraw
                d="M 4 22 L 56 22 L 72 10 L 146 10 L 164 22 L 216 22"
                viewBox="0 0 220 32"
                width={220}
                height={32}
                stroke="var(--color-primary)"
              />
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "var(--color-signal)",
                  flexShrink: 0,
                }}
              />
            </div>
          )}

          {kind === "signal" && (
            <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "var(--color-danger)",
                  flexShrink: 0,
                }}
              />
              <LineDraw
                d="M 4 24 L 42 24 L 54 8 L 68 28 L 82 16 L 130 16 L 216 16"
                viewBox="0 0 220 32"
                width={220}
                height={32}
                stroke="var(--color-signal)"
              />
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "var(--color-success)",
                  flexShrink: 0,
                }}
              />
            </div>
          )}

          {kind === "floorplan" && (
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 14px",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: "34%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  opacity: reduced ? 0.45 : 0.75,
                }}
              >
                <ViewConeSweep angle={52} size={86} active={!reduced} />
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--color-text-muted)", zIndex: 1 }}>ENTRY</span>
              <span
                style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--color-signal)", zIndex: 1 }}
              />
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--color-primary)", zIndex: 1 }}>ZONE MAP</span>
            </div>
          )}

          {kind === "hardware" && (
            <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-around" }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--color-primary)" }}>NVR</span>
              <LineDraw
                d="M 4 16 L 140 16"
                viewBox="0 0 144 32"
                width={144}
                height={32}
                stroke="var(--color-primary)"
              />
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--color-text)" }}>DISPLAY</span>
            </div>
          )}
        </div>
      </FocusMarks>
      {children}
    </div>
  );
}
