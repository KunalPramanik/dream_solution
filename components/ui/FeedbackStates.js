"use client";
import React from "react";
import { Button } from "./Button";
import { FocusMarks, Reveal } from "../motion/MotionKit";

export function Skeleton({
  width = "100%",
  height = 20,
  borderRadius = "var(--radius-md)",
  className = "",
  style = {},
}) {
  return (
    <div
      className={`ds-skeleton ${className}`}
      style={{
        width,
        height,
        borderRadius,
        background: "var(--color-surface-2)",
        animation: "pulse 1.5s ease-in-out infinite",
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

export function EmptyState({
  title = "No data yet",
  description = "Get started by creating your first entry.",
  actionLabel,
  onAction,
  icon,
  className = "",
  style = {},
}) {
  return (
    <Reveal>
      <FocusMarks active={false}>
        <div
          className={`ds-empty-state ds-glass-panel ${className}`}
          style={{
            padding: "44px 24px",
            borderRadius: 16,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            ...style,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "var(--color-surface-2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-text-muted)",
              marginBottom: "var(--space-4)",
            }}
          >
            {icon || (
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            )}
          </div>

          <h4
            style={{
              margin: 0,
              fontSize: 16,
              fontWeight: 600,
              color: "var(--color-text)",
            }}
          >
            {title}
          </h4>

          {description && (
            <p
              style={{
                margin: "var(--space-2) 0 var(--space-5)",
                fontSize: 14,
                color: "var(--color-text-muted)",
                maxWidth: 380,
                lineHeight: 1.5,
              }}
            >
              {description}
            </p>
          )}

          {actionLabel && onAction && (
            <Button variant="primary" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      </FocusMarks>
    </Reveal>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message = "An error occurred while loading data. Please try again.",
  supportCode,
  onRetry,
  className = "",
  style = {},
}) {
  return (
    <div
      className={`ds-error-state ${className}`}
      role="alert"
      style={{
        padding: "40px 24px",
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid var(--color-danger)",
        borderRadius: "var(--radius-lg)",
        background: "var(--color-danger-bg)",
        ...style,
      }}
    >
      <div
        style={{
          color: "var(--color-danger)",
          marginBottom: "var(--space-3)",
        }}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <h4
        style={{
          margin: 0,
          fontSize: 16,
          fontWeight: 600,
          color: "var(--color-danger)",
        }}
      >
        {title}
      </h4>

      <p
        style={{
          margin: "var(--space-2) 0 var(--space-4)",
          fontSize: 13,
          color: "var(--color-text)",
          maxWidth: 420,
          lineHeight: 1.5,
        }}
      >
        {message}
      </p>

      {supportCode && (
        <div
          style={{
            fontSize: 11,
            fontFamily: "var(--font-mono)",
            color: "var(--color-text-muted)",
            marginBottom: "var(--space-4)",
          }}
        >
          Code: {supportCode}
        </div>
      )}

      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
