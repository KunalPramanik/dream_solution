"use client";
import React, { useRef, useState } from "react";

export default function OtpBoxes({ length = 6, value = "", onChange, hasError = false }) {
  const inputRef = useRef(null);
  const [focused, setFocused] = useState(false);

  const clean = String(value || "")
    .replace(/\D/g, "")
    .slice(0, length);
  const digits = clean.split("");
  const activeIndex = Math.min(digits.length, length - 1);
  const isComplete = clean.length === length && !hasError;

  const handleChange = (e) => {
    const next = String(e.target.value || "")
      .replace(/\D/g, "")
      .slice(0, length);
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
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div
        aria-hidden="true"
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: "var(--color-bg)",
          border: "1px solid var(--color-border-subtle)",
          boxShadow: "inset 0 1px 0 rgba(196, 164, 112, 0.28)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: isComplete ? "var(--color-success)" : "var(--color-primary)",
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      </div>
      <div
        onClick={() => inputRef.current?.focus()}
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 10,
          margin: "10px 0 4px",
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

        {/* Focus-Ring Digit Boxes */}
        {Array.from({ length }).map((_, i) => {
          const char = digits[i] || "";
          const isCurrent = focused && i === activeIndex && !isComplete;
          const isFilled = Boolean(char);
          return (
            <div
              key={i}
              aria-hidden="true"
              style={{
                width: 46,
                height: 52,
                borderRadius: 12,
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
                  : isComplete
                    ? "2px solid var(--color-success)"
                    : isCurrent
                      ? "2px solid var(--color-primary)"
                      : isFilled
                        ? "1.5px solid var(--color-border-strong)"
                        : "1.5px solid var(--color-border-subtle)",
                boxShadow: isCurrent
                  ? "0 0 0 3px rgba(196, 164, 112, 0.24), inset 0 1px 0 rgba(255,255,255,0.22)"
                  : isComplete
                    ? "0 0 0 3px rgba(15, 123, 63, 0.16)"
                    : "inset 0 1px 0 rgba(255,255,255,0.12)",
                transform: isCurrent ? "scale(1.08)" : "scale(1)",
                transition:
                  "transform 200ms var(--ease-standard), border-color 200ms var(--ease-standard), box-shadow 200ms var(--ease-standard)",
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

      {/* Success Lock Indicator */}
      {isComplete && (
        <div
          aria-live="polite"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 12px",
            borderRadius: 999,
            background: "var(--color-success-bg)",
            color: "var(--color-success)",
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <span aria-hidden="true">✓</span> Code ready — tap Sign In
        </div>
      )}
    </div>
  );
}
