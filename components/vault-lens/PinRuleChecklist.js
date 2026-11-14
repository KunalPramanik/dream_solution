"use client";
import React from "react";

export default function PinRuleChecklist({ pin = "", tempPin = "" }) {
  const clean = String(pin || "").trim();

  const rules = [
    {
      id: "length",
      label: "4 to 6 numeric digits",
      pass: /^\d{4,6}$/.test(clean),
    },
    {
      id: "not_temp",
      label: "Not equal to your temporary PIN",
      pass: clean.length > 0 && clean !== String(tempPin).trim(),
    },
    {
      id: "no_repetition",
      label: "No repetitive digits (e.g. 1111, 2222)",
      pass: clean.length > 0 && !/^(\d)\1+$/.test(clean),
    },
    {
      id: "no_sequence",
      label: "No sequential series (e.g. 1234, 4321)",
      pass:
        clean.length > 0 &&
        !clean.split("").every((d, i, arr) => i === 0 || Number(d) === (Number(arr[i - 1]) + 1) % 10) &&
        !clean.split("").every((d, i, arr) => i === 0 || Number(d) === (Number(arr[i - 1]) - 1 + 10) % 10),
    },
  ];

  return (
    <div
      style={{
        background: "rgba(18, 24, 35, 0.75)",
        border: "1px solid rgba(46, 230, 214, 0.2)",
        borderRadius: 8,
        padding: "12px 14px",
        marginTop: 12,
        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.05)",
      }}
    >
      <div
        style={{
          fontSize: 10,
          fontWeight: 800,
          letterSpacing: "0.08em",
          color: "var(--accent-lens, #2ee6d6)",
          textTransform: "uppercase",
          marginBottom: 8,
        }}
      >
        Security Rules Checklist
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {rules.map((r) => (
          <div
            key={r.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 11,
              color: r.pass ? "#3ddc84" : clean.length > 0 ? "rgba(255, 77, 94, 0.85)" : "#8a98ad",
              transition: "all 0.2s ease",
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 900 }}>
              {r.pass ? "[✓]" : "[•]"}
            </span>
            <span>{r.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
