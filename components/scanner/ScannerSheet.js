"use client";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useCamera } from "./useCamera";
import { useBarcodeDetector } from "./useBarcodeDetector";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { AlertTriangle, Camera, Check, Flashlight, RefreshCw } from "lucide-react";

export function ScannerSheet({
  isOpen = false,
  onClose,
  onScan,
  title = "Scan Barcode / QR Code",
  subtitle = "Align code within viewfinder target",
  continuous = false,
}) {
  const [manualCode, setManualCode] = useState("");
  const [scannedItems, setScannedItems] = useState([]);
  const [lastFeedback, setLastFeedback] = useState(null);
  const fileInputRef = useRef(null);

  const {
    videoRef,
    isStreaming,
    hasTorch,
    torchOn,
    cameraError,
    startCamera,
    stopCamera,
    toggleFacingMode,
    toggleTorch,
  } = useCamera();

  const handleDetectedCode = (code, format) => {
    // Play brief audio confirmation or haptic vibration
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate(50);
      } catch {}
    }

    setLastFeedback({ code, time: new Date().toLocaleTimeString() });
    setScannedItems((prev) => [code, ...prev.filter((c) => c !== code)]);

    if (onScan) {
      onScan(code, format);
    }

    if (!continuous && onClose) {
      setTimeout(() => {
        stopCamera();
        onClose();
      }, 300);
    }
  };

  const { scanImageFile } = useBarcodeDetector({
    videoRef,
    isStreaming,
    onScan: handleDetectedCode,
  });

  // Start camera when sheet opens, stop when closes
  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      stopCamera();
      setLastFeedback(null);
    }
  }, [isOpen]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    const clean = manualCode.trim();
    if (!clean) return;
    handleDetectedCode(clean, "manual_input");
    setManualCode("");
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await scanImageFile(file);
    } catch {
      alert("No readable barcode or QR code found in selected image.");
    }
    e.target.value = "";
  };

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanner-sheet-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 500,
          background: "var(--color-surface, #121826)",
          borderRadius: "var(--radius-lg, 16px)",
          border: "1px solid var(--color-border, #334155)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.6)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 20px",
            borderBottom: "1px solid var(--color-border, #334155)",
          }}
        >
          <div>
            <h3 id="scanner-sheet-title" style={{ margin: 0, fontSize: 16, color: "var(--color-text, #fff)" }}>
              {title}
            </h3>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--color-text-muted, #94a3b8)" }}>{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scanner"
            style={{
              background: "transparent",
              border: "none",
              color: "var(--color-text-muted, #94a3b8)",
              fontSize: 20,
              cursor: "pointer",
              padding: 4,
            }}
          >
            ✕
          </button>
        </div>

        {/* Viewfinder Viewport */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 280,
            background: "#000",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {cameraError ? (
            <div style={{ textAlign: "center", padding: 24, color: "#ff6b6b", fontSize: 13 }}>
              <AlertTriangle size={16} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} />{" "}
              {cameraError}
            </div>
          ) : (
            <video
              ref={videoRef}
              playsInline
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          )}

          {/* Aim Reticle Overlay */}
          {!cameraError && (
            <div
              style={{
                position: "absolute",
                width: 200,
                height: 200,
                border: "2px solid rgba(0, 229, 255, 0.6)",
                borderRadius: 16,
                boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.45)",
                pointerEvents: "none",
              }}
            >
              {/* Corner Accents */}
              <div
                style={{
                  position: "absolute",
                  top: -2,
                  left: -2,
                  width: 24,
                  height: 24,
                  borderTop: "4px solid #00e5ff",
                  borderLeft: "4px solid #00e5ff",
                  borderTopLeftRadius: 16,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: -2,
                  right: -2,
                  width: 24,
                  height: 24,
                  borderTop: "4px solid #00e5ff",
                  borderRight: "4px solid #00e5ff",
                  borderTopRightRadius: 16,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: -2,
                  left: -2,
                  width: 24,
                  height: 24,
                  borderBottom: "4px solid #00e5ff",
                  borderLeft: "4px solid #00e5ff",
                  borderBottomLeftRadius: 16,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: -2,
                  right: -2,
                  width: 24,
                  height: 24,
                  borderBottom: "4px solid #00e5ff",
                  borderRight: "4px solid #00e5ff",
                  borderBottomRightRadius: 16,
                }}
              />
            </div>
          )}

          {/* Camera Action Buttons (Torch & Camera Flip) */}
          <div
            style={{
              position: "absolute",
              bottom: 12,
              display: "flex",
              gap: 12,
              zIndex: 2,
            }}
          >
            {hasTorch && (
              <button
                type="button"
                onClick={toggleTorch}
                style={{
                  background: torchOn ? "#ffd700" : "rgba(0,0,0,0.6)",
                  color: torchOn ? "#000" : "#fff",
                  border: "1px solid rgba(255,255,255,0.3)",
                  borderRadius: 20,
                  padding: "6px 14px",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                <Flashlight size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} />
                {torchOn ? "Torch ON" : "Torch OFF"}
              </button>
            )}

            <button
              type="button"
              onClick={toggleFacingMode}
              style={{
                background: "rgba(0,0,0,0.6)",
                color: "#fff",
                border: "1px solid rgba(255,255,255,0.3)",
                borderRadius: 20,
                padding: "6px 14px",
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              <RefreshCw size={14} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} /> Flip Camera
            </button>
          </div>
        </div>

        {/* Live Feedback Toast */}
        {lastFeedback && (
          <div
            style={{
              background: "rgba(37, 211, 102, 0.15)",
              borderBottom: "1px solid var(--color-success, #22c55e)",
              padding: "8px 16px",
              color: "var(--color-success, #22c55e)",
              fontSize: 12,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>
              <Check size={15} aria-hidden="true" style={{ verticalAlign: "-3px", marginRight: 6 }} /> Scanned:{" "}
              <b>{lastFeedback.code}</b>
            </span>
            <span>{lastFeedback.time}</span>
          </div>
        )}

        {/* Controls: Manual Input & File Scan */}
        <div style={{ padding: 16 }}>
          <form onSubmit={handleManualSubmit} style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <Input
              type="text"
              placeholder="Or enter serial / asset tag manually..."
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              style={{ flex: 1 }}
            />
            <Button type="submit" variant="secondary" size="md">
              Apply
            </Button>
          </form>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--color-primary, #00e5ff)",
                fontSize: 12,
                cursor: "pointer",
                textDecoration: "underline",
                padding: 0,
              }}
            >
              <Camera size={15} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} /> Upload barcode
              image
            </button>

            {continuous && (
              <span style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                {scannedItems.length} item{scannedItems.length !== 1 ? "s" : ""} scanned
              </span>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
