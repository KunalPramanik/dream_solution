"use client";
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createStudioEnvironment } from "./studioEnvironment";

/**
 * HeroSpatialCarousel3D
 * True multi-camera Three.js spatial carousel inside a single WebGL canvas:
 * - Renders 3 realistic PBR CCTV cameras simultaneously (PTZ Dome, Bullet, Turret)
 * - Uses procedural PMREM studio reflections + crystal clearcoat optics
 * - Smoothly orbits all 3 cameras along a 3D spatial depth arc when switching
 * - Supports pointer drag on the active foreground camera, Explode 3D, Night IR,
 *   IntersectionObserver + visibilitychange pause, WebGL context loss/restore,
 *   and prefers-reduced-motion.
 */
export default function HeroSpatialCarousel3D({ activeIndex = 0, nightMode = false, exploded = false, height = 420 }) {
  const mountRef = useRef(null);
  const stateRef = useRef({ activeIndex, nightMode, exploded });
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    stateRef.current = { activeIndex, nightMode, exploded };
  }, [activeIndex, nightMode, exploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = container.clientWidth || 720;
    let heightPx = container.clientHeight || height;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      const cores = navigator.hardwareConcurrency || 4;
      const maxPixelRatio = cores < 4 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
      renderer.setPixelRatio(maxPixelRatio);
      renderer.setSize(width, heightPx);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      container.appendChild(renderer.domElement);
    } catch {
      setWebglFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    const envTarget = createStudioEnvironment(renderer);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(36, width / (heightPx || 1), 0.1, 100);
    camera.position.set(0, 0.25, 6.4);

    const getIsDark = () => {
      if (typeof document === "undefined") return true;
      const t = document.documentElement.dataset.theme;
      if (t === "dark") return true;
      if (t === "light") return false;
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    const matShell = new THREE.MeshStandardMaterial({
      color: getIsDark() ? 0x10281e : 0xe8f0ea,
      roughness: 0.24,
      metalness: 0.72,
      envMapIntensity: 1.35,
    });
    const matDarkAlloy = new THREE.MeshStandardMaterial({
      color: 0x07110d,
      roughness: 0.28,
      metalness: 0.85,
      envMapIntensity: 1.3,
    });
    const matPlatinumRim = new THREE.MeshStandardMaterial({
      color: 0xc7ff45,
      roughness: 0.22,
      metalness: 0.88,
      envMapIntensity: 1.4,
    });
    const matOptic = new THREE.MeshPhysicalMaterial({
      color: 0x05080d,
      roughness: 0.04,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      ior: 1.55,
      reflectivity: 1.0,
      envMapIntensity: 1.6,
    });
    const matCrystalDome = new THREE.MeshPhysicalMaterial({
      color: 0x103b2b,
      roughness: 0.04,
      metalness: 0.05,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.5,
      envMapIntensity: 1.6,
      side: THREE.DoubleSide,
    });
    const matIrLed = new THREE.MeshBasicMaterial({ color: 0xf18a65 });
    const matOpticalHalo = new THREE.MeshBasicMaterial({
      color: 0xc7ff45,
      transparent: true,
      opacity: 0.78,
    });
    const matCone = new THREE.MeshBasicMaterial({
      color: 0xc7ff45,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const matShadowDisc = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: getIsDark() ? 0.38 : 0.12,
      depthWrite: false,
    });

    const sharedMaterials = new Set([
      matShell,
      matDarkAlloy,
      matPlatinumRim,
      matOptic,
      matCrystalDome,
      matIrLed,
      matOpticalHalo,
      matCone,
      matShadowDisc,
    ]);

    const ambient = new THREE.AmbientLight(0xf4f6f8, getIsDark() ? 0.65 : 1.15);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const coolRim = new THREE.DirectionalLight(0x9bd6ff, getIsDark() ? 1.7 : 0.9);
    coolRim.position.set(-5, 2.5, -3);
    scene.add(coolRim);
    const warmRim = new THREE.PointLight(0xe2c185, 1.9, 14);
    warmRim.position.set(3.2, -1.2, 3);
    scene.add(warmRim);

    function createCameraRig(type) {
      const rig = new THREE.Group();
      const layers = {
        mount: new THREE.Group(),
        housing: new THREE.Group(),
        optics: new THREE.Group(),
        glass: new THREE.Group(),
      };
      Object.values(layers).forEach((l) => rig.add(l));

      if (type === "ptz") {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.2, 0.22, 48), matShell);
        base.position.y = 1.0;
        layers.mount.add(base);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.028, 16, 48), matPlatinumRim);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = 0.89;
        layers.housing.add(rim);

        const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.06, 0.45, 48), matDarkAlloy);
        shroud.position.y = 0.65;
        layers.housing.add(shroud);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.64, 36, 28), matDarkAlloy);
        head.position.y = 0.14;
        layers.housing.add(head);

        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.33, 0.4, 36), matShell);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.05, 0.54);
        layers.optics.add(barrel);

        const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 14, 36), matPlatinumRim);
        lensRim.position.set(0, 0.05, 0.74);
        layers.optics.add(lensRim);

        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 20), matOptic);
        lens.scale.set(1, 1, 0.45);
        lens.position.set(0, 0.05, 0.71);
        layers.optics.add(lens);

        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          const led = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), matIrLed);
          led.position.set(Math.cos(a) * 0.38, 0.05 + Math.sin(a) * 0.38, 0.56);
          layers.optics.add(led);
        }

        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.94, 48, 32, 0, Math.PI * 2, 0, Math.PI * 0.55),
          matCrystalDome
        );
        dome.rotation.x = Math.PI;
        dome.position.y = 0.44;
        layers.glass.add(dome);

        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.2, 32, 1, true), matCone);
        cone.rotation.x = -Math.PI / 2;
        cone.position.set(0, 0.05, 2.35);
        layers.glass.add(cone);
      } else if (type === "bullet") {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.14, 32), matDarkAlloy);
        plate.rotation.x = Math.PI / 2;
        plate.position.set(0, -0.14, -1.28);
        layers.mount.add(plate);

        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.8, 20), matDarkAlloy);
        arm.rotation.x = Math.PI / 2.6;
        arm.position.set(0, -0.05, -0.88);
        layers.mount.add(arm);

        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.5, 1.5, 40), matShell);
        body.rotation.x = Math.PI / 2;
        body.position.set(0, 0.12, -0.08);
        layers.housing.add(body);

        const hood = new THREE.Mesh(
          new THREE.CylinderGeometry(0.6, 0.58, 1.4, 40, 1, true, -Math.PI * 0.55, Math.PI * 1.1),
          matShell
        );
        hood.rotation.x = Math.PI / 2;
        hood.rotation.z = Math.PI / 2;
        hood.position.set(0, 0.18, 0.16);
        layers.glass.add(hood);

        const collar = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.032, 16, 48), matPlatinumRim);
        collar.position.set(0, 0.12, 0.5);
        layers.housing.add(collar);

        const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.12, 36), matDarkAlloy);
        bezel.rotation.x = Math.PI / 2;
        bezel.position.set(0, 0.12, 0.66);
        layers.optics.add(bezel);

        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.23, 28, 20), matOptic);
        lens.scale.set(1, 1, 0.45);
        lens.position.set(0, 0.12, 0.72);
        layers.optics.add(lens);

        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.015, 12, 40), matOpticalHalo);
        halo.position.set(0, 0.12, 0.75);
        layers.optics.add(halo);

        const glassFront = new THREE.Mesh(new THREE.CircleGeometry(0.47, 36), matCrystalDome);
        glassFront.position.set(0, 0.12, 0.74);
        layers.glass.add(glassFront);

        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 3.0, 32, 1, true), matCone);
        cone.rotation.x = -Math.PI / 2;
        cone.position.set(0, 0.12, 2.3);
        layers.glass.add(cone);
      } else {
        const collarBase = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.18, 0.28, 48), matShell);
        collarBase.position.y = -0.55;
        layers.mount.add(collarBase);

        const rim = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.028, 16, 48), matPlatinumRim);
        rim.rotation.x = Math.PI / 2;
        rim.position.y = -0.39;
        layers.housing.add(rim);

        const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.08, 0.42, 48), matDarkAlloy);
        cradle.position.y = -0.22;
        layers.housing.add(cradle);

        const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.74, 40, 32), matShell);
        eyeball.position.y = 0.08;
        layers.housing.add(eyeball);

        const recess = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.22, 36), matDarkAlloy);
        recess.rotation.x = Math.PI / 2;
        recess.position.set(0, 0.1, 0.64);
        layers.optics.add(recess);

        const optic = new THREE.Mesh(new THREE.SphereGeometry(0.23, 28, 20), matOptic);
        optic.scale.set(1, 1, 0.45);
        optic.position.set(0, 0.1, 0.74);
        layers.optics.add(optic);

        const frontShield = new THREE.Mesh(new THREE.CircleGeometry(0.41, 36), matCrystalDome);
        frontShield.position.set(0, 0.1, 0.77);
        layers.glass.add(frontShield);

        const cone = new THREE.Mesh(new THREE.ConeGeometry(1.0, 2.8, 32, 1, true), matCone);
        cone.rotation.x = -Math.PI / 2;
        cone.position.set(0, 0.1, 2.2);
        layers.glass.add(cone);
      }

      const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), matShadowDisc);
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = -1.2;
      rig.add(shadowDisc);

      return { rig, layers, type };
    }

    const rigs = [createCameraRig("ptz"), createCameraRig("bullet"), createCameraRig("turret")];
    rigs.forEach((r) => scene.add(r.rig));

    // Current animated transform per rig for smooth 3D arc transitions
    const rigState = rigs.map((_, idx) => ({
      x: idx === 0 ? 0 : idx === 1 ? 3.05 : -3.05,
      y: idx === 0 ? 0.08 : -0.18,
      z: idx === 0 ? 1.15 : -2.1,
      scale: idx === 0 ? 1.18 : 0.56,
      rotY: -0.35,
    }));

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragYawOffset = -0.35;
    let dragPitchOffset = 0.14;
    let explodeProgress = 0;

    const dom = renderer.domElement;
    dom.style.cursor = "grab";
    dom.style.touchAction = "pan-y";

    const onPointerDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = "grabbing";
    };
    const onPointerMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragYawOffset += dx * 0.009;
      dragPitchOffset = Math.max(-0.5, Math.min(0.6, dragPitchOffset + dy * 0.007));
    };
    const onPointerUp = () => {
      dragging = false;
      dom.style.cursor = "grab";
    };

    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);

    const onKeyDown = (e) => {
      if (e.key === "ArrowLeft") dragYawOffset -= 0.14;
      else if (e.key === "ArrowRight") dragYawOffset += 0.14;
      else if (e.key === "ArrowUp") dragPitchOffset = Math.max(-0.5, dragPitchOffset - 0.1);
      else if (e.key === "ArrowDown") dragPitchOffset = Math.min(0.6, dragPitchOffset + 0.1);
      else if (e.key === "r" || e.key === "R") {
        dragYawOffset = -0.35;
        dragPitchOffset = 0.14;
      }
    };
    container.addEventListener("keydown", onKeyDown);

    const themeObs = new MutationObserver(() => {
      const dark = getIsDark();
      matShell.color.setHex(dark ? 0x1d232c : 0xe4e8ee);
      ambient.intensity = dark ? 0.65 : 1.15;
      coolRim.intensity = dark ? 1.7 : 0.9;
      matShadowDisc.opacity = dark ? 0.38 : 0.12;
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = entry.contentRect.width || 720;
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
      const { activeIndex: activeIdx, nightMode: night, exploded: exp } = stateRef.current;

      if (!dragging && !prefersReduced) {
        dragYawOffset += dt * 0.22;
      }

      const targetExp = exp ? 1 : 0;
      explodeProgress += (targetExp - explodeProgress) * 0.12;

      const lerpFactor = prefersReduced ? 1 : 0.1;

      rigs.forEach((item, idx) => {
        const rel = (((idx - activeIdx) % 3) + 3) % 3; // 0 = center, 1 = right, 2 = left
        const isCenter = rel === 0;
        const targetX = isCenter ? 0 : rel === 1 ? 3.15 : -3.15;
        const targetY = isCenter ? (prefersReduced ? 0.08 : 0.08 + Math.sin(t * 1.3) * 0.05) : -0.22;
        const targetZ = isCenter ? 1.2 : -2.2;
        const targetScale = isCenter ? 1.18 : 0.54;
        const targetRotY = isCenter ? dragYawOffset : rel === 1 ? -0.65 + t * 0.18 : 0.65 + t * 0.18;

        const st = rigState[idx];
        st.x += (targetX - st.x) * lerpFactor;
        st.y += (targetY - st.y) * lerpFactor;
        st.z += (targetZ - st.z) * lerpFactor;
        st.scale += (targetScale - st.scale) * lerpFactor;
        st.rotY += (targetRotY - st.rotY) * lerpFactor;

        item.rig.position.set(st.x, st.y, st.z);
        item.rig.scale.setScalar(st.scale);
        item.rig.rotation.y = st.rotY;
        item.rig.rotation.x = isCenter ? dragPitchOffset : 0.12;

        // Only explode active center camera layers
        const eVal = isCenter ? explodeProgress : 0;
        item.layers.mount.position.y = item.type === "bullet" ? 0 : eVal * 0.42;
        item.layers.mount.position.z = item.type === "bullet" ? -eVal * 0.52 : 0;
        item.layers.optics.position.z = eVal * 0.52;
        item.layers.glass.position.z = item.type === "ptz" ? 0 : eVal * 0.85;
        item.layers.glass.position.y = item.type === "ptz" ? -eVal * 0.55 : 0;
      });

      matIrLed.color.setHex(night ? 0xff2e43 : 0x5c1922);
      matOpticalHalo.color.setHex(night ? 0xef4444 : 0x9bd6ff);
      matCone.opacity = night ? 0.13 : 0.025;
      matCone.color.setHex(night ? 0xef4444 : 0xe2c185);
      warmRim.intensity = night ? 2.3 : 1.7;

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
      rigs.forEach((item) => {
        item.rig.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
        });
      });
      sharedMaterials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [height]);

  return (
    <div style={{ width: "100%", height, position: "relative", userSelect: "none" }}>
      <div
        ref={mountRef}
        tabIndex={webglFailed ? undefined : 0}
        style={{ width: "100%", height: "100%", display: webglFailed ? "none" : "block" }}
        aria-label="Interactive 3D CCTV spatial studio carousel. Drag or use arrow keys to orbit."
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
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>3D Optical Studio Preview</span>
        </div>
      )}
    </div>
  );
}
