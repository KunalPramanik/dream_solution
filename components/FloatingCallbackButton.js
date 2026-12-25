"use client";
import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Icons } from "./UI";
import { CallbackModal } from "./CallbackModal";

/**
 * FloatingCallbackButton
 * Fixed, accessible floating action button at the bottom-right of the viewport
 * on all public pages, giving 1-click access to the Call Back modal.
 * Hidden on private portal routes. On narrow phones it collapses to a
 * 46px icon button so it never covers hero headings or form fields.
 */
export default function FloatingCallbackButton() {
  const pathname = usePathname();
  const [modalOpen, setModalOpen] = useState(false);

  // Never render on private portal routes
  if (
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login")
  ) {
    return null;
  }

  return (
    <>
      <div
        className="ds-float-callback-wrap"
        style={{
          bottom:
            pathname === "/"
              ? "max(84px, calc(76px + env(safe-area-inset-bottom)))"
              : "max(24px, calc(16px + env(safe-area-inset-bottom)))",
          right: "max(24px, calc(16px + env(safe-area-inset-right)))",
        }}
      >
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-label="Request an Instant Technical Call Back"
          className="ds-float-callback"
        >
          <span className="ds-float-callback-beacon" aria-hidden="true">
            <span className="ds-float-callback-ping" />
            <span className="ds-float-callback-dot" />
          </span>
          <Icons.Phone width={16} height={16} />
          <span className="ds-float-callback-label">Request Call Back</span>
        </button>
      </div>

      {/* Reusable Call Back Modal */}
      <CallbackModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
