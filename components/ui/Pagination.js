"use client";
import React from "react";

export function Pagination({
  page = 1,
  pageSize = 20,
  totalCount = 0,
  totalPages = 1,
  onPageChange,
  className = "",
  style = {},
}) {
  const startItem = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(page * pageSize, totalCount);

  return (
    <div
      className={`ds-pagination ${className}`}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "var(--space-3)",
        fontSize: 13,
        color: "var(--color-text-muted)",
        ...style,
      }}
    >
      <div>
        Showing <b style={{ color: "var(--color-text)" }}>{startItem}</b> to{" "}
        <b style={{ color: "var(--color-text)" }}>{endItem}</b> of{" "}
        <b style={{ color: "var(--color-text)" }}>{totalCount}</b> results
      </div>

      <div style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)" }}>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange && onPageChange(page - 1)}
          aria-label="Previous Page"
          style={{
            minHeight: 32,
            padding: "0 12px",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--color-border)",
            background: "var(--color-surface)",
            color: "var(--color-text)",
            cursor: page <= 1 ? "not-allowed" : "pointer",
            opacity: page <= 1 ? 0.4 : 1,
            fontWeight: 500,
          }}
        >
          Previous
        </button>

        <span style={{ padding: "0 6px" }}>
          Page {page} of {Math.max(totalPages, 1)}
        </span>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange && onPageChange(page + 1)}
          aria-label="Next Page"
          style={{
            minHeight: 32,
            padding: "0 12px",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--color-border)",
            background: "var(--color-surface)",
            color: "var(--color-text)",
            cursor: page >= totalPages ? "not-allowed" : "pointer",
            opacity: page >= totalPages ? 0.4 : 1,
            fontWeight: 500,
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default Pagination;
