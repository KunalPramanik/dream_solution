"use client";
import React, { useId } from "react";

export function Field({ label, required = false, hint, error, children, className = "", style = {}, id: customId }) {
  const autoId = useId();
  const id = customId || autoId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div
      className={`ds-field ${error ? "ds-field-error" : ""} ${className}`}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-2)",
        marginBottom: "var(--space-4)",
        ...style,
      }}
    >
      {label && (
        <label
          htmlFor={id}
          className="ds-field-label"
          style={{
            fontSize: 13,
            fontWeight: 600,
            lineHeight: "20px",
            minHeight: 20,
            color: "var(--color-text)",
            display: "inline-flex",
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "var(--space-1)",
          }}
        >
          {label}
          {required && (
            <span style={{ color: "var(--color-danger)" }} aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {/* Inject ARIA attributes into single child if applicable */}
      {React.isValidElement(children)
        ? React.cloneElement(children, {
            id: children.props.id || id,
            "aria-invalid": Boolean(error),
            "aria-describedby": describedBy,
            "aria-required": required || undefined,
          })
        : children}

      {hint && !error && (
        <p
          id={hintId}
          style={{
            margin: 0,
            fontSize: 12,
            color: "var(--color-text-muted)",
            lineHeight: 1.4,
          }}
        >
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          style={{
            margin: 0,
            fontSize: 12,
            fontWeight: 500,
            color: "var(--color-danger)",
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-2)",
            lineHeight: 1.4,
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}

export default Field;
