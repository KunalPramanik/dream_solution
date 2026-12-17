"use client";
import React, { useRef } from "react";

export function GlassPanel({
  children,
  className = "",
  style = {},
  onPointerMove,
  ...rest
}) {
  const panelRef = useRef(null);

  const handlePointerMove = (e) => {
    if (onPointerMove) onPointerMove(e);
    const el = panelRef.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${Math.round(e.clientX - rect.left)}px`);
    el.style.setProperty("--spot-y", `${Math.round(e.clientY - rect.top)}px`);
  };

  return (
    <div
      ref={panelRef}
      onPointerMove={handlePointerMove}
      className={`ds-glass-panel ${className}`}
      style={{
        borderRadius: "var(--radius-card, 20px)",
        padding: "var(--card-padding, 24px)",
        gap: "var(--card-gap, 18px)",
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

export function Card({
  title,
  subtitle,
  actions,
  children,
  className = "",
  style = {},
  hoverable = false,
  onClick,
  ...rest
}) {
  return (
    <div
      className={`ds-card ${hoverable ? "ds-card-hoverable" : ""} ${className}`}
      onClick={onClick}
      style={{
        background: "var(--color-surface)",
        border: "1px solid var(--color-border-subtle)",
        borderRadius: "var(--radius-card, 20px)",
        padding: "var(--card-padding, 24px)",
        gap: "var(--card-gap, 18px)",
        height: "100%",
        boxShadow: "var(--shadow-1)",
        display: "flex",
        flexDirection: "column",
        cursor: onClick ? "pointer" : "default",
        transition: "box-shadow var(--duration-hover) var(--ease-standard), border-color var(--duration-hover) var(--ease-standard)",
        ...style,
      }}
      {...rest}
    >
      {(title || subtitle || actions) && (
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "var(--space-4)",
            marginBottom: "var(--space-4)",
            paddingBottom: "var(--space-3)",
            borderBottom: "1px solid var(--color-border-subtle)",
          }}
        >
          <div>
            {title && (
              <h3
                style={{
                  margin: 0,
                  fontSize: 16,
                  fontWeight: 600,
                  color: "var(--color-text)",
                }}
              >
                {title}
              </h3>
            )}
            {subtitle && (
              <p
                style={{
                  margin: "var(--space-1) 0 0",
                  fontSize: 13,
                  color: "var(--color-text-muted)",
                }}
              >
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}

      <div style={{ flex: "1 1 auto" }}>{children}</div>
    </div>
  );
}

export default Card;
