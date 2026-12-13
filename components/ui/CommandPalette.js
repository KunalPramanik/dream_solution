"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function CommandPalette({
  isOpen = false,
  onClose,
  items = [], // [{ id, title, category, shortcut, onSelect, href }]
}) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filtered = query
    ? items.filter(
        (it) =>
          it.title.toLowerCase().includes(query.toLowerCase()) ||
          it.category?.toLowerCase().includes(query.toLowerCase())
      )
    : items;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (onClose) onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % Math.max(filtered.length, 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = filtered[selectedIndex];
        if (selected) {
          if (selected.onSelect) selected.onSelect();
          else if (selected.href) router.push(selected.href);
          if (onClose) onClose();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose, router]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-modal)",
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: "15vh",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 580,
          background: "#0A1820",
          border: "1px solid rgba(126, 200, 192, 0.24)",
          borderRadius: "var(--radius-xl)",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          color: "#EEF2F5",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 18px 8px",
          }}
        >
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", color: "#7DA2FF" }}>
              OPERATIONS / PREVIEW
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#EEF2F5", marginTop: 2 }}>
              Command palette
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(126, 200, 192, 0.2)",
              color: "#EEF2F5",
              borderRadius: "var(--radius-md)",
              padding: "4px 10px",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            Close ×
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 18px 12px",
            borderBottom: "1px solid rgba(126, 200, 192, 0.14)",
            gap: "var(--space-3)",
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#7DA2FF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to a module..."
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              color: "#EEF2F5",
              fontSize: 15,
              outline: "none",
            }}
          />

          <kbd
            style={{
              fontSize: 11,
              padding: "2px 6px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid rgba(126, 200, 192, 0.2)",
              color: "rgba(214, 240, 237, 0.7)",
              background: "rgba(255, 255, 255, 0.05)",
            }}
          >
            ESC
          </kbd>
        </div>

        <div style={{ maxHeight: 320, overflowY: "auto", padding: "8px 10px" }}>
          {filtered.length === 0 ? (
            <div style={{ padding: "24px", textAlign: "center", color: "rgba(214, 240, 237, 0.65)", fontSize: 13 }}>
              No matching commands or pages
            </div>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id || idx}
                  onClick={() => {
                    if (item.onSelect) item.onSelect();
                    else if (item.href) router.push(item.href);
                    if (onClose) onClose();
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    marginBottom: 4,
                    borderRadius: "var(--radius-md)",
                    background: isSelected ? "#7DA2FF" : "rgba(255, 255, 255, 0.04)",
                    color: isSelected ? "#101C2C" : "#EEF2F5",
                    fontWeight: isSelected ? 700 : 500,
                    cursor: "pointer",
                    fontSize: 14,
                    transition: "background 0.12s ease, color 0.12s ease",
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                    {item.category && (
                      <span
                        style={{
                          fontSize: 11,
                          padding: "2px 6px",
                          borderRadius: "var(--radius-sm)",
                          background: isSelected ? "rgba(6, 15, 21, 0.12)" : "rgba(255, 255, 255, 0.08)",
                          border: isSelected ? "1px solid rgba(6, 15, 21, 0.2)" : "1px solid rgba(126, 200, 192, 0.18)",
                          color: isSelected ? "#101C2C" : "#7DA2FF",
                        }}
                      >
                        {item.category}
                      </span>
                    )}
                    <span>{item.title}</span>
                  </div>

                  {item.shortcut && (
                    <kbd
                      style={{
                        fontSize: 11,
                        padding: "2px 6px",
                        borderRadius: "var(--radius-sm)",
                        border: isSelected ? "1px solid rgba(6, 15, 21, 0.25)" : "1px solid rgba(126, 200, 192, 0.2)",
                        color: isSelected ? "#101C2C" : "rgba(214, 240, 237, 0.72)",
                        background: isSelected ? "rgba(6, 15, 21, 0.08)" : "rgba(255, 255, 255, 0.05)",
                      }}
                    >
                      {item.shortcut}
                    </kbd>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
