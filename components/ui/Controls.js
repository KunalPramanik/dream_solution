"use client";
import React from "react";

export function Checkbox({
  checked,
  onChange,
  label,
  disabled = false,
  id,
  className = "",
  style = {},
  ...rest
}) {
  return (
    <label
      htmlFor={id}
      className={`ds-checkbox ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-3)",
        fontSize: 14,
        color: "var(--color-text)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        userSelect: "none",
        ...style,
      }}
    >
      <input
        type="checkbox"
        id={id}
        checked={checked !== undefined ? Boolean(checked) : undefined}
        onChange={(e) => onChange && onChange(e.target.checked, e)}
        disabled={disabled}
        style={{
          width: 18,
          height: 18,
          borderRadius: "var(--radius-sm)",
          accentColor: "var(--color-primary)",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
        {...rest}
      />
      {label && <span>{label}</span>}
    </label>
  );
}

export function Radio({
  name,
  value,
  checked,
  onChange,
  label,
  disabled = false,
  id,
  className = "",
  style = {},
  ...rest
}) {
  return (
    <label
      htmlFor={id}
      className={`ds-radio ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-3)",
        fontSize: 14,
        color: "var(--color-text)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        userSelect: "none",
        ...style,
      }}
    >
      <input
        type="radio"
        id={id}
        name={name}
        value={value}
        checked={checked}
        onChange={(e) => onChange && onChange(e.target.value)}
        disabled={disabled}
        style={{
          width: 18,
          height: 18,
          accentColor: "var(--color-primary)",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
        {...rest}
      />
      {label && <span>{label}</span>}
    </label>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  id,
  className = "",
  style = {},
}) {
  return (
    <label
      htmlFor={id}
      className={`ds-switch ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-3)",
        fontSize: 14,
        color: "var(--color-text)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        userSelect: "none",
        ...style,
      }}
    >
      <div
        style={{
          position: "relative",
          width: 44,
          height: 24,
          borderRadius: "var(--radius-full)",
          background: checked ? "var(--color-primary)" : "var(--color-border)",
          transition: "background var(--duration-hover) var(--ease-standard)",
          cursor: disabled ? "not-allowed" : "pointer",
        }}
        onClick={() => !disabled && onChange && onChange(!checked)}
      >
        <div
          style={{
            position: "absolute",
            top: 2,
            left: checked ? 22 : 2,
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: "var(--color-surface-pure, #FFFFFF)",
            boxShadow: "var(--shadow-1)",
            transition: "left var(--duration-hover) var(--ease-standard)",
          }}
        />
      </div>
      {label && <span>{label}</span>}
    </label>
  );
}
