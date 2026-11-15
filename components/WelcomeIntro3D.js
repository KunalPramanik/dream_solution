"use client";
import React, { useState, useEffect, useRef } from "react";
import * as THREE from "three";

export default function WelcomeIntro3D() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(0);
  const mountRef = useRef(null);
  const reqIdRef = useRef(null);

  useEffect(() => {
    // Only show on first visit of the browsing session
    try {
      const seen = window.sessionStorage.getItem("ds_welcome_seen");
      if (!seen) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    setFading(true);
    try {
      window.sessionStorage.setItem("ds_welcome_seen", "1");
    } catch {}
    setTimeout(() => {
      setVisible(false);
    }, 700);
  };

  // Keyboard shortcut listener to skip intro
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible]);

  // Progress Bar & Auto-transition after 2.8s
  useEffect(() => {
    if (!visible || fading) return;

    const start = Date.now();
    const duration = 2400; // ms

    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(Math.round((elapsed / duration) * 100), 100);
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          handleDismiss();
        }, 400);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [visible, fading]);

  // 3D Three.js Scene Initialization
  useEffect(() => {
    if (!visible || !mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // 1. Central Metallic Surveillance Core
    const coreGeo = new THREE.IcosahedronGeometry(1.4, 2);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x07111e });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    mainGroup.add(coreMesh);

    // Cyan Wireframe Hologram
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
    });
    const wireMesh = new THREE.Mesh(coreGeo, wireMat);
    mainGroup.add(wireMesh);

    // 2. Concentric Orbit HUD Rings (Targeting Reticles)
    const ring1Geo = new THREE.TorusGeometry(2.1, 0.02, 16, 100);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.85 });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    mainGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.6, 0.015, 16, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x25d366, transparent: true, opacity: 0.7 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    mainGroup.add(ring2);

    const ring3Geo = new THREE.TorusGeometry(3.1, 0.012, 16, 100);
    const ring3Mat = new THREE.MeshBasicMaterial({ color: 0xff9f1c, transparent: true, opacity: 0.6 });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    mainGroup.add(ring3);

    // 3. Particle Starfield / Optical Sensor Nodes
    const particleCount = 180;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const radius = 3.2 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      positions[i] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i + 2] = radius * Math.cos(phi);
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x00e5ff,
      size: 0.06,
      transparent: true,
      opacity: 0.9,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    mainGroup.add(particleSystem);

    // Resize Handler
    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // Animation Loop
    let clock = new THREE.Clock();
    const animate = () => {
      const delta = clock.getDelta();
      const t = clock.getElapsedTime();

      mainGroup.rotation.y += delta * 0.45;
      mainGroup.rotation.x = Math.sin(t * 0.4) * 0.15;

      ring1.rotation.x += delta * 0.6;
      ring1.rotation.y += delta * 0.3;

      ring2.rotation.y -= delta * 0.5;
      ring2.rotation.z += delta * 0.4;

      ring3.rotation.z += delta * 0.35;
      ring3.rotation.x -= delta * 0.45;

      particleSystem.rotation.y -= delta * 0.15;

      renderer.render(scene, camera);
      reqIdRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      if (reqIdRef.current) cancelAnimationFrame(reqIdRef.current);
      window.removeEventListener("resize", handleResize);
      try {
        if (renderer && renderer.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
        renderer?.dispose();
        coreGeo.dispose();
        coreMat.dispose();
        wireMat.dispose();
        ring1Geo.dispose();
        ring1Mat.dispose();
        ring2Geo.dispose();
        ring2Mat.dispose();
        ring3Geo.dispose();
        ring3Mat.dispose();
        particleGeo.dispose();
        particleMat.dispose();
      } catch {}
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Dream Solutions Intro"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        background: "radial-gradient(circle at 50% 45%, #071320 0%, #03070d 75%, #010306 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        opacity: fading ? 0 : 1,
        transform: fading ? "scale(1.05)" : "scale(1)",
        transition: "opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)",
        pointerEvents: fading ? "none" : "auto",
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

      {/* Cybernetic Grid & Hologram Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 50%, transparent 40%, rgba(0, 0, 0, 0.75) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Center Welcome HUD */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          padding: "24px",
          maxWidth: 620,
          width: "90%",
        }}
      >
        {/* Status Badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 14px",
            borderRadius: 20,
            background: "rgba(0, 229, 255, 0.12)",
            border: "1px solid rgba(0, 229, 255, 0.4)",
            marginBottom: 16,
            backdropFilter: "blur(6px)",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#25d366",
              boxShadow: "0 0 10px #25d366",
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontSize: 11,
              fontFamily: "ui-monospace, monospace",
              fontWeight: 800,
              color: "#00e5ff",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            [SYSTEM ONLINE • WEST BENGAL &amp; PAN-INDIA]
          </span>
        </div>

        {/* Hero Title */}
        <h1
          style={{
            margin: "0 0 8px",
            fontSize: "clamp(28px, 6vw, 48px)",
            fontWeight: 900,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#ffffff",
            textShadow: "0 0 35px rgba(0, 229, 255, 0.5), 0 2px 10px rgba(0,0,0,0.8)",
            lineHeight: 1.1,
          }}
        >
          Welcome to <br />
          <span
            style={{
              background: "linear-gradient(135deg, #00e5ff 0%, #2ee6d6 50%, #ffffff 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Dream Solutions
          </span>
        </h1>

        <p
          style={{
            margin: "0 0 24px",
            fontSize: "clamp(13px, 2.5vw, 15px)",
            color: "#a3aec2",
            lineHeight: 1.6,
            maxWidth: 520,
          }}
        >
          Government Certified CCTV Surveillance, Election Webcasting &amp; Enterprise IT Infrastructure Across West Bengal.
        </p>

        {/* Progress Bar & Counter */}
        <div style={{ width: "100%", maxWidth: 320, marginBottom: 24 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11,
              fontFamily: "ui-monospace, monospace",
              color: "#00e5ff",
              marginBottom: 6,
              fontWeight: 700,
            }}
          >
            <span>INITIALIZING...</span>
            <span>{progress}%</span>
          </div>
          <div
            style={{
              width: "100%",
              height: 4,
              background: "rgba(255, 255, 255, 0.12)",
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: "linear-gradient(90deg, #00e5ff, #25d366)",
                boxShadow: "0 0 10px #00e5ff",
                transition: "width 0.05s linear",
              }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <button
            type="button"
            onClick={handleDismiss}
            style={{
              background: "linear-gradient(135deg, #00e5ff 0%, #0b5fd1 100%)",
              color: "#02070e",
              border: "none",
              padding: "11px 26px",
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: "pointer",
              boxShadow: "0 4px 20px rgba(0, 229, 255, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.5)",
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              transition: "transform 0.15s ease",
            }}
          >
            Enter Website →
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            style={{
              background: "transparent",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              color: "#a3aec2",
              padding: "10px 18px",
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Skip Intro [Esc]
          </button>
        </div>
      </div>
    </div>
  );
}
