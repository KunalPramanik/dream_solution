"use client";
import React, { useRef, useState } from "react";

export default function OtpBoxes({ length = 6, value = "", onChange, hasError = false }) {
  const inputsRef = useRef([]);
  const digits = (value || "").split("").slice(0, length);
  while (digits.length < length) digits.push("");

  const handleChange = (index, char) => {
    const digit = char.replace(/\D/g, "").slice(-1);
    const newDigits = [...digits];
    newDigits[index] = digit;
    const combined = newDigits.join("");
    onChange(combined);

    // Auto-advance
    if (digit && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (pasted) {
      onChange(pasted);
      const nextIndex = Math.min(pasted.length, length - 1);
      inputsRef.current[nextIndex]?.focus();
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: 10,
        margin: "16px 0",
      }}
    >
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputsRef.current[i] = el)}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i] || ""}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          style={{
            width: 44,
            height: 52,
            fontSize: 22,
            fontWeight: 800,
            textAlign: "center",
            fontFamily: "ui-monospace, JetBrains Mono, monospace",
            borderRadius: 8,
            background: "rgba(18, 24, 35, 0.9)",
            border: hasError
              ? "2px solid var(--color-danger, #ff4d5e)"
              : digits[i]
              ? "2px solid var(--color-primary, #2ee6d6)"
              : "1px solid var(--border-subtle, rgba(255, 255, 255, 0.15))",
            color: "var(--text-primary, #e8eef7)",
            boxShadow: digits[i] ? "0 0 12px rgba(46, 230, 214, 0.25)" : "none",
            outline: "none",
            transition: "all 0.15s ease",
          }}
        />
      ))}
    </div>
  );
}
