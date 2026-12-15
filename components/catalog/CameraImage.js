"use client";
import React, { useState } from "react";

/**
 * Real Camera Photo Component (Hide-when-missing per AGENTS.md & INSTRUCTIONS.md §5).
 * Never renders a stand-in image or drawn placeholder if the asset is missing or fails to load.
 */
export function CameraImage({
  src,
  alt,
  priority = false,
  className = "",
  style = {},
}) {
  const [failed, setFailed] = useState(false);

  if (!src || typeof src !== "string" || !src.startsWith("/assets/cameras/") || failed) {
    return null;
  }

  return (
    <img
      src={src}
      alt={alt || "CCTV Camera"}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      onError={() => setFailed(true)}
      className={className}
      style={{
        display: "block",
        maxWidth: "100%",
        height: "auto",
        objectFit: "contain",
        ...style,
      }}
    />
  );
}
