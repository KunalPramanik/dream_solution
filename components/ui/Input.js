"use client";
import React, { useState } from "react";

export const Input = React.forwardRef(function Input(
  {
    type = "text",
    value,
    defaultValue,
    onChange,
    onBlur,
    placeholder,
    disabled = false,
    readOnly = false,
    size = "default",
    className = "",
    style = {},
    validate,
    onError,
    ...rest
  },
  ref
) {
  const [touched, setTouched] = useState(false);

  const handleBlur = (e) => {
    setTouched(true);
    if (validate && onError) {
      const errorMsg = validate(e.target.value);
      onError(errorMsg);
    }
    if (onBlur) onBlur(e);
  };

  const handleChange = (e) => {
    if (touched && validate && onError) {
      const errorMsg = validate(e.target.value);
      onError(errorMsg);
    }
    if (onChange) onChange(e);
  };

  return (
    <input
      ref={ref}
      type={type}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      className={`ds-input ${className}`}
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
        transition:
          "border-color var(--duration-hover) var(--ease-standard), box-shadow var(--duration-hover) var(--ease-standard)",
        ...style,
      }}
      {...rest}
    />
  );
});

export const Textarea = React.forwardRef(function Textarea(
  {
    value,
    defaultValue,
    onChange,
    onBlur,
    placeholder,
    rows = 3,
    disabled = false,
    readOnly = false,
    size = "default",
    className = "",
    style = {},
    validate,
    onError,
    ...rest
  },
  ref
) {
  const [touched, setTouched] = useState(false);

  const handleBlur = (e) => {
    setTouched(true);
    if (validate && onError) {
      const errorMsg = validate(e.target.value);
      onError(errorMsg);
    }
    if (onBlur) onBlur(e);
  };

  const handleChange = (e) => {
    if (touched && validate && onError) {
      const errorMsg = validate(e.target.value);
      onError(errorMsg);
    }
    if (onChange) onChange(e);
  };

  return (
    <textarea
      ref={ref}
      rows={rows}
      value={value}
      defaultValue={defaultValue}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      className={`ds-textarea ${className}`}
      style={{
        width: "100%",
        padding: "8px 12px",
        borderRadius: "var(--radius-md)",
        background: "var(--color-surface)",
        color: "var(--color-text)",
        border: "1px solid var(--color-border)",
        fontSize: 14,
        fontFamily: "inherit",
        outline: "none",
        resize: "vertical",
        transition:
          "border-color var(--duration-hover) var(--ease-standard), box-shadow var(--duration-hover) var(--ease-standard)",
        ...style,
      }}
      {...rest}
    />
  );
});

export default Input;
