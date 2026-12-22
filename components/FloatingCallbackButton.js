"use client";
import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Icons } from "./UI";
import { CallbackModal } from "./CallbackModal";

/**
 * FloatingCallbackButton Component
 * Fixed, accessible floating action button at the bottom-right of the viewport
 * on all public pages, allowing instant 1-click access to the Call Back modal.
 * Hidden on /portal routes per Rule R7.
 */
export default function FloatingCallbackButton() {
  const pathname = usePathname();
  const [modalOpen, setModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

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
        className="floating-callback-container"
        style={{
          position: "fixed",
          bottom:
            pathname === "/"
              ? "max(84px, calc(76px + env(safe-area-inset-bottom)))"
              : "max(24px, calc(16px + env(safe-area-inset-bottom)))",
          right: "max(24px, calc(16px + env(safe-area-inset-right)))",
          zIndex: 89,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          aria-label="Request an Instant Technical Call Back"
          className="floating-callback-btn"
          style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "12px 18px",
            background: "linear-gradient(135deg, var(--color-primary, #0b5fd1) 0%, #0a4fb0 100%)",
            color: "#ffffff",
            border: "1px solid rgba(255, 255, 255, 0.25)",
            borderRadius: "9999px",
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 13,
            letterSpacing: "0.04em",
            boxShadow: isHovered
              ? "0 8px 24px -2px rgba(11, 95, 209, 0.55), 0 0 20px rgba(0, 229, 255, 0.35)"
              : "0 6px 20px -2px rgba(0, 0, 0, 0.35)",
            transform: isHovered ? "translateY(-3px) scale(1.03)" : "translateY(0) scale(1)",
            transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
            touchAction: "manipulation",
            whiteSpace: "nowrap",
          }}
        >
          {/* Animated Pulsing Beacon Dot */}
          <span
            style={{
              position: "relative",
              display: "flex",
              width: 10,
              height: 10,
              flexShrink: 0,
            }}
          >
            <span
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                background: "#25d366",
                opacity: 0.75,
                animation: "ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite",
              }}
            />
            <span
              style={{
                position: "relative",
                display: "inline-flex",
                borderRadius: "50%",
                width: 10,
                height: 10,
                background: "#25d366",
              }}
            />
          </span>

          <Icons.Phone width={16} height={16} />
          <span>Request Call Back</span>
        </button>
      </div>

      {/* Reusable Call Back Modal */}
      <CallbackModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />

      <style jsx global>{`
        @keyframes ping {
          75%,
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        @media (max-width: 640px) {
          .floating-callback-btn {
            padding: 10px 14px !important;
            font-size: 12px !important;
          }
        }
      `}</style>
    </>
  );
}
