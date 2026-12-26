"use client";
import { useState, useEffect, useRef, useCallback } from "react";

/**
 * useCamera Hook
 * Robust video camera stream manager with facingMode flip, torch control,
 * and graceful fallback handling for headless or permission-denied environments.
 */
export function useCamera({ initialFacingMode = "environment" } = {}) {
  const [stream, setStream] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [facingMode, setFacingMode] = useState(initialFacingMode);
  const [hasTorch, setHasTorch] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const videoRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {}
      });
      setStream(null);
      setIsStreaming(false);
      setTorchOn(false);
      setHasTorch(false);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, [stream]);

  const startCamera = useCallback(
    async (mode = facingMode) => {
      setCameraError(null);

      if (typeof navigator === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError("Camera access is not supported by your browser or environment.");
        return null;
      }

      try {
        // Stop any existing stream before re-requesting
        if (stream) {
          stream.getTracks().forEach((t) => t.stop());
        }

        const constraints = {
          audio: false,
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        };

        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        setStream(mediaStream);
        setIsStreaming(true);

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          await videoRef.current.play().catch(() => {});
        }

        // Check for torch capability on the active video track
        const videoTrack = mediaStream.getVideoTracks()[0];
        if (videoTrack && typeof videoTrack.getCapabilities === "function") {
          const capabilities = videoTrack.getCapabilities();
          setHasTorch(Boolean(capabilities && capabilities.torch));
        } else {
          setHasTorch(false);
        }

        return mediaStream;
      } catch (err) {
        let friendlyMessage = "Unable to access camera.";
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          friendlyMessage = "Camera permission was denied. Please allow camera access in your browser settings.";
        } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
          friendlyMessage = "No camera hardware detected on this device.";
        } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
          friendlyMessage = "Camera is currently in use by another application.";
        }
        setCameraError(friendlyMessage);
        setIsStreaming(false);
        return null;
      }
    },
    [facingMode, stream]
  );

  const toggleFacingMode = useCallback(async () => {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
    await startCamera(nextMode);
  }, [facingMode, startCamera]);

  const toggleTorch = useCallback(async () => {
    if (!stream || !hasTorch) return;
    const track = stream.getVideoTracks()[0];
    if (!track) return;

    try {
      const nextState = !torchOn;
      await track.applyConstraints({
        advanced: [{ torch: nextState }],
      });
      setTorchOn(nextState);
    } catch {
      // Ignore if hardware rejects torch state
    }
  }, [stream, hasTorch, torchOn]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [stream]);

  return {
    videoRef,
    stream,
    isStreaming,
    facingMode,
    hasTorch,
    torchOn,
    cameraError,
    startCamera,
    stopCamera,
    toggleFacingMode,
    toggleTorch,
  };
}
