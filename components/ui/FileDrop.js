"use client";
import React, { useState, useRef } from "react";

export function FileDrop({
  onFileSelect,
  accept = ".jpg,.jpeg,.png,.pdf",
  maxSizeBytes = 5 * 1024 * 1024, // 5 MB per PRD
  disabled = false,
  label = "Upload Document or KYC File",
  hint = "Drag & drop file here or click to browse (Max 5MB: JPG, PNG, PDF)",
  className = "",
  style = {},
}) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const handleFiles = (files) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setError("");

    if (file.size > maxSizeBytes) {
      setError(`File size exceeds ${(maxSizeBytes / (1024 * 1024)).toFixed(0)}MB limit.`);
      return;
    }

    if (onFileSelect) {
      onFileSelect(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  return (
    <div
      className={`ds-file-drop ${dragActive ? "ds-file-drop-active" : ""} ${className}`}
      onDragEnter={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      style={{
        border: `2px dashed ${dragActive ? "var(--color-primary)" : "var(--color-border)"}`,
        borderRadius: "var(--radius-lg)",
        padding: "var(--space-6)",
        textAlign: "center",
        background: dragActive ? "var(--color-surface-2)" : "var(--color-surface)",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all var(--duration-hover) var(--ease-standard)",
        ...style,
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={disabled}
        style={{ display: "none" }}
        onChange={(e) => handleFiles(e.target.files)}
      />

      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ margin: "0 auto var(--space-3)" }}
        aria-hidden="true"
      >
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>

      <div style={{ fontWeight: 600, fontSize: 14, color: "var(--color-text)" }}>
        {label}
      </div>
      <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginTop: "var(--space-1)" }}>
        {hint}
      </div>

      {error && (
        <div style={{ fontSize: 12, color: "var(--color-danger)", marginTop: "var(--space-2)" }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default FileDrop;
