"use client";
import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * PageTransitionShell
 * - Renders a top hairline optical scroll-progress bar on public routes.
 * - Triggers a subtle, GPU-smooth entrance transition on route change.
 * - Respects prefers-reduced-motion.
 */
export default function PageTransitionShell({ children }) {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);

  const isPortal =
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login");

  useEffect(() => {
    if (isPortal || typeof window === "undefined") return;
    const onScroll = () => {
      const doc = document.documentElement;
      const max = (doc.scrollHeight || 1) - (window.innerHeight || 1);
      const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      setProgress(pct);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [isPortal, pathname]);

  return (
    <>
      {!isPortal && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: `${progress}%`,
            height: 2,
            background: "var(--color-signal)",
            zIndex: 10001,
            pointerEvents: "none",
            transition: "width 80ms linear",
          }}
        />
      )}
      <div key={pathname} className="ds-route-enter">
        {children}
      </div>
    </>
  );
}
