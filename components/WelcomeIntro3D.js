"use client";
import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";

/**
 * 06_PRODUCTION_MASTER_PROMPT.md §4: WELCOME INTRO v2
 * 3-Act Cinematic Camera Assembly & Lens Reveal Sequence:
 *   Act 1 (300–2200ms): 3D dome camera assembles itself (housing, ring, glass, lens, LED fly in and snap). Scan beam sweeps.
 *   Act 2 (2200–3600ms): Camera faces viewer, lens iris opens. Eyebrow "WELCOME TO", Display "Dream Solutions", tagline "We watch. You rest."
 *   Act 3 (3600–4400ms): Camera dollies back, lens reveal circle expands, smooth handoff to page.
 * Hard cap 4.5s. Always skippable via click, tap, Esc, Enter, Space.
 */
export default function WelcomeIntro3D() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [act, setAct] = useState(0); // 0: init, 1: assemble, 2: welcome text, 3: lens reveal
  const [revealPct, setRevealPct] = useState(0); // 0 to 100 for clip-path
  const mountRef = useRef(null);
  const dismissedRef = useRef(false);

  // Portal routes & API routes NEVER show intro per 06 §4
  const isPortal =
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/p-") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/login");

  useEffect(() => {
    if (isPortal) return;

    // Check reduced motion
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    // Check if seen in this session (or cookie)
    try {
      const match = document.cookie.match(/(?:^|; )ds_intro=([^;]*)/);
      const sessionSeen = window.sessionStorage.getItem("ds_intro_seen");
      if (match || sessionSeen) {
        return;
      }
    } catch {
      // In private browsing without cookie access, proceed
    }

    setVisible(true);
  }, [isPortal]);

  const handleDismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    try {
      document.cookie = "ds_intro=1; path=/; samesite=lax";
      window.sessionStorage.setItem("ds_intro_seen", "1");
    } catch {}

    // Quick 200ms fade/reveal jump
    setAct(3);
    setRevealPct(100);
    setTimeout(() => {
      setVisible(false);
    }, 220);
  };

  // Keyboard controls: Esc, Enter, Space
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  // Master timeline orchestration with hard cap at 4500ms
  useEffect(() => {
    if (!visible) return;

    const isDeepLink = pathname && pathname !== "/";
    const startTime = Date.now();

    // Deep link short version (1800ms total)
    if (isDeepLink) {
      setAct(2);
      const t1 = setTimeout(() => {
        setAct(3);
        setRevealPct(100);
      }, 1000);
      const t2 = setTimeout(() => {
        handleDismiss();
      }, 1800);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    // Standard 4400ms Full Cinematic Timeline
    // 0–300ms: Open (REC dot on)
    const timerAct1 = setTimeout(() => {
      setAct(1);
    }, 300);

    // 2200ms: Act 2 (Welcome text)
    const timerAct2 = setTimeout(() => {
      setAct(2);
    }, 2200);

    // 3600ms: Act 3 (Expanding lens reveal)
    const timerAct3 = setTimeout(() => {
      setAct(3);
      // Animate reveal circle from 0 to 150% over 800ms
      const revealStart = Date.now();
      const revealDuration = 750;
      const interval = setInterval(() => {
        const elapsed = Date.now() - revealStart;
        const progress = Math.min(elapsed / revealDuration, 1);
        // easeInOutCubic
        const ease =
          progress < 0.5
            ? 4 * progress * progress * progress
            : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        setRevealPct(Math.round(ease * 150));
        if (progress >= 1) {
          clearInterval(interval);
          handleDismiss();
        }
      }, 16);
    }, 3600);

    // Hard cap failsafe at 4500ms
    const timerCap = setTimeout(() => {
      handleDismiss();
    }, 4500);

    return () => {
      clearTimeout(timerAct1);
      clearTimeout(timerAct2);
      clearTimeout(timerAct3);
      clearTimeout(timerCap);
    };
  }, [visible, pathname]);

  // Three.js 3D Camera Assembly Scene
  useEffect(() => {
    if (!visible || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.85;
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 8.5);

    // Materials per 06 §3.3-D
    const isDark =
      document.documentElement.dataset.theme === "dark" ||
      (!document.documentElement.dataset.theme &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x2a3345 : 0xcbd3df,
      roughness: 0.48,
      metalness: isDark ? 0.35 : 0.15,
    });
    const alloyMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x18202c : 0x4a5568,
      roughness: 0.6,
      metalness: 0.3,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x0a0f1a : 0x2a3547,
      roughness: 0.12,
      metalness: 0.8,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: isDark ? 0x0d1522 : 0x334155,
      roughness: 0.05,
      metalness: 0.1,
      transparent: true,
      opacity: 0.72,
      reflectivity: 0.9,
      clearcoat: 1.0,
    });
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xdbeafe, isDark ? 0.7 : 1.2);
    scene.add(ambientLight);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(5, 7, 7);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x06b6d4, 1.2);
    rimLight.position.set(-6, 3, -3);
    scene.add(rimLight);

    // Camera Rig Components (for assembly)
    const cameraRig = new THREE.Group();
    scene.add(cameraRig);

    // 1. Base Ring
    const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.28, 0.32, 32), alloyMat);
    cameraRig.add(baseMesh);

    // 2. Housing Dome
    const housingMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
      bodyMat
    );
    housingMesh.position.y = 0.15;
    cameraRig.add(housingMesh);

    // 3. Inner Lens Collar
    const collarMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.35, 24), alloyMat);
    collarMesh.position.set(0, 0.52, 0.6);
    collarMesh.rotation.x = Math.PI * 0.35;
    cameraRig.add(collarMesh);

    // 4. Optical Lens Core
    const lensMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.18, 24), lensMat);
    lensMesh.position.set(0, 0.6, 0.72);
    lensMesh.rotation.x = Math.PI * 0.35;
    cameraRig.add(lensMesh);

    // 5. Outer Glass Dome Bubble
    const bubbleMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
      glassMat
    );
    bubbleMesh.position.y = 0.15;
    cameraRig.add(bubbleMesh);

    // 6. REC LED
    const ledMesh = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), ledMat);
    ledMesh.position.set(0.48, 0.42, 0.85);
    cameraRig.add(ledMesh);

    // 7. Sweeping Scan Beam
    const beamMesh = new THREE.Mesh(new THREE.ConeGeometry(2.2, 8, 24, 1, true), beamMat);
    beamMesh.position.set(0, 0.6, 4.8);
    beamMesh.rotation.x = -Math.PI * 0.5;
    beamMesh.visible = false;
    cameraRig.add(beamMesh);

    // Initial scattered positions for Act 1 assembly (flying in from different directions)
    const initialPos = {
      base: { x: 0, y: -4.5, z: 0 },
      housing: { x: 0, y: 5.0, z: 0 },
      collar: { x: -3.5, y: 1.0, z: -2 },
      lens: { x: 3.5, y: 1.0, z: 2 },
      bubble: { x: 0, y: 0.15, z: 5 },
      led: { scale: 0 },
    };

    baseMesh.position.set(initialPos.base.x, initialPos.base.y, initialPos.base.z);
    housingMesh.position.set(initialPos.housing.x, initialPos.housing.y, initialPos.housing.z);
    collarMesh.position.set(initialPos.collar.x, initialPos.collar.y, initialPos.collar.z);
    lensMesh.position.set(initialPos.lens.x, initialPos.lens.y, initialPos.lens.z);
    bubbleMesh.position.set(initialPos.bubble.x, initialPos.bubble.y, initialPos.bubble.z);
    ledMesh.scale.setScalar(0);

    // Mouse tilt tracking
    let targetTiltX = 0;
    let targetTiltY = 0;
    let tiltX = 0;
    let tiltY = 0;
    const onMouseMove = (e) => {
      targetTiltX = ((e.clientX / window.innerWidth) * 2 - 1) * 0.2;
      targetTiltY = (-(e.clientY / window.innerHeight) * 2 + 1) * 0.15;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let reqId;
    const startTime = performance.now();

    // easeOutBack with soft 4% overshoot per 06 §4.3
    const easeOutBack = (t) => {
      const c1 = 1.05; // 4% overshoot
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    const animate = () => {
      const elapsed = performance.now() - startTime;

      // Mouse tilt lerp
      tiltX += (targetTiltX - tiltX) * 0.06;
      tiltY += (targetTiltY - tiltY) * 0.06;
      cameraRig.rotation.y = tiltX;
      cameraRig.rotation.x = tiltY;

      // Act 1: 300ms to 2200ms -> Assembly
      if (elapsed >= 300 && elapsed < 2200) {
        const tAssemble = Math.min((elapsed - 300) / 1600, 1);
        const ease = easeOutBack(tAssemble);

        // Staggered assembly
        baseMesh.position.y = initialPos.base.y + (0 - initialPos.base.y) * ease;
        housingMesh.position.y = initialPos.housing.y + (0.15 - initialPos.housing.y) * ease;

        if (tAssemble > 0.15) {
          const tCollar = Math.min((tAssemble - 0.15) / 0.8, 1);
          const easeC = easeOutBack(tCollar);
          collarMesh.position.x = initialPos.collar.x + (0 - initialPos.collar.x) * easeC;
          collarMesh.position.y = initialPos.collar.y + (0.52 - initialPos.collar.y) * easeC;
          collarMesh.position.z = initialPos.collar.z + (0.6 - initialPos.collar.z) * easeC;
        }

        if (tAssemble > 0.25) {
          const tLens = Math.min((tAssemble - 0.25) / 0.75, 1);
          const easeL = easeOutBack(tLens);
          lensMesh.position.x = initialPos.lens.x + (0 - initialPos.lens.x) * easeL;
          lensMesh.position.y = initialPos.lens.y + (0.6 - initialPos.lens.y) * easeL;
          lensMesh.position.z = initialPos.lens.z + (0.72 - initialPos.lens.z) * easeL;
        }

        if (tAssemble > 0.4) {
          const tBubble = Math.min((tAssemble - 0.4) / 0.6, 1);
          const easeB = easeOutBack(tBubble);
          bubbleMesh.position.z = initialPos.bubble.z + (0 - initialPos.bubble.z) * easeB;
        }

        if (tAssemble > 0.65) {
          const tLed = Math.min((tAssemble - 0.65) / 0.35, 1);
          ledMesh.scale.setScalar(tLed);
        }

        // Sweep scan beam once near lock (1600ms - 2200ms)
        if (elapsed > 1600) {
          beamMesh.visible = true;
          const sweepT = (elapsed - 1600) / 600;
          beamMesh.rotation.z = Math.sin(sweepT * Math.PI) * 0.45;
        }
      }

      // Act 2: 2200ms to 3600ms -> Camera turns toward viewer, iris opens
      if (elapsed >= 2200 && elapsed < 3600) {
        baseMesh.position.set(0, 0, 0);
        housingMesh.position.set(0, 0.15, 0);
        collarMesh.position.set(0, 0.52, 0.6);
        lensMesh.position.set(0, 0.6, 0.72);
        bubbleMesh.position.set(0, 0.15, 0);
        ledMesh.scale.setScalar(1);

        // Gentle breathe
        const breathe = Math.sin((elapsed - 2200) * 0.003) * 0.03;
        lensMesh.scale.set(1 + breathe, 1 + breathe, 1);
      }

      // Act 3: 3600ms to 4400ms -> Dolly back and join Home scene
      if (elapsed >= 3600) {
        const tDolly = Math.min((elapsed - 3600) / 800, 1);
        camera.position.z = 8.5 + tDolly * 4.5;
        cameraRig.position.x = tDolly * 2.8; // move to right-hand home position
        cameraRig.position.y = -tDolly * 0.5;
      }

      renderer.render(scene, camera);
      reqId = requestAnimationFrame(animate);
    };

    reqId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener("mousemove", onMouseMove);
      try {
        scene.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
        renderer.dispose();
        if (renderer.domElement && container.contains(renderer.domElement)) {
          container.removeChild(renderer.domElement);
        }
      } catch {}
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-label="Welcome to Dream Solutions Intro"
      role="dialog"
      aria-modal="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-bg)",
        pointerEvents: act === 3 ? "none" : "auto",
        clipPath:
          act === 3 ? `circle(${revealPct}% at 50% 45%)` : "circle(150% at 50% 45%)",
        transition: act === 3 ? "opacity 0.25s ease-out" : "none",
        opacity: revealPct >= 120 ? 0 : 1,
      }}
    >
      {/* 3D WebGL Canvas Layer */}
      <div
        ref={mountRef}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      />

      {/* Top Bar: REC status & Always-Visible Skip Button (06 §4.2) */}
      <div
        style={{
          position: "absolute",
          top: "max(16px, env(safe-area-inset-top))",
          left: "var(--site-pad-x, 24px)",
          right: "var(--site-pad-x, 24px)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          zIndex: 10,
        }}
      >
        {/* REC Status Indicator */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 12px",
            borderRadius: "var(--radius-full, 9999px)",
            background: "rgba(0, 0, 0, 0.4)",
            backdropFilter: "blur(8px)",
            border: "1px solid rgba(255, 255, 255, 0.15)",
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#ffffff",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "#ef4444",
              boxShadow: "0 0 8px #ef4444",
              display: "inline-block",
            }}
          />
          REC • LIVE
        </div>

        {/* Skip Button: Min 44px hit target, keyboard accessible */}
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Skip introduction"
          style={{
            minWidth: 44,
            minHeight: 44,
            padding: "8px 16px",
            borderRadius: "var(--radius-md, 8px)",
            background: "rgba(0, 0, 0, 0.45)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255, 255, 255, 0.25)",
            color: "#ffffff",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            transition: "all 0.15s ease",
          }}
        >
          Skip intro <span style={{ opacity: 0.6, fontSize: 11 }}>[Esc]</span>
        </button>
      </div>

      {/* Act 2 Welcome Plate (06 §4.1: 2200ms–3600ms) */}
      <div
        className="glass--strong"
        style={{
          position: "relative",
          zIndex: 5,
          marginTop: "28vh",
          padding: "clamp(20px, 4vw, 36px) clamp(24px, 5vw, 48px)",
          maxWidth: "min(90vw, 620px)",
          textAlign: "center",
          opacity: act >= 2 ? 1 : 0,
          transform: act >= 2 ? "translateY(0)" : "translateY(16px)",
          transition: "opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1), transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
          boxShadow: "0 20px 40px rgba(0, 0, 0, 0.35)",
        }}
      >
        {/* Eyebrow */}
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.15em",
            color: "var(--color-primary)",
            marginBottom: 8,
          }}
        >
          WELCOME TO
        </div>

        {/* Display Title */}
        <h1
          style={{
            margin: "0 0 10px",
            fontSize: "clamp(30px, 6vw, 52px)",
            fontWeight: 800,
            letterSpacing: "-0.02em",
            lineHeight: 1.1,
            color: "var(--color-text)",
          }}
        >
          Dream Solutions
        </h1>

        {/* Scan line sweep under brand title */}
        <div
          style={{
            width: "80px",
            height: "2px",
            background: "linear-gradient(90deg, transparent, var(--color-primary), var(--color-accent), transparent)",
            margin: "0 auto 14px",
          }}
        />

        {/* Tagline */}
        <p
          style={{
            margin: 0,
            fontSize: "clamp(15px, 2.5vw, 18px)",
            fontWeight: 500,
            color: "var(--color-text-muted)",
            letterSpacing: "0.02em",
          }}
        >
          We watch. You rest.
        </p>

        {/* Thin lens-ring progress cue */}
        <div
          style={{
            marginTop: 20,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 11,
            fontFamily: "var(--font-mono)",
            color: "var(--color-text-muted)",
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              border: "2px solid var(--color-primary)",
              borderTopColor: "transparent",
              display: "inline-block",
              animation: "spin 1s linear infinite",
            }}
          />
          SYSTEM READY
        </div>
      </div>
    </div>
  );
}
