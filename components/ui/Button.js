"use client";
import React from "react";

export function Button({
  children,
  variant = "primary", // 'primary' | 'secondary' | 'ghost' | 'danger'
  size = "md", // 'sm' (32px) | 'md' (40px) | 'lg' (48px)
  loading = false,
  disabled = false,
  type = "button",
  onClick,
  className = "",
  style = {},
  fullWidth = false,
  ...rest
}) {
  const sizeStyles = {
    compact: { minHeight: "var(--control-compact, 40px)", padding: "0 12px", fontSize: 13 },
    sm: { minHeight: "var(--control-compact, 40px)", padding: "0 12px", fontSize: 13 },
    default: { minHeight: "var(--control-default, 48px)", padding: "0 18px", fontSize: 15 },
    md: { minHeight: "var(--control-default, 48px)", padding: "0 18px", fontSize: 15 },
    large: { minHeight: "var(--control-large, 56px)", padding: "0 24px", fontSize: 16 },
    lg: { minHeight: "var(--control-large, 56px)", padding: "0 24px", fontSize: 16 },
  };

  const variantStyles = {
    primary: {
      background: "var(--color-primary)",
      color: "var(--color-on-primary)",
      border: "1px solid transparent",
    },
    secondary: {
      background: "var(--color-surface)",
      color: "var(--color-text)",
      border: "1px solid var(--color-border)",
    },
    ghost: {
      background: "transparent",
      color: "var(--color-text)",
      border: "1px solid transparent",
    },
    danger: {
      background: "var(--color-danger-solid, var(--color-danger))",
      color: "#FFFFFF",
      border: "1px solid transparent",
    },
  };

  const selectedSize = sizeStyles[size] || sizeStyles.md;
  const selectedVariant = variantStyles[variant] || variantStyles.primary;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading ? "true" : undefined}
      onClick={onClick}
      className={`ds-button ds-button-${variant} ds-button-${size} ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "var(--space-3)",
        borderRadius: "var(--radius-md)",
        fontWeight: 600,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        width: fullWidth ? "100%" : "auto",
        transition: "all var(--duration-hover) var(--ease-standard)",
        outlineOffset: "2px",
        ...selectedSize,
        ...selectedVariant,
        ...style,
      }}
      {...rest}
    >
      {loading && (
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ animation: "spin 1s linear infinite" }}
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      )}
      {children}
    </button>
  );
}

export function IconButton({
  icon,
  label,
  variant = "ghost",
  size = "md",
  disabled = false,
  onClick,
  className = "",
  style = {},
  ...rest
}) {
  const sizeMap = {
    sm: { width: 32, height: 32 },
    md: { width: 40, height: 40 },
    lg: { width: 48, height: 48 },
  };

  const sz = sizeMap[size] || sizeMap.md;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`ds-icon-button ${className}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "var(--radius-md)",
        border: variant === "secondary" ? "1px solid var(--color-border)" : "1px solid transparent",
        background: variant === "secondary" ? "var(--color-surface)" : "transparent",
        color: "var(--color-text)",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "background var(--duration-hover) var(--ease-standard)",
        ...sz,
        ...style,
      }}
      {...rest}
    >
      {icon}
    </button>
  );
}

export default Button;
