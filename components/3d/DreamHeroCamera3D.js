"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RotateCcw, Sun, Moon, Move3d } from "lucide-react";
import { createStudioEnvironment } from "./studioEnvironment";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Check whether WebGL is available in this browser context.
 */
function supportsWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

/**
 * Builds a high-craft procedural PBR bullet CCTV camera inspired by
 * real CP Plus / TrueView aluminum housings on an illuminated emerald pedestal.
 */
function buildBulletCameraAssembly() {
  const root = new THREE.Group();
  const cameraRig = new THREE.Group();
  root.add(cameraRig);

  // Materials — realistic brushed silver-white aluminum + matte charcoal optics
  const matShell = new THREE.MeshStandardMaterial({
    color: 0xd9e1e6,
    roughness: 0.28,
    metalness: 0.58,
  });
  const matShellTop = new THREE.MeshStandardMaterial({
    color: 0xe6edf2,
    roughness: 0.24,
    metalness: 0.52,
  });
  const matDarkAlloy = new THREE.MeshStandardMaterial({
    color: 0x101720,
    roughness: 0.36,
    metalness: 0.82,
  });
  const matMatteBaffle = new THREE.MeshStandardMaterial({
    color: 0x070b10,
    roughness: 0.72,
    metalness: 0.25,
  });
  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xc2d0d9,
    roughness: 0.14,
    metalness: 0.96,
  });
  const matEmeraldGlow = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.9,
  });
  const matEmeraldSoft = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const matLensGlass = new THREE.MeshPhysicalMaterial({
    color: 0x071a24,
    roughness: 0.04,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    reflectivity: 1.0,
  });
  const matLensCoating = new THREE.MeshPhysicalMaterial({
    color: 0x0f766e,
    roughness: 0.06,
    metalness: 0.1,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
  });
  const matIrLed = new THREE.MeshBasicMaterial({
    color: 0x1c2833,
  });
  const matStatusLed = new THREE.MeshBasicMaterial({
    color: 0x34d399,
  });
  const matScanCone = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.06,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  // ── Main Bullet Body (extruded chamfered profile for realistic silhouette) ──
  const bodyShape = new THREE.Shape();
  const bw = 0.68;
  const bh = 0.56;
  const r = 0.14;
  bodyShape.moveTo(-bw + r, -bh);
  bodyShape.lineTo(bw - r, -bh);
  bodyShape.quadraticCurveTo(bw, -bh, bw, -bh + r);
  bodyShape.lineTo(bw, bh - r);
  bodyShape.quadraticCurveTo(bw, bh, bw - r, bh);
  bodyShape.lineTo(-bw + r, bh);
  bodyShape.quadraticCurveTo(-bw, bh, -bw, bh - r);
  bodyShape.lineTo(-bw, -bh + r);
  bodyShape.quadraticCurveTo(-bw, -bh, -bw + r, -bh);

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 2.35,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.07,
    bevelSegments: 5,
  });
  bodyGeo.center();
  const bodyMesh = new THREE.Mesh(bodyGeo, matShell);
  bodyMesh.position.set(0, 0.72, -0.05);
  cameraRig.add(bodyMesh);

  // Dark anodized lower accent strip along both sides
  const sideTrimGeo = new THREE.BoxGeometry(1.52, 0.06, 2.05);
  const sideTrim = new THREE.Mesh(sideTrimGeo, matDarkAlloy);
  sideTrim.position.set(0, 0.48, -0.06);
  cameraRig.add(sideTrim);

  // Subtle emerald side status seam (very restrained)
  const seamGeo = new THREE.BoxGeometry(1.535, 0.014, 1.55);
  const seam = new THREE.Mesh(seamGeo, matEmeraldGlow);
  seam.position.set(0, 0.515, -0.06);
  cameraRig.add(seam);

  // ── Sunshield Visor (sloped top overhang) ──
  const visorGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 2.68,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.05,
    bevelSegments: 4,
  });
  visorGeo.center();
  const visor = new THREE.Mesh(visorGeo, matShellTop);
  visor.scale.set(1.06, 0.44, 1.0);
  visor.position.set(0, 1.18, 0.14);
  visor.rotation.x = 0.03;
  cameraRig.add(visor);

  // Underside dark lining inside visor to avoid bright bounce
  const visorInnerGeo = new THREE.BoxGeometry(1.36, 0.03, 0.7);
  const visorInner = new THREE.Mesh(visorInnerGeo, matMatteBaffle);
  visorInner.position.set(0, 1.06, 1.14);
  cameraRig.add(visorInner);

  // ── Front Charcoal Bezel & Recessed Optics ──
  const bezelFrameGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 4,
  });
  bezelFrameGeo.center();
  const bezelFrame = new THREE.Mesh(bezelFrameGeo, matDarkAlloy);
  bezelFrame.scale.set(0.95, 0.94, 1);
  bezelFrame.position.set(0, 0.72, 1.12);
  cameraRig.add(bezelFrame);

  // Matte recessed face plate
  const facePlateGeo = new THREE.BoxGeometry(1.16, 0.92, 0.08);
  const facePlate = new THREE.Mesh(facePlateGeo, matMatteBaffle);
  facePlate.position.set(0, 0.72, 1.2);
  cameraRig.add(facePlate);

  // Precision machined lens barrel
  const barrelOuterGeo = new THREE.CylinderGeometry(0.32, 0.36, 0.24, 40);
  const barrelOuter = new THREE.Mesh(barrelOuterGeo, matDarkAlloy);
  barrelOuter.rotation.x = Math.PI / 2;
  barrelOuter.position.set(0, 0.73, 1.27);
  cameraRig.add(barrelOuter);

  // Chrome beauty ring around lens
  const chromeRingGeo = new THREE.TorusGeometry(0.285, 0.018, 16, 48);
  const chromeRing = new THREE.Mesh(chromeRingGeo, matChrome);
  chromeRing.position.set(0, 0.73, 1.385);
  cameraRig.add(chromeRing);

  // Subtle emerald optical alignment ring
  const optRingGeo = new THREE.TorusGeometry(0.235, 0.008, 12, 48);
  const optRing = new THREE.Mesh(optRingGeo, matEmeraldGlow);
  optRing.position.set(0, 0.73, 1.39);
  cameraRig.add(optRing);

  // Multi-element glass lens
  const lensGeo = new THREE.SphereGeometry(0.24, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.42);
  const lensMesh = new THREE.Mesh(lensGeo, matLensGlass);
  lensMesh.rotation.x = Math.PI / 2;
  lensMesh.position.set(0, 0.73, 1.23);
  cameraRig.add(lensMesh);

  const coatingGeo = new THREE.SphereGeometry(0.14, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.45);
  const coatingMesh = new THREE.Mesh(coatingGeo, matLensCoating);
  coatingMesh.rotation.x = Math.PI / 2;
  coatingMesh.position.set(0, 0.73, 1.31);
  cameraRig.add(coatingMesh);

  // IR LED array (clean concentric dual rows matching real CCTV hardware)
  const irLeds = [];
  const irGeo = new THREE.SphereGeometry(0.032, 12, 12);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const led = new THREE.Mesh(irGeo, matIrLed);
    led.position.set(Math.cos(angle) * 0.42, 0.73 + Math.sin(angle) * 0.34, 1.245);
    cameraRig.add(led);
    irLeds.push(led);
  }

  // Tiny front status indicator LED
  const statusLedGeo = new THREE.SphereGeometry(0.022, 12, 12);
  const statusLed = new THREE.Mesh(statusLedGeo, matStatusLed);
  statusLed.position.set(0.42, 0.38, 1.245);
  cameraRig.add(statusLed);

  // Subtle volumetric optical field cone (very gentle, toggled stronger in IR mode)
  const coneGeo = new THREE.ConeGeometry(1.15, 2.8, 36, 1, true);
  coneGeo.translate(0, -1.4, 0);
  coneGeo.rotateX(-Math.PI / 2);
  const scanCone = new THREE.Mesh(coneGeo, matScanCone);
  scanCone.position.set(0, 0.73, 1.39);
  cameraRig.add(scanCone);

  // ── Rear Weather-Sealed Cap & Cable Gland ──
  const rearCapGeo = new THREE.BoxGeometry(1.22, 0.96, 0.14);
  const rearCap = new THREE.Mesh(rearCapGeo, matDarkAlloy);
  rearCap.position.set(0, 0.72, -1.27);
  cameraRig.add(rearCap);

  const glandGeo = new THREE.CylinderGeometry(0.09, 0.11, 0.28, 20);
  const gland = new THREE.Mesh(glandGeo, matDarkAlloy);
  gland.rotation.x = Math.PI / 2;
  gland.position.set(0, 0.56, -1.42);
  cameraRig.add(gland);

  // ── Articulated Mounting Bracket ──
  const saddleGeo = new THREE.BoxGeometry(0.56, 0.18, 0.62);
  const saddle = new THREE.Mesh(saddleGeo, matDarkAlloy);
  saddle.position.set(0, 0.12, -0.35);
  cameraRig.add(saddle);

  const knuckleGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.44, 24);
  const knuckle = new THREE.Mesh(knuckleGeo, matDarkAlloy);
  knuckle.rotation.z = Math.PI / 2;
  knuckle.position.set(0, -0.05, -0.35);
  cameraRig.add(knuckle);

  const boltGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16);
  const bolt = new THREE.Mesh(boltGeo, matChrome);
  bolt.rotation.z = Math.PI / 2;
  bolt.position.set(0, -0.05, -0.35);
  cameraRig.add(bolt);

  const armGeo = new THREE.CylinderGeometry(0.15, 0.22, 0.95, 24);
  const arm = new THREE.Mesh(armGeo, matDarkAlloy);
  arm.position.set(0, -0.52, -0.35);
  cameraRig.add(arm);

  const flangeGeo = new THREE.CylinderGeometry(0.52, 0.58, 0.14, 32);
  const flange = new THREE.Mesh(flangeGeo, matDarkAlloy);
  flange.position.set(0, -1.0, -0.35);
  cameraRig.add(flange);

  // Angle camera head slightly forward & downward for dramatic heroic stance
  cameraRig.position.set(0, 0.18, 0);
  cameraRig.rotation.set(0.06, -0.48, 0);

  // ── Illuminated Architectural Pedestal Base ──
  const pedestalGroup = new THREE.Group();
  pedestalGroup.position.set(0, -1.05, -0.1);
  root.add(pedestalGroup);

  const baseDisc1Geo = new THREE.CylinderGeometry(1.75, 1.92, 0.14, 64);
  const baseDisc1 = new THREE.Mesh(baseDisc1Geo, matDarkAlloy);
  baseDisc1.position.y = -0.14;
  pedestalGroup.add(baseDisc1);

  const baseDisc2Geo = new THREE.CylinderGeometry(1.22, 1.38, 0.12, 64);
  const baseDisc2 = new THREE.Mesh(baseDisc2Geo, matMatteBaffle);
  baseDisc2.position.y = -0.02;
  pedestalGroup.add(baseDisc2);

  // Crisp glowing emerald halo rings
  const pedRing1Geo = new THREE.TorusGeometry(1.76, 0.016, 12, 96);
  const pedRing1 = new THREE.Mesh(pedRing1Geo, matEmeraldGlow);
  pedRing1.rotation.x = Math.PI / 2;
  pedRing1.position.y = -0.07;
  pedestalGroup.add(pedRing1);

  const pedRing2Geo = new THREE.TorusGeometry(1.23, 0.012, 12, 96);
  const pedRing2 = new THREE.Mesh(pedRing2Geo, matEmeraldSoft);
  pedRing2.rotation.x = Math.PI / 2;
  pedRing2.position.y = 0.045;
  pedestalGroup.add(pedRing2);

  // ── Restrained Orbital Arcs (floating around the hero camera) ──
  const orbitGroup = new THREE.Group();
  root.add(orbitGroup);

  const arc1Geo = new THREE.TorusGeometry(2.35, 0.008, 8, 96, Math.PI * 1.15);
  const arc1 = new THREE.Mesh(arc1Geo, matEmeraldSoft);
  arc1.rotation.set(Math.PI * 0.38, 0.25, 0.3);
  arc1.position.set(0, 0.35, 0);
  orbitGroup.add(arc1);

  const arc2Geo = new THREE.TorusGeometry(2.65, 0.006, 8, 96, Math.PI * 0.85);
  const arc2 = new THREE.Mesh(arc2Geo, matEmeraldSoft);
  arc2.rotation.set(-Math.PI * 0.32, -0.4, 1.1);
  arc2.position.set(0, 0.45, 0);
  orbitGroup.add(arc2);

  // Small orbital node dot on arc1
  const nodeGeo = new THREE.SphereGeometry(0.036, 12, 12);
  const nodeDot = new THREE.Mesh(nodeGeo, matEmeraldGlow);
  nodeDot.position.set(Math.cos(0) * 2.35, 0.35, Math.sin(0) * 2.35);
  arc1.add(nodeDot);

  return {
    root,
    cameraRig,
    orbitGroup,
    pedRing1,
    arc1,
    arc2,
    scanCone,
    matIrLed,
    matScanCone,
    matEmeraldGlow,
    matLensCoating,
    irLeds,
  };
}

