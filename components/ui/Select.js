"use client";
import React, { useState, useRef, useEffect } from "react";

export function Select({
  options = [], // [{ value, label, disabled? }] or string[]
  value,
  onChange,
  placeholder = "Select an option...",
  disabled = false,
  allowCustom = false,
  customValue = "",
  onCustomChange,
  customOptionLabel = "+ Custom (Add Manual)",
  customPlaceholder = "Enter custom value...",
  size = "default",
  children,
  className = "",
  style = {},
  ...rest
}) {
  const isCustomSelected = allowCustom && value === "__custom__";
  const hasOptionsProp = Array.isArray(options) && options.length > 0;

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8 }}>
      <select
        value={value}
        onChange={(e) => onChange && onChange(e.target.value)}
        disabled={disabled}
        className={`ds-select ${className}`}
        style={{
          width: "100%",
          height:
            size === "compact"
              ? "var(--control-compact, 40px)"
              : size === "large"
                ? "var(--control-large, 56px)"
                : "var(--control-default, 48px)",
          minHeight:
            size === "compact"
              ? "var(--control-compact, 40px)"
              : size === "large"
                ? "var(--control-large, 56px)"
                : "var(--control-default, 48px)",
          boxSizing: "border-box",
          padding: "8px 12px",
          borderRadius: "var(--radius-md)",
          background: "var(--color-surface)",
          color: "var(--color-text)",
          border: "1px solid var(--color-border)",
          fontSize: 14,
          lineHeight: "20px",
          fontFamily: "inherit",
          outline: "none",
          cursor: disabled ? "not-allowed" : "pointer",
          ...style,
        }}
        {...rest}
      >
        {placeholder && hasOptionsProp && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {hasOptionsProp
          ? options.map((opt) => {
              const val = typeof opt === "object" ? opt.value : opt;
              const lbl = typeof opt === "object" ? opt.label : opt;
              const dis = typeof opt === "object" ? opt.disabled : false;
              return (
                <option key={val} value={val} disabled={dis}>
                  {lbl}
                </option>
              );
            })
          : children}
        {allowCustom && <option value="__custom__">{customOptionLabel}</option>}
      </select>
      {isCustomSelected && (
        <input
          type="text"
          value={customValue}
          onChange={(e) => onCustomChange && onCustomChange(e.target.value)}
          placeholder={customPlaceholder}
          required
          className="ds-input"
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
          }}
        />
      )}
    </div>
  );
}

export function Combobox({
  options = [],
  value,
  onChange,
  placeholder = "Search and select...",
  disabled = false,
  className = "",
  style = {},
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const formattedOptions = options.map((opt) => (typeof opt === "object" ? opt : { value: opt, label: opt }));

  const filtered = query
    ? formattedOptions.filter((opt) => opt.label.toLowerCase().includes(query.toLowerCase()))
    : formattedOptions;

  const selectedOpt = formattedOptions.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={containerRef}
      className={`ds-combobox ${className}`}
      style={{ position: "relative", width: "100%", ...style }}
    >
      <input
        type="text"
        disabled={disabled}
        placeholder={selectedOpt ? selectedOpt.label : placeholder}
        value={open ? query : selectedOpt ? selectedOpt.label : ""}
        onChange={(e) => {
          setQuery(e.target.value);
          if (!open) setOpen(true);
        }}
        onFocus={() => {
          setOpen(true);
          setQuery("");
        }}
        style={{
          width: "100%",
          minHeight: 40,
          padding: "8px 12px",
          borderRadius: "var(--radius-md)",
          background: "var(--color-surface)",
          color: "var(--color-text)",
          border: "1px solid var(--color-border)",
          fontSize: 14,
          outline: "none",
        }}
      />

      {open && (
        <ul
          role="listbox"
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            maxHeight: 220,
            overflowY: "auto",
            background: "var(--color-surface-raised)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--shadow-2)",
            zIndex: "var(--z-drawer)",
            margin: 0,
            padding: "4px",
            listStyle: "none",
          }}
        >
          {filtered.length === 0 ? (
            <li
              style={{
                padding: "8px 12px",
                fontSize: 13,
                color: "var(--color-text-muted)",
              }}
            >
              No matches found
            </li>
          ) : (
            filtered.map((opt) => (
              <li
                key={opt.value}
                role="option"
                aria-selected={opt.value === value}
                onClick={() => {
                  if (onChange) onChange(opt.value);
                  setOpen(false);
                  setQuery("");
                }}
                style={{
                  padding: "8px 12px",
                  fontSize: 13,
                  borderRadius: "var(--radius-sm)",
                  cursor: "pointer",
                  color: "var(--color-text)",
                  background: opt.value === value ? "var(--color-surface-2)" : "transparent",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--color-surface-2)";
                }}
                onMouseLeave={(e) => {
                  if (opt.value !== value) {
                    e.currentTarget.style.background = "transparent";
                  }
                }}
              >
                {opt.label}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

export default Select;
