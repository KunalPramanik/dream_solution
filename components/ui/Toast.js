"use client";
import React, { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ message, type = "info", duration }) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    const ttl = duration !== undefined ? duration : type === "error" ? 0 : 4000;

    setToasts((prev) => [...prev, { id, message, type }]);

    if (ttl > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, ttl);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div
        className="ds-toast-container"
        style={{
          position: "fixed",
          top: "var(--space-6)",
          right: "var(--space-6)",
          zIndex: "var(--z-toast)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-2)",
          maxWidth: 380,
          width: "calc(100vw - 32px)",
          pointerEvents: "none",
        }}
      >
        {toasts.map((toast) => {
          const isError = toast.type === "error";
          return (
            <div
              key={toast.id}
              role={isError ? "alert" : "status"}
              style={{
                pointerEvents: "auto",
                background: "var(--color-surface-raised)",
                border: `1px solid ${isError ? "var(--color-danger)" : "var(--color-border)"}`,
                borderRadius: "var(--radius-md)",
                padding: "12px 16px",
                boxShadow: "var(--shadow-3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "var(--space-3)",
                fontSize: 13,
                color: "var(--color-text)",
              }}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss toast"
                style={{
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--color-text-muted)",
                  fontSize: 16,
                  padding: 0,
                }}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      addToast: () => {},
      removeToast: () => {},
    };
  }
  return ctx;
}

export function Tooltip({ text, children, className = "" }) {
  const [visible, setVisible] = useState(false);

  return (
    <div
      className={`ds-tooltip-wrapper ${className}`}
      style={{ position: "relative", display: "inline-block" }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && text && (
        <div
          role="tooltip"
          style={{
            position: "absolute",
            bottom: "calc(100% + 6px)",
            left: "50%",
            transform: "translateX(-50%)",
            background: "var(--color-surface-raised)",
            color: "var(--color-text)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-sm)",
            padding: "4px 8px",
            fontSize: 12,
            whiteSpace: "nowrap",
            boxShadow: "var(--shadow-2)",
            zIndex: "var(--z-tooltip)",
            pointerEvents: "none",
          }}
        >
          {text}
        </div>
      )}
    </div>
  );
}

export default ToastProvider;
