"use client";
import React from "react";
import { formatPaiseToInr, parseInrToPaise } from "../../lib/ui/currency.js";
export { formatPaiseToInr, parseInrToPaise };

export function MoneyInput({
  valuePaise = 0, // Integer paise
  onChange, // Callback with integer paise
  disabled = false,
  readOnly = false,
  placeholder = "0.00",
  className = "",
  style = {},
  ...rest
}) {
  const displayRupees = valuePaise ? (valuePaise / 100).toFixed(2) : "";

  const handleChange = (e) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    const parts = raw.split(".");
    let clean = parts[0];
    if (parts.length > 1) {
      clean += "." + parts[1].slice(0, 2);
    }
    const num = parseFloat(clean);
    const paise = isNaN(num) ? 0 : Math.round(num * 100);
    if (onChange) onChange(paise);
  };

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: "100%",
        ...style,
      }}
      className={`ds-money-input ${className}`}
    >
      <span
        style={{
          position: "absolute",
          left: 12,
          fontSize: 14,
          fontWeight: 600,
          color: "var(--color-text-muted)",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        ₹
      </span>
      <input
        type="text"
        inputMode="decimal"
        value={displayRupees}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        style={{
          width: "100%",
          minHeight: 40,
          padding: "8px 12px 8px 28px",
          borderRadius: "var(--radius-md)",
          background: "var(--color-surface)",
          color: "var(--color-text)",
          border: "1px solid var(--color-border)",
          fontSize: 14,
          fontFamily: "var(--font-mono)",
          fontVariantNumeric: "tabular-nums",
          outline: "none",
        }}
        {...rest}
      />
    </div>
  );
}

export function PhoneInput({
  value = "",
  onChange,
  disabled = false,
  readOnly = false,
  placeholder = "9832000000",
  className = "",
  style = {},
  ...rest
}) {
  const handleChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
    if (onChange) onChange(digits);
  };

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: "100%",
        ...style,
      }}
      className={`ds-phone-input ${className}`}
    >
      <span
        style={{
          position: "absolute",
          left: 12,
          fontSize: 13,
          fontWeight: 600,
          color: "var(--color-text-muted)",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        +91
      </span>
      <input
        type="tel"
        inputMode="numeric"
        maxLength={10}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        style={{
          width: "100%",
          minHeight: 40,
          padding: "8px 12px 8px 46px",
          borderRadius: "var(--radius-md)",
          background: "var(--color-surface)",
          color: "var(--color-text)",
          border: "1px solid var(--color-border)",
          fontSize: 14,
          fontFamily: "var(--font-mono)",
          letterSpacing: "0.08em",
          outline: "none",
        }}
        {...rest}
      />
    </div>
  );
}

export function DatePicker({
  value,
  onChange,
  min,
  max,
  disabled = false,
  className = "",
  style = {},
  ...rest
}) {
  return (
    <input
      type="date"
      value={value}
      min={min}
      max={max}
      onChange={(e) => onChange && onChange(e.target.value)}
      disabled={disabled}
      className={`ds-datepicker ${className}`}
      style={{
        width: "100%",
        minHeight: 40,
        padding: "8px 12px",
        borderRadius: "var(--radius-md)",
        background: "var(--color-surface)",
        color: "var(--color-text)",
        border: "1px solid var(--color-border)",
        fontSize: 14,
        fontFamily: "inherit",
        outline: "none",
        ...style,
      }}
      {...rest}
    />
  );
}
