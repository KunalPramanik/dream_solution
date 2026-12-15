"use client";
import React, { useRef, useState } from "react";

export default function OtpBoxes({ length = 6, value = "", onChange, hasError = false }) {
  const inputRef = useRef(null);
  const [focused, setFocused] = useState(false);

  const clean = String(value || "").replace(/\D/g, "").slice(0, length);
  const digits = clean.split("");
  const activeIndex = Math.min(digits.length, length - 1);

  const handleChange = (e) => {
    const next = String(e.target.value || "").replace(/\D/g, "").slice(0, length);
    onChange(next);
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (pasted) {
      onChange(pasted);
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      style={{
        position: "relative",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: 10,
        margin: "14px 0",
        cursor: "text",
      }}
    >
      {/* Single real accessible input supporting paste & one-time-code autofill */}
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        value={clean}
        onChange={handleChange}
        onPaste={handlePaste}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-label={`Enter ${length}-digit verification code`}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0,
          cursor: "text",
          zIndex: 2,
          fontSize: 16,
        }}
      />

      {/* Camera Lens Aperture Boxes */}
      {Array.from({ length }).map((_, i) => {
        const char = digits[i] || "";
        const isCurrent = focused && i === activeIndex;
        const isFilled = Boolean(char);
        return (
          <div
            key={i}
            aria-hidden="true"
            style={{
              width: 46,
              height: 46,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              fontWeight: 800,
              fontFamily: "var(--font-mono)",
              background: "var(--color-surface)",
              color: "var(--color-text)",
              border: hasError
                ? "2px solid var(--color-danger)"
                : isCurrent
                ? "2.5px solid var(--color-signal)"
                : isFilled
                ? "2px solid var(--color-primary)"
                : "1.5px solid var(--color-border)",
              boxShadow: isCurrent
                ? "0 0 0 3px rgba(255, 176, 32, 0.22)"
                : isFilled
                ? "var(--shadow-1)"
                : "none",
              transform: isCurrent ? "scale(1.08)" : "scale(1)",
              transition: "transform 200ms var(--ease-standard), border-color 200ms var(--ease-standard), box-shadow 200ms var(--ease-standard)",
            }}
          >
            {char || (
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: isCurrent ? "var(--color-signal)" : "var(--color-border-subtle)",
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
