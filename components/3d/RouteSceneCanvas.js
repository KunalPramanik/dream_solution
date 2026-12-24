"use client";
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * RouteSceneCanvas — Per-route bespoke 3D optical/glass sculpture (Three.js WebGL).
 * Variants:
 * - "services": Dual-lens surveillance node + rotating radar sweep ring
 * - "packages": Stacked smoked-glass & brass configuration prisms
 * - "booking": Precision viewfinder reticle + calibration gimbal
 * - "about": Architectural monolith + floating brass lens rings
 * - "portal": Telemetry core + orbital brass calibration ring
 */
export default function RouteSceneCanvas({ variant = "services", height = 180 }) {
  const mountRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = container.clientWidth || 320;
    let heightPx = container.clientHeight || height;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(width, heightPx);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      container.appendChild(renderer.domElement);
    } catch {
      setFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / (heightPx || 1), 0.1, 60);
    camera.position.set(0, 0.15, 4.4);

    const getIsDark = () => {
      if (typeof document === "undefined") return true;
      const t = document.documentElement.dataset.theme;
      if (t === "dark") return true;
      if (t === "light") return false;
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    const matGlass = new THREE.MeshPhysicalMaterial({
      color: getIsDark() ? 0x1e3036 : 0x5d7275,
      roughness: 0.1,
      metalness: 0.12,
      transparent: true,
      opacity: 0.52,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const matAlloy = new THREE.MeshStandardMaterial({
      color: getIsDark() ? 0x1a262b : 0x20282b,
      roughness: 0.35,
      metalness: 0.72,
    });
    const matBrass = new THREE.MeshStandardMaterial({
      color: 0xc4a470,
      roughness: 0.28,
      metalness: 0.88,
    });

    const ambient = new THREE.AmbientLight(0xf0eee7, getIsDark() ? 0.9 : 1.3);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xfff8eb, 1.8);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x657b79, 1.2);
    rim.position.set(-4, -2, -3);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    let secondary = null;
    if (variant === "packages") {
      for (let i = 0; i < 3; i++) {
        const plate = new THREE.Mesh(new THREE.BoxGeometry(1.5 - i * 0.22, 0.14, 1.05 - i * 0.16), matGlass);
        plate.position.y = (i - 1) * 0.42;
        plate.rotation.y = i * 0.22;
        group.add(plate);
      }
      secondary = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.025, 14, 48), matBrass);
      secondary.rotation.x = Math.PI / 2.6;
      group.add(secondary);
    } else if (variant === "booking") {
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.035, 16, 56), matAlloy);
      const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.025, 14, 48), matBrass);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 1), matGlass);
      group.add(ring1, ring2, core);
      secondary = ring2;
    } else if (variant === "about") {
      const monolith = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.52, 0.42), matAlloy);
      const glassPane = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.18, 0.08), matGlass);
      glassPane.position.set(0.28, 0.08, 0.35);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.022, 14, 48), matBrass);
      halo.rotation.x = Math.PI / 3;
      group.add(monolith, glassPane, halo);
      secondary = halo;
    } else if (variant === "portal") {
      const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), matGlass);
      const wire = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.64, 1),
        new THREE.MeshBasicMaterial({ color: 0xc4a470, wireframe: true, transparent: true, opacity: 0.45 })
      );
      const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.022, 12, 48), matBrass);
      orbit.rotation.x = Math.PI / 2.4;
      group.add(core, wire, orbit);
      secondary = orbit;
    } else {
      // services (default): dual-lens surveillance node + radar sweep
      const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.64, 0.95, 36), matAlloy);
      housing.rotation.z = Math.PI / 2;
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), matGlass);
      lens.position.x = 0.52;
      const brass = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 14, 40), matBrass);
      brass.rotation.y = Math.PI / 2;
      brass.position.x = 0.44;
      secondary = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.02, 12, 48), matBrass);
      secondary.rotation.x = Math.PI / 2.5;
      group.add(housing, lens, brass, secondary);
    }

    let targetX = 0;
    let targetY = 0;
    const onMove = (e) => {
      if (prefersReduced) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / (rect.width || 1)) * 2 - 1;
      const ny = -((e.clientY - rect.top) / (rect.height || 1)) * 2 + 1;
      targetX = Math.max(-0.4, Math.min(0.4, ny * 0.3));
      targetY = Math.max(-0.5, Math.min(0.5, nx * 0.45));
    };
    container.addEventListener("pointermove", onMove, { passive: true });

    const themeObs = new MutationObserver(() => {
      const dark = getIsDark();
      matGlass.color.setHex(dark ? 0x1e3036 : 0x5d7275);
      matAlloy.color.setHex(dark ? 0x1a262b : 0x20282b);
      ambient.intensity = dark ? 0.9 : 1.3;
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        width = entry.contentRect.width || 320;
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
      rafId = requestAnimationFrame(tick);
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
      setFallback(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setFallback(false);
      startLoop();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    const tick = () => {
      rafId = 0;
      if (isDisposed || contextLost || !isInView || !isTabVisible) return;
      rafId = requestAnimationFrame(tick);
      const t = clock.elapsedTime;
      clock.getDelta();
      if (!prefersReduced) {
        group.rotation.y += (targetY + t * 0.25 - group.rotation.y) * 0.04;
        group.rotation.x += (targetX - group.rotation.x) * 0.06;
        if (secondary) secondary.rotation.z += 0.008;
      }
      renderer.render(scene, camera);
    };
    startLoop();

    return () => {
      isDisposed = true;
      stopLoop();
      container.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      if (intersectionObs) intersectionObs.disconnect();
      themeObs.disconnect();
      resizeObs.disconnect();
      group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      matGlass.dispose();
      matAlloy.dispose();
      matBrass.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [variant, height]);

  if (fallback) {
    return React.createElement(
      "div",
      {
        "aria-hidden": "true",
        style: {
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        },
      },
      React.createElement("div", {
        style: {
          width: 64,
          height: 64,
          borderRadius: "50%",
          border: "2px solid var(--color-signal)",
        },
      })
    );
  }

  return React.createElement("div", {
    ref: mountRef,
    "aria-hidden": "true",
    style: { width: "100%", height, position: "relative" },
  });
}
