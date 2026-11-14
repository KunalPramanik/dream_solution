"use client";
import React from "react";
import Link from "next/link";
import Image from "next/image";

export function Tabs({
  tabs = [], // [{ id, label, icon? }]
  activeTab,
  onChange,
  className = "",
  style = {},
}) {
  return (
    <div
      role="tablist"
      className={`ds-tabs ${className}`}
      style={{
        display: "flex",
        borderBottom: "1px solid var(--color-border)",
        gap: "var(--space-2)",
        overflowX: "auto",
        ...style,
      }}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            type="button"
            onClick={() => onChange && onChange(tab.id)}
            style={{
              padding: "10px 16px",
              background: "transparent",
              border: "none",
              borderBottom: `2px solid ${isActive ? "var(--color-primary)" : "transparent"}`,
              color: isActive ? "var(--color-primary)" : "var(--color-text-muted)",
              fontWeight: isActive ? 600 : 500,
              fontSize: 14,
              cursor: "pointer",
              whiteSpace: "nowrap",
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--space-2)",
              transition: "all var(--duration-hover) var(--ease-standard)",
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function Breadcrumb({
  items = [], // [{ label, href? }]
  className = "",
  style = {},
}) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`ds-breadcrumb ${className}`}
      style={{
        display: "flex",
        alignItems: "center",
        fontSize: 13,
        color: "var(--color-text-muted)",
        gap: "var(--space-2)",
        ...style,
      }}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={idx}>
            {idx > 0 && <span aria-hidden="true">/</span>}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                style={{
                  color: "var(--color-text-muted)",
                  textDecoration: "none",
                }}
              >
                {item.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? "page" : undefined}
                style={{
                  color: isLast ? "var(--color-text)" : "var(--color-text-muted)",
                  fontWeight: isLast ? 600 : 400,
                }}
              >
                {item.label}
              </span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export function Stepper({
  steps = [], // [{ title, description? }]
  activeStep = 0, // 0-based
  onStepClick,
  className = "",
  style = {},
}) {
  return (
    <div
      className={`ds-stepper ${className}`}
      role="navigation"
      aria-label="Progress Stepper"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        gap: "var(--space-4)",
        overflowX: "auto",
        padding: "var(--space-2) 0",
        ...style,
      }}
    >
      {steps.map((step, idx) => {
        const isCompleted = idx < activeStep;
        const isCurrent = idx === activeStep;

        return (
          <div
            key={idx}
            onClick={() => isCompleted && onStepClick && onStepClick(idx)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "var(--space-2)",
              cursor: isCompleted && onStepClick ? "pointer" : "default",
              opacity: !isCurrent && !isCompleted ? 0.5 : 1,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: isCompleted
                  ? "var(--color-success)"
                  : isCurrent
                  ? "var(--color-primary)"
                  : "var(--color-surface-2)",
                color: isCompleted || isCurrent ? "var(--color-text-on-accent, #FFFFFF)" : "var(--color-text-muted)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 700,
              }}
              aria-current={isCurrent ? "step" : undefined}
            >
              {isCompleted ? "✓" : idx + 1}
            </div>

            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: isCurrent ? 600 : 500,
                  color: isCurrent ? "var(--color-text)" : "var(--color-text-muted)",
                }}
              >
                {step.title}
              </div>
              {step.description && (
                <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                  {step.description}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Avatar({
  name = "User",
  src,
  size = 36,
  className = "",
  style = {},
}) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className={`ds-avatar ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "var(--color-primary)",
        color: "var(--color-on-primary)",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: Math.round(size * 0.4),
        fontWeight: 700,
        overflow: "hidden",
        userSelect: "none",
        ...style,
      }}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          width={dimension}
          height={dimension}
          unoptimized
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}