export default function DreamHeroCamera3D({ sectionRef }) {
  const containerRef = useRef(null);
  const [webglReady, setWebglReady] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [irMode, setIrMode] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const controlsRef = useRef({
    irMode: false,
    targetYaw: 0,
    targetPitch: 0,
    currentYaw: 0,
    currentPitch: 0,
    scrollProgress: 0,
    resetTrigger: 0,
  });

  useEffect(() => {
    controlsRef.current.irMode = irMode;
  }, [irMode]);

  useEffect(() => {
    setMounted(true);
    if (!supportsWebGL()) {
      setWebglReady(false);
      return undefined;
    }

    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    let width = container.clientWidth || 560;
    let height = container.clientHeight || 520;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);
    } catch {
      setWebglReady(false);
      return undefined;
    }

    const scene = new THREE.Scene();
    const envTarget = createStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(32, width / (height || 1), 0.1, 100);
    camera.position.set(0.45, 0.88, 7.85);
    camera.lookAt(0, 0.12, 0);

    // ── Cinematic Architectural Lighting ──
    const hemi = new THREE.HemisphereLight(0x8ecae6, 0x040911, 0.85);
    scene.add(hemi);

    // Crisp neutral-warm studio key light
    const keyLight = new THREE.DirectionalLight(0xf3f7fa, 2.2);
    keyLight.position.set(4.5, 5.5, 4.8);
    scene.add(keyLight);

    // Signature emerald rim light (back-left)
    const emeraldRim = new THREE.DirectionalLight(0x10b981, 3.1);
    emeraldRim.position.set(-4.5, 2.2, -3.2);
    scene.add(emeraldRim);

    // Cool cyan edge highlight (right-front)
    const cyanFill = new THREE.PointLight(0x38bdf8, 2.2, 16);
    cyanFill.position.set(3.8, 0.5, 3.2);
    scene.add(cyanFill);

    // Pedestal upward emerald bounce
    const pedestalGlow = new THREE.PointLight(0x10b981, 3.4, 7.5);
    pedestalGlow.position.set(0, -1.1, 0.4);
    scene.add(pedestalGlow);

    const assembly = buildBulletCameraAssembly();
    assembly.root.scale.setScalar(0.94);
    assembly.root.position.y = -0.12;
    scene.add(assembly.root);
    // Guarantee an immediate first rendered frame before rAF settles
    renderer.render(scene, camera);

    // ── GSAP ScrollTrigger camera choreography ──
    let scrollTriggerInstance = null;
    if (!prefersReduced && sectionRef?.current) {
      scrollTriggerInstance = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: 0.7,
        onUpdate: (self) => {
          controlsRef.current.scrollProgress = self.progress;
        },
      });
    }

    // ── Pointer drag & hover parallax ──
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e) => {
      dragging = true;
      setIsDragging(true);
      lastX = e.clientX;
      lastY = e.clientY;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        controlsRef.current.targetYaw += dx * 0.0085;
        controlsRef.current.targetPitch = Math.max(
          -0.38,
          Math.min(0.42, controlsRef.current.targetPitch + dy * 0.006)
        );
      }
    };

    const onPointerUp = (e) => {
      dragging = false;
      setIsDragging(false);
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = "grab";
    domEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // ── Resize observer ──
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || 560;
      height = container.clientHeight || 520;
      camera.aspect = width / (height || 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleResize) : null;
    ro?.observe(container);

    // ── IntersectionObserver to pause GPU work when off-screen ──
    let inView = true;
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              inView = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 }
          )
        : null;
    io?.observe(container);

    // ── Animation Loop ──
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!inView) return;

      const t = clock.getElapsedTime();
      const ctrl = controlsRef.current;

      // Smooth damping for user drag
      ctrl.currentYaw += (ctrl.targetYaw - ctrl.currentYaw) * 0.08;
      ctrl.currentPitch += (ctrl.targetPitch - ctrl.currentPitch) * 0.08;

      const breath = prefersReduced ? 0 : Math.sin(t * 0.9) * 0.06;
      const idleOrbit = prefersReduced ? 0 : Math.sin(t * 0.35) * 0.14;
      const scrollYaw = ctrl.scrollProgress * 0.72;
      const scrollY = ctrl.scrollProgress * 0.25;

      assembly.root.position.y = breath + scrollY;
      assembly.cameraRig.rotation.y = -0.48 + ctrl.currentYaw + idleOrbit + scrollYaw;
      assembly.cameraRig.rotation.x = 0.06 + ctrl.currentPitch - ctrl.scrollProgress * 0.12;

      // Subtle orbital arc rotation
      if (!prefersReduced) {
        assembly.arc1.rotation.z = 0.3 + t * 0.18;
        assembly.arc2.rotation.z = 1.1 - t * 0.14;
      }

      // IR Night Vision + Dark/Light theme adaptive lighting transition
      const ir = ctrl.irMode;
      const isLight = typeof document !== "undefined" && document.documentElement.dataset.theme === "light";
      const targetKey = ir ? 0.65 : isLight ? 2.85 : 2.2;
      const targetRimColor = new THREE.Color(isLight ? 0x059669 : 0x10b981);
      const targetFillColor = new THREE.Color(isLight ? 0x0284c7 : 0x38bdf8);

      assembly.matIrLed.color.lerp(new THREE.Color(ir ? 0xef4444 : 0x1c2833), 0.1);
      assembly.matScanCone.opacity += ((ir ? 0.16 : isLight ? 0.08 : 0.05) - assembly.matScanCone.opacity) * 0.08;
      keyLight.intensity += (targetKey - keyLight.intensity) * 0.08;
      emeraldRim.color.lerp(targetRimColor, 0.08);
      emeraldRim.intensity += ((ir ? 4.2 : isLight ? 2.4 : 3.1) - emeraldRim.intensity) * 0.08;
      cyanFill.color.lerp(targetFillColor, 0.08);
      pedestalGlow.color.lerp(targetRimColor, 0.08);
      pedestalGlow.intensity += ((ir ? 4.5 : isLight ? 2.6 : 3.4) - pedestalGlow.intensity) * 0.08;
      assembly.matLensCoating.color.lerp(new THREE.Color(ir ? 0x10b981 : isLight ? 0x0284c7 : 0x0f766e), 0.08);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      scrollTriggerInstance?.kill();
      ro?.disconnect();
      io?.disconnect();
      domEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      envTarget.dispose();
      renderer.dispose();
    };
  }, [sectionRef]);

  const handleReset = () => {
    controlsRef.current.targetYaw = 0;
    controlsRef.current.targetPitch = 0;
    setIrMode(false);
  };

  if (mounted && !webglReady) {
    return (
      <div className="ds3d-fallback" role="img" aria-label="DREAM Solution Bullet CCTV Camera">
        <img
          src="/assets/cameras/trueview-2mp-hd-bullet.jpg"
          alt="DREAM Solution Bullet CCTV Camera hardware"
          className="ds3d-fallback-img"
        />
        <div className="ds3d-fallback-note">Static preview (WebGL unavailable on this device)</div>
      </div>
    );
  }

  return (
    <div className={`ds3d-stage${isDragging ? " is-dragging" : ""}`}>
      {/* Architectural crosshair reticle hairlines inspired by minimalist 3D product stage */}
      <div className="ds3d-reticle" aria-hidden="true">
        <span className="ds3d-reticle-h" />
        <span className="ds3d-reticle-v" />
        <span className="ds3d-reticle-ring" />
      </div>

      {/* Three.js Canvas Mount */}
      <div
        ref={containerRef}
        className="ds3d-canvas-host"
        aria-label="Interactive 3D bullet CCTV camera model — drag to rotate"
      />

      {/* Restrained Demo Telemetry & Optics Control Overlay */}
      <div className="ds3d-hud-bar" role="group" aria-label="3D camera controls">
        <span className="ds3d-demo-badge">
          <span className="ds3d-demo-dot" aria-hidden="true" />
          3D Interactive Demo
        </span>

        <div className="ds3d-hud-actions">
          <button
            type="button"
            className={`ds3d-ctrl-btn${!irMode ? " is-active" : ""}`}
            onClick={() => setIrMode(false)}
            aria-pressed={!irMode}
          >
            <Sun size={13} aria-hidden="true" />
            <span>Daylight</span>
          </button>
          <button
            type="button"
            className={`ds3d-ctrl-btn${irMode ? " is-active is-ir" : ""}`}
            onClick={() => setIrMode(true)}
            aria-pressed={irMode}
          >
            <Moon size={13} aria-hidden="true" />
            <span>IR Night</span>
          </button>
          <button
            type="button"
            className="ds3d-ctrl-btn ds3d-ctrl-icon"
            onClick={handleReset}
            aria-label="Reset 3D camera angle"
            title="Reset view"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="ds3d-drag-hint" aria-hidden="true">
        <Move3d size={13} />
        <span>Drag to rotate • Scroll to inspect</span>
      </div>
    </div>
  );
}
