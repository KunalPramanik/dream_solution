"use client";
import React, { useState } from "react";
import { Pagination } from "./Pagination";

export function Table({
  columns = [], // [{ key, title, render?, sortable?, align? }]
  data = [],
  rowKey = "id",
  sortColumn,
  sortDirection = "asc", // 'asc' | 'desc'
  onSort,
  loading = false,
  emptyText = "No records found",
  pagination, // { page, pageSize, totalCount, totalPages, onPageChange }
  stickyHeader = true,
  onRowClick,
  className = "",
  style = {},
}) {
  const [internalSortCol, setInternalSortCol] = useState(sortColumn);
  const [internalSortDir, setInternalSortDir] = useState(sortDirection);

  const handleHeaderClick = (col) => {
    if (!col.sortable) return;
    const nextDir =
      internalSortCol === col.key && internalSortDir === "asc" ? "desc" : "asc";
    setInternalSortCol(col.key);
    setInternalSortDir(nextDir);
    if (onSort) onSort(col.key, nextDir);
  };

  return (
    <div
      className={`ds-table-container ${className}`}
      style={{
        width: "100%",
        overflowX: "auto",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        background: "var(--color-surface)",
        ...style,
      }}
    >
      <table
        className="ds-table"
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: 14,
          color: "var(--color-text)",
          textAlign: "left",
        }}
      >
        <thead>
          <tr
            style={{
              background: "var(--color-surface-2)",
              borderBottom: "1px solid var(--color-border)",
            }}
          >
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => handleHeaderClick(col)}
                style={{
                  padding: "10px 14px",
                  fontWeight: 600,
                  fontSize: 13,
                  color: "var(--color-text-muted)",
                  position: stickyHeader ? "sticky" : "static",
                  top: 0,
                  zIndex: "var(--z-sticky)",
                  cursor: col.sortable ? "pointer" : "default",
                  userSelect: "none",
                  textAlign: col.align || "left",
                }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "var(--space-1)",
                  }}
                >
                  <span>{col.title}</span>
                  {col.sortable && internalSortCol === col.key && (
                    <span style={{ fontSize: 11, color: "var(--color-primary)" }}>
                      {internalSortDir === "asc" ? "▲" : "▼"}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{ padding: "32px", textAlign: "center", color: "var(--color-text-muted)" }}
              >
                Loading records...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                style={{ padding: "40px", textAlign: "center", color: "var(--color-text-muted)" }}
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, idx) => (
              <tr
                key={row[rowKey] || idx}
                onClick={() => onRowClick && onRowClick(row)}
                style={{
                  borderBottom: "1px solid var(--color-border-subtle)",
                  cursor: onRowClick ? "pointer" : "default",
                  transition: "background var(--duration-hover) var(--ease-standard)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--color-surface-2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    style={{
                      padding: "12px 14px",
                      textAlign: col.align || "left",
                    }}
                  >
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      {pagination && (
        <div style={{ padding: "12px 16px", borderTop: "1px solid var(--color-border-subtle)" }}>
          <Pagination {...pagination} />
        </div>
      )}
    </div>
  );
}

export default Table;
