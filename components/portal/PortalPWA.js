"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Icons } from "./UI";

export default function PWARegistration() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    // Check if running as standalone PWA
    const isStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    setIsStandalone(isStandaloneMode);

    // Detect iOS Safari
    const ua = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(ua);
    setIsIos(isIosDevice);

    // Register Service Worker
    if ("serviceWorker" in navigator && process.env.NODE_ENV !== "development") {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          // Check for periodic updates
          reg.onupdatefound = () => {
            const installingWorker = reg.installing;
            if (installingWorker) {
              installingWorker.onstatechange = () => {
                if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
                  // New version available
                }
              };
            }
          };
        })
        .catch(() => {});
    }

    // Android/Chrome beforeinstallprompt event
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setDeferredPrompt(null);
      }
    } else if (isIos) {
      setShowIosGuide(true);
    }
  };

  if (isStandalone) return null;

  return (
    <>
      {/* Subtle install bar if install is available */}
      {deferredPrompt && (
        <div
          style={{
            position: "fixed",
            bottom: "max(12px, env(safe-area-inset-bottom))",
            left: 16,
            right: 16,
            maxWidth: 420,
            margin: "0 auto",
            backgroundColor: "var(--card-solid)",
            border: "1px solid var(--a)",
            padding: "10px 16px",
            zIndex: 900,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxShadow: "0 4px 20px rgba(0,0,0,0.6)",
          }}
          className="hud"
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Image src="/icon.png" alt="App Icon" width={28} height={28} />
            <span style={{ fontSize: 13, fontWeight: 600 }}>Install Dream Solutions App</span>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              className="btn"
              onClick={handleInstallClick}
              style={{ padding: "6px 12px", fontSize: 12, minHeight: 36, margin: 0 }}
            >
              Install
            </button>
            <button
              type="button"
              onClick={() => setDeferredPrompt(null)}
              aria-label="Dismiss"
              style={{
                background: "transparent",
                border: "none",
                color: "var(--mut)",
                cursor: "pointer",
                padding: 6,
              }}
            >
              <Icons.Close width={14} height={14} />
            </button>
          </div>
        </div>
      )}

      {/* iOS Safari 'Add to Home Screen' Guidance Modal */}
      {showIosGuide && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(4, 8, 12, 0.88)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={() => setShowIosGuide(false)}
        >
          <div
            className="hud"
            style={{ maxWidth: 380, width: "100%", textAlign: "left" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="tag">IPHONE / IPAD INSTALL</span>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                style={{ background: "transparent", border: "none", color: "var(--fg)", cursor: "pointer", padding: 8 }}
              >
                <Icons.Close />
              </button>
            </div>
            <h3 style={{ margin: "8px 0" }}>Install to Home Screen</h3>
            <p className="l" style={{ fontSize: 14 }}>
              To install the Dream Solutions Management App on iPhone Safari:
            </p>
            <ol style={{ paddingLeft: 20, margin: "12px 0", lineHeight: 1.8, fontSize: 14 }}>
              <li>
                Tap the <b>Share</b> button (square with upward arrow) at the bottom toolbar of Safari.
              </li>
              <li>
                Scroll down the share sheet and tap <b>&apos;Add to Home Screen&apos;</b>.
              </li>
              <li>
                Tap <b>Add</b> at the top right to complete.
              </li>
            </ol>
            <p style={{ fontSize: 12, color: "var(--mut)", borderTop: "1px solid var(--line)", paddingTop: 10 }}>
              <b>Notice:</b> On iOS 16.4 and newer, push alerts are only enabled when launched from the Home Screen.
            </p>
            <button
              type="button"
              className="btn o"
              onClick={() => setShowIosGuide(false)}
              style={{ width: "100%", marginTop: 12, minHeight: 44 }}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
