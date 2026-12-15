"use client";
import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export function Modal({
  isOpen = false,
  onClose,
  title,
  children,
  maxWidth = 540,
  className = "",
  style = {},
}) {
  const modalRef = useRef(null);

  // Close on Escape key press & handle scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (onClose) onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "ds-modal-title" : undefined}
      className={`ds-modal-overlay ${className}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-modal)",
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "var(--space-4)",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        ref={modalRef}
        className="ds-modal-content"
        style={{
          width: "100%",
          maxWidth,
          background: "var(--color-surface-raised)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-xl)",
          boxShadow: "var(--shadow-3)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          animation: "fadeIn 0.2s ease-out",
          ...style,
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--color-border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {title && (
            <h3
              id="ds-modal-title"
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 600,
                color: "var(--color-text)",
              }}
            >
              {title}
            </h3>
          )}

          {onClose && (
            <button
              type="button"
              aria-label="Close dialog"
              onClick={onClose}
              style={{
                background: "transparent",
                border: "none",
                fontSize: 20,
                color: "var(--color-text-muted)",
                cursor: "pointer",
                padding: "4px 8px",
                lineHeight: 1,
              }}
            >
              ×
            </button>
          )}
        </div>

        <div style={{ padding: "20px", maxHeight: "80vh", overflowY: "auto" }}>
          {children}
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(modalContent, document.body) : modalContent;
}

export function Drawer({
  isOpen = false,
  onClose,
  title,
  children,
  width = 440,
  className = "",
  style = {},
}) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && onClose) onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className={`ds-drawer-overlay ${className}`}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: "var(--z-drawer)",
        background: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(3px)",
        display: "flex",
        justifyContent: "flex-end",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className="ds-drawer-content"
        style={{
          width: "100%",
          maxWidth: width,
          height: "100%",
          background: "var(--color-surface-raised)",
          borderLeft: "1px solid var(--color-border)",
          boxShadow: "var(--shadow-3)",
          display: "flex",
          flexDirection: "column",
          ...style,
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--color-border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {title && (
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "var(--color-text)" }}>
              {title}
            </h3>
          )}
          {onClose && (
            <button
              type="button"
              aria-label="Close drawer"
              onClick={onClose}
              style={{
                background: "transparent",
                border: "none",
                fontSize: 20,
                color: "var(--color-text-muted)",
                cursor: "pointer",
                padding: "4px 8px",
              }}
            >
              ×
            </button>
          )}
        </div>

        <div style={{ flex: 1, padding: "20px", overflowY: "auto" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default Modal;
