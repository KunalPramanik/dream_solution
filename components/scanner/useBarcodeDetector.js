"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import jsQR from "jsqr";

/**
 * useBarcodeDetector Hook
 * Continuous barcode and QR code detection hook supporting:
 * 1. Native window.BarcodeDetector API (QR, Code128, EAN13)
 * 2. Fallback canvas-based jsQR decoder for browsers without native BarcodeDetector
 * 3. Static image file scanning fallback
 */
export function useBarcodeDetector({
  videoRef,
  isStreaming,
  onScan,
  formats = ["qr_code", "code_128", "ean_13"],
  throttleMs = 120, // Scan every ~120ms (8 fps) to maintain smooth 60fps UI
  duplicateCooldownMs = 1200,
} = {}) {
  const [nativeSupported, setNativeSupported] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState(null);
  const detectorRef = useRef(null);
  const lastScanTimeRef = useRef(0);
  const animFrameRef = useRef(null);
  const canvasRef = useRef(null);

  // Initialize native BarcodeDetector if available
  useEffect(() => {
    if (typeof window !== "undefined" && "BarcodeDetector" in window) {
      try {
        detectorRef.current = new window.BarcodeDetector({ formats });
        setNativeSupported(true);
      } catch {
        detectorRef.current = null;
        setNativeSupported(false);
      }
    } else {
      setNativeSupported(false);
    }
  }, [formats]);

  // Decode a single frame
  const decodeFrame = useCallback(async () => {
    const video = videoRef?.current;
    if (!video || video.readyState < 2 || video.paused || video.ended) {
      return;
    }

    const now = Date.now();
    if (now - lastScanTimeRef.current < throttleMs) {
      return;
    }
    lastScanTimeRef.current = now;

    // 1. Try native BarcodeDetector
    if (detectorRef.current) {
      try {
        const barcodes = await detectorRef.current.detect(video);
        if (barcodes && barcodes.length > 0) {
          const first = barcodes[0];
          const rawValue = first.rawValue;
          if (rawValue && rawValue !== lastScannedCode) {
            setLastScannedCode(rawValue);
            if (onScan) onScan(rawValue, first.format || "barcode");
            setTimeout(() => setLastScannedCode(null), duplicateCooldownMs);
          }
          return;
        }
      } catch {}
    }

    // 2. Fallback to jsQR via offscreen canvas
    try {
      if (!canvasRef.current) {
        canvasRef.current = document.createElement("canvas");
      }
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;

      const width = video.videoWidth || 640;
      const height = video.videoHeight || 480;

      // Downsample slightly for ultra-fast processing
      const scanWidth = Math.min(width, 480);
      const scanHeight = Math.round((height / width) * scanWidth);

      if (canvas.width !== scanWidth || canvas.height !== scanHeight) {
        canvas.width = scanWidth;
        canvas.height = scanHeight;
      }

      ctx.drawImage(video, 0, 0, scanWidth, scanHeight);
      const imageData = ctx.getImageData(0, 0, scanWidth, scanHeight);
      const code = jsQR(imageData.data, scanWidth, scanHeight, {
        inversionAttempts: "dontInvert",
      });

      if (code && code.data && code.data !== lastScannedCode) {
        setLastScannedCode(code.data);
        if (onScan) onScan(code.data, "qr_code");
        setTimeout(() => setLastScannedCode(null), duplicateCooldownMs);
      }
    } catch {}
  }, [videoRef, throttleMs, duplicateCooldownMs, lastScannedCode, onScan]);

  // Continuous animation loop
  useEffect(() => {
    let active = true;

    const loop = () => {
      if (!active) return;
      if (isStreaming) {
        decodeFrame();
      }
      animFrameRef.current = requestAnimationFrame(loop);
    };

    if (isStreaming) {
      animFrameRef.current = requestAnimationFrame(loop);
    }

    return () => {
      active = false;
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isStreaming, decodeFrame]);

  // Static Image File Scan Helper
  const scanImageFile = useCallback(
    async (file) => {
      return new Promise((resolve, reject) => {
        if (!file) return reject(new Error("No file provided"));
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);

        img.onload = async () => {
          URL.revokeObjectURL(objectUrl);
          // 1. Try native BarcodeDetector on image
          if (detectorRef.current) {
            try {
              const barcodes = await detectorRef.current.detect(img);
              if (barcodes && barcodes.length > 0) {
                const res = { data: barcodes[0].rawValue, format: barcodes[0].format };
                if (onScan) onScan(res.data, res.format);
                return resolve(res);
              }
            } catch {}
          }

          // 2. Fallback to jsQR
          try {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            const imgData = ctx.getImageData(0, 0, img.width, img.height);
            const code = jsQR(imgData.data, img.width, img.height);
            if (code && code.data) {
              const res = { data: code.data, format: "qr_code" };
              if (onScan) onScan(res.data, res.format);
              return resolve(res);
            }
            resolve(null);
          } catch (e) {
            reject(e);
          }
        };

        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Failed to load image file"));
        };

        img.src = objectUrl;
      });
    },
    [onScan]
  );

  return {
    nativeSupported,
    lastScannedCode,
    scanImageFile,
  };
}
