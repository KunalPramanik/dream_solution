"use client";
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createStudioEnvironment } from "./studioEnvironment";

/**
 * Procedural 3D CCTV Hardware Studio (Three.js PBR)
 * Renders realistic interactive 3D models for:
 * - "ptz": 4K Motorized PTZ Dome Camera
 * - "bullet": Dual-Light IP67 Bullet Camera
 * - "turret": 360° Architectural Turret Camera
 * Supports pointer drag orbit, Day/Night IR lighting, Exploded optical layers,
 * Light/Dark Optical Atelier themes, reduced-motion, and WebGL fallback.
 */
export default function CameraModel3D({
  model = "ptz",
  nightMode = false,
  exploded = false,
  showCone = true,
  interactive = true,
  height = 320,
  resetViewToken = 0,
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({ model, nightMode, exploded, showCone, resetViewToken });

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    stateRef.current = { model, nightMode, exploded, showCone, resetViewToken };
  }, [model, nightMode, exploded, showCone, resetViewToken]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = container.clientWidth || 420;
    let heightPx = container.clientHeight || height;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, heightPx);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      container.appendChild(renderer.domElement);
    } catch {
      setWebglFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const envTarget = createStudioEnvironment(renderer);
    scene.environment = envTarget.texture;
    const camera = new THREE.PerspectiveCamera(38, width / (heightPx || 1), 0.1, 100);
    camera.position.set(0, 0.35, 5.2);

    const getIsDark = () => {
      if (typeof document === "undefined") return true;
      const t = document.documentElement.dataset.theme;
      if (t === "dark") return true;
      if (t === "light") return false;
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    // PBR Materials tuned to Optical Atelier palette
    const matShell = new THREE.MeshStandardMaterial({
      color: getIsDark() ? 0x1e292e : 0xe6e3da,
      roughness: 0.32,
      metalness: 0.65,
    });
    const matDarkAlloy = new THREE.MeshStandardMaterial({
      color: 0x11181c,
      roughness: 0.38,
      metalness: 0.78,
    });
    const matBrass = new THREE.MeshStandardMaterial({
      color: 0xc4a470,
      roughness: 0.28,
      metalness: 0.88,
    });
    const matOptic = new THREE.MeshPhysicalMaterial({
      color: 0x060b10,
      roughness: 0.06,
      metalness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
    });
    const matDomeGlass = new THREE.MeshPhysicalMaterial({
      color: 0x142228,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.36,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
    });
    const matIrLed = new THREE.MeshBasicMaterial({
      color: 0x7f1d1d,
    });
    const matStatusLed = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
    });
    const matCone = new THREE.MeshBasicMaterial({
      color: 0xc4a470,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    // Studio Lighting (Dual-Tone Warm Amber Rim + Cool Cyan/Slate Fill per reference imagery)
    const ambient = new THREE.AmbientLight(0xf0eee7, getIsDark() ? 0.78 : 1.25);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    keyLight.position.set(4.5, 5, 4.5);
    scene.add(keyLight);

    const coolRimLight = new THREE.DirectionalLight(0x38bdf8, getIsDark() ? 1.65 : 0.85);
    coolRimLight.position.set(-5, 2.2, -3.5);
    scene.add(coolRimLight);

    const amberRim = new THREE.PointLight(0xf59e0b, 1.8, 12);
    amberRim.position.set(3.0, -1.2, 2.8);
    scene.add(amberRim);

    const matOpticalGlow = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
    });

    const matPedestalGlass = new THREE.MeshPhysicalMaterial({
      color: getIsDark() ? 0x16323d : 0xcbd5e1,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: getIsDark() ? 0.42 : 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });

    const root = new THREE.Group();
    scene.add(root);

    // Explodable layer references
    const layers = {
      mount: new THREE.Group(),
      housing: new THREE.Group(),
      collar: new THREE.Group(),
      optics: new THREE.Group(),
      glass: new THREE.Group(),
    };

    const sharedMaterials = new Set([
      matShell,
      matDarkAlloy,
      matBrass,
      matOptic,
      matDomeGlass,
      matIrLed,
      matStatusLed,
      matCone,
      matOpticalGlow,
      matPedestalGlass,
    ]);

    function disposeGroupResources(g) {
      g.traverse((obj) => {
        if (obj.geometry) {
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!sharedMaterials.has(m)) {
              m.dispose();
            }
          }
        }
      });
    }

    function clearGroup(g) {
      disposeGroupResources(g);
      while (g.children.length > 0) g.remove(g.children[0]);
    }

    function buildModel(type) {
      clearGroup(root);
      Object.values(layers).forEach((l) => {
        clearGroup(l);
        l.position.set(0, 0, 0);
        root.add(l);
      });

      if (type === "ptz") {
        // Mounting base collar
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.28, 0.24, 48), matShell);
        base.position.y = 1.05;
        layers.mount.add(base);

        const baseRim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.03, 16, 48), matBrass);
        baseRim.rotation.x = Math.PI / 2;
        baseRim.position.y = 0.93;
        layers.collar.add(baseRim);

        // Gimbal U-yoke + upper shroud
        const shroud = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.12, 0.48, 48), matDarkAlloy);
        shroud.position.y = 0.68;
        layers.housing.add(shroud);

        // Inner camera sphere / gimbal head
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.66, 36, 28), matDarkAlloy);
        head.position.y = 0.14;
        layers.housing.add(head);

        // Lens barrel + optics
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.42, 36), matShell);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.05, 0.56);
        layers.optics.add(barrel);

        const brassLensRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.025, 14, 36), matBrass);
        brassLensRing.position.set(0, 0.05, 0.77);
        layers.optics.add(brassLensRing);

        const opticGlass = new THREE.Mesh(new THREE.SphereGeometry(0.23, 28, 20), matOptic);
        opticGlass.scale.set(1, 1, 0.45);
        opticGlass.position.set(0, 0.05, 0.74);
        layers.optics.add(opticGlass);

        // IR LED Ring
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), matIrLed);
          led.position.set(Math.cos(a) * 0.4, 0.05 + Math.sin(a) * 0.4, 0.58);
          layers.optics.add(led);
        }

        // Status LED
        const status = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), matStatusLed);
        status.position.set(0.68, 0.65, 0.8);
        layers.housing.add(status);

        // Smoked Glass Hemisphere Dome
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.98, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.55),
          matDomeGlass
        );
        dome.rotation.x = Math.PI;
        dome.position.y = 0.46;
        layers.glass.add(dome);

        // Scan cone
        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.4, 32, 1, true), matCone);
        cone.rotation.x = -Math.PI / 2;
        cone.position.set(0, 0.05, 2.45);
        layers.glass.add(cone);
      } else if (type === "bullet") {
        // Wall bracket + knuckle
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.14, 32), matDarkAlloy);
        plate.rotation.x = Math.PI / 2;
        plate.position.set(0, -0.15, -1.35);
        layers.mount.add(plate);

        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.85, 20), matDarkAlloy);
        arm.rotation.x = Math.PI / 2.6;
        arm.position.set(0, -0.05, -0.92);
        layers.mount.add(arm);

        // Main cylindrical chassis
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 1.55, 40), matShell);
        body.rotation.x = Math.PI / 2;
        body.position.set(0, 0.12, -0.08);
        layers.housing.add(body);

        // Sunshield hood
        const hood = new THREE.Mesh(
          new THREE.CylinderGeometry(0.62, 0.6, 1.45, 40, 1, true, -Math.PI * 0.55, Math.PI * 1.1),
          matShell
        );
        hood.rotation.x = Math.PI / 2;
        hood.rotation.z = Math.PI / 2;
        hood.position.set(0, 0.18, 0.18);
        layers.glass.add(hood);

        // Brass accent collar
        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 16, 48), matBrass);
        collar.position.set(0, 0.12, 0.52);
        layers.collar.add(collar);

        // Front dark optical bezel + lens
        const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 36), matDarkAlloy);
        bezel.rotation.x = Math.PI / 2;
        bezel.position.set(0, 0.12, 0.68);
        layers.optics.add(bezel);

        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 20), matOptic);
        lens.scale.set(1, 1, 0.45);
        lens.position.set(0, 0.12, 0.74);
        layers.optics.add(lens);

        // Dual-light / IR array
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), matIrLed);
          led.position.set(Math.cos(a) * 0.36, 0.12 + Math.sin(a) * 0.36, 0.75);
          layers.optics.add(led);
        }

        const glassFront = new THREE.Mesh(new THREE.CircleGeometry(0.49, 36), matDomeGlass);
        glassFront.position.set(0, 0.12, 0.77);
        layers.glass.add(glassFront);

        // Glowing optical halo ring (Image 2 reference)
        const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.016, 12, 40), matOpticalGlow);
        haloRing.position.set(0, 0.12, 0.78);
        layers.optics.add(haloRing);

        // Beveled glass studio pedestal (Image 2 reference)
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.12, 0.09, 48), matPedestalGlass);
        plinth.position.set(0, -0.78, -0.15);
        layers.mount.add(plinth);
        const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.014, 10, 48), matOpticalGlow);
        plinthRing.rotation.x = Math.PI / 2;
        plinthRing.position.set(0, -0.74, -0.15);
        layers.mount.add(plinthRing);

        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.2, 32, 1, true), matCone);
        cone.rotation.x = -Math.PI / 2;
        cone.position.set(0, 0.12, 2.4);
        layers.glass.add(cone);
      } else {
        // Turret / Eyeball Dome
        const collarBase = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.24, 0.3, 48), matShell);
        collarBase.position.y = -0.58;
        layers.mount.add(collarBase);

        const brassTrim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.03, 16, 48), matBrass);
        brassTrim.rotation.x = Math.PI / 2;
        brassTrim.position.y = -0.41;
        layers.collar.add(brassTrim);

        const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.12, 0.45, 48), matDarkAlloy);
        cradle.position.y = -0.24;
        layers.housing.add(cradle);

        const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.76, 40, 32), matShell);
        eyeball.position.y = 0.08;
        layers.housing.add(eyeball);

        const eyeRecess = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.48, 0.24, 36), matDarkAlloy);
        eyeRecess.rotation.x = Math.PI / 2;
        eyeRecess.position.set(0, 0.1, 0.66);
        layers.optics.add(eyeRecess);

        const optic = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 20), matOptic);
        optic.scale.set(1, 1, 0.45);
        optic.position.set(0, 0.1, 0.77);
        layers.optics.add(optic);

        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), matIrLed);
          led.position.set(Math.cos(a) * 0.36, 0.1 + Math.sin(a) * 0.36, 0.78);
          layers.optics.add(led);
        }

        const frontShield = new THREE.Mesh(new THREE.CircleGeometry(0.43, 36), matDomeGlass);
        frontShield.position.set(0, 0.1, 0.8);
        layers.glass.add(frontShield);

        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.0, 32, 1, true), matCone);
        cone.rotation.x = -Math.PI / 2;
        cone.position.set(0, 0.1, 2.3);
        layers.glass.add(cone);
      }
    }

    let builtType = stateRef.current.model;
    buildModel(builtType);

    // Drag / Pointer Orbit
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetYaw = -0.35;
    let targetPitch = 0.16;
    let currentYaw = targetYaw;
    let currentPitch = targetPitch;
    let explodeProgress = 0;
    let lastResetToken = stateRef.current.resetViewToken;

    const dom = renderer.domElement;
    dom.style.cursor = interactive ? "grab" : "default";
    dom.style.touchAction = "pan-y";

    const onPointerDown = (e) => {
      if (!interactive) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = "grabbing";
    };
    const onPointerMove = (e) => {
      if (!interactive) return;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        targetYaw += dx * 0.009;
        targetPitch = Math.max(-0.55, Math.min(0.65, targetPitch + dy * 0.007));
      }
    };
    const onPointerUp = () => {
      dragging = false;
      dom.style.cursor = interactive ? "grab" : "default";
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    const onKeyDown = (e) => {
      if (!interactive) return;
      if (e.key === "ArrowLeft") {
        targetYaw -= 0.14;
      } else if (e.key === "ArrowRight") {
        targetYaw += 0.14;
      } else if (e.key === "ArrowUp") {
        targetPitch = Math.max(-0.55, targetPitch - 0.1);
      } else if (e.key === "ArrowDown") {
        targetPitch = Math.min(0.65, targetPitch + 0.1);
      } else if (e.key === "r" || e.key === "R") {
        targetYaw = -0.35;
        targetPitch = 0.16;
      }
    };
    container.addEventListener("keydown", onKeyDown);

    // Theme observer
    const themeObs = new MutationObserver(() => {
      const dark = getIsDark();
      matShell.color.setHex(dark ? 0x1e292e : 0xe6e3da);
      ambient.intensity = dark ? 0.78 : 1.25;
      coolRimLight.intensity = dark ? 1.65 : 0.85;
      matPedestalGlass.color.setHex(dark ? 0x16323d : 0xcbd5e1);
      matPedestalGlass.opacity = dark ? 0.42 : 0.34;
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    // ResizeObserver
    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = entry.contentRect.width || 420;
        heightPx = entry.contentRect.height || height;
        camera.aspect = width / (heightPx || 1);
        camera.updateProjectionMatrix();
        renderer.setSize(width, heightPx);
      }
    });
    resizeObs.observe(container);

    let rafId = 0;
    let isInView = true;
    let isTabVisible = typeof document === "undefined" ? true : document.visibilityState !== "hidden";
    let isDisposed = false;
    let contextLost = false;
    const clock = new THREE.Clock();

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (isDisposed || contextLost || !isInView || !isTabVisible || rafId) return;
      clock.getDelta();
      rafId = requestAnimationFrame(renderFrame);
    };

    const intersectionObs =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((entry) => entry.isIntersecting);
              isInView = visible;
              if (visible) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 }
          )
        : null;
    if (intersectionObs) intersectionObs.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = document.visibilityState !== "hidden";
      if (isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    const onContextLost = (e) => {
      e.preventDefault();
      contextLost = true;
      stopLoop();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setWebglFailed(false);
      startLoop();
    };
    dom.addEventListener("webglcontextlost", onContextLost);
    dom.addEventListener("webglcontextrestored", onContextRestored);

    const renderFrame = () => {
      rafId = 0;
      if (isDisposed || contextLost || !isInView || !isTabVisible) return;
      rafId = requestAnimationFrame(renderFrame);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const {
        model: m,
        nightMode: night,
        exploded: exp,
        showCone: coneVisible,
        resetViewToken: rvt,
      } = stateRef.current;

      if (rvt !== lastResetToken) {
        lastResetToken = rvt;
        targetYaw = -0.35;
        targetPitch = 0.16;
      }

      if (m !== builtType) {
        builtType = m;
        buildModel(builtType);
      }

      if (!dragging && !prefersReduced) {
        targetYaw += dt * 0.24;
      }

      currentYaw += (targetYaw - currentYaw) * 0.1;
      currentPitch += (targetPitch - currentPitch) * 0.1;
      root.rotation.y = currentYaw;
      root.rotation.x = currentPitch;
      root.position.y = prefersReduced ? 0 : Math.sin(t * 1.4) * 0.05;

      // Exploded layers interpolation
      const targetExp = exp ? 1 : 0;
      explodeProgress += (targetExp - explodeProgress) * 0.12;
      layers.mount.position.y = builtType === "bullet" ? 0 : explodeProgress * 0.45;
      layers.mount.position.z = builtType === "bullet" ? -explodeProgress * 0.55 : 0;
      layers.collar.position.z = builtType === "bullet" ? explodeProgress * 0.35 : 0;
      layers.optics.position.z = explodeProgress * 0.55;
      layers.glass.position.z = builtType === "ptz" ? 0 : explodeProgress * 0.92;
      layers.glass.position.y = builtType === "ptz" ? -explodeProgress * 0.58 : 0;

      // Night IR illumination
      matIrLed.color.setHex(night ? 0xff2e43 : 0x5c1922);
      matOpticalGlow.color.setHex(night ? 0xef4444 : 0x38bdf8);
      matCone.opacity = !coneVisible ? 0 : night ? 0.14 : 0.035;
      matCone.color.setHex(night ? 0xef4444 : 0xc4a470);
      amberRim.intensity = night ? 2.2 : 1.6;

      renderer.render(scene, camera);
    };

    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("webglcontextlost", onContextLost);
      dom.removeEventListener("webglcontextrestored", onContextRestored);
      container.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (intersectionObs) intersectionObs.disconnect();
      themeObs.disconnect();
      resizeObs.disconnect();
      clearGroup(root);
      sharedMaterials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [height, interactive]);

  return (
    <div style={{ width: "100%", height, position: "relative", userSelect: "none" }}>
      <div
        ref={mountRef}
        tabIndex={interactive && !webglFailed ? 0 : undefined}
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          display: webglFailed ? "none" : "block",
        }}
        aria-label={`Interactive 3D ${model.toUpperCase()} CCTV camera model. Use arrow keys to rotate or R to reset view.`}
      />
      {webglFailed && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            color: "var(--color-text-muted)",
            textAlign: "center",
            padding: 20,
          }}
        >
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: "50%",
              border: "2px solid var(--color-signal)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--color-primary)" }} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>
            {model.toUpperCase()} Optical Hardware Preview
          </span>
        </div>
      )}
    </div>
  );
}
