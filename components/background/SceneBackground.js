"use client";
import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import * as THREE from "three";
import { getPresetForRoute } from "./presets";

export default function SceneBackground() {
  const mountRef = useRef(null);
  const pathname = usePathname();
  const currentPresetRef = useRef(getPresetForRoute(pathname));
  const rebuildSceneRef = useRef(null);

  useEffect(() => {
    currentPresetRef.current = getPresetForRoute(pathname);
    if (rebuildSceneRef.current) {
      rebuildSceneRef.current(currentPresetRef.current);
    }
  }, [pathname]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check motion preference
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: window.devicePixelRatio <= 1.5,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.85; // Capped exposure per 06 §3.3-D
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 10);

    // Dynamic Theme Detection
    const getIsDark = () => {
      if (typeof document === "undefined") return false;
      const themeAttr = document.documentElement.dataset.theme;
      if (themeAttr === "dark") return true;
      if (themeAttr === "light") return false;
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    let isDark = getIsDark();

    // 06 §3.3-D Materials (Matte, no pure white/black, no glare)
    const materials = {
      body: new THREE.MeshStandardMaterial({
        color: isDark ? 0x2a3345 : 0xcbd3df, // Gunmetal dark / soft grey-blue light
        roughness: 0.52,
        metalness: isDark ? 0.35 : 0.12,
      }),
      darkAlloy: new THREE.MeshStandardMaterial({
        color: isDark ? 0x18202c : 0x4a5568,
        roughness: 0.6,
        metalness: 0.25,
      }),
      lens: new THREE.MeshStandardMaterial({
        color: isDark ? 0x0a0f1a : 0x2a3547, // Slate in light, deep dark in dark
        roughness: 0.15,
        metalness: 0.7,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: isDark ? 0x0d1522 : 0x334155,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.65,
        reflectivity: 0.8,
        clearcoat: 0.9,
      }),
      led: new THREE.MeshBasicMaterial({
        color: 0xef4444, // Soft REC red
      }),
      beam: new THREE.MeshBasicMaterial({
        color: 0xffb020, // Viewfinder amber view cone
        transparent: true,
        opacity: isDark ? 0.08 : 0.04,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    };

    // Update material colors on theme switch
    const updateThemeMaterials = (dark) => {
      isDark = dark;
      materials.body.color.setHex(dark ? 0x2a3345 : 0xcbd3df);
      materials.body.metalness = dark ? 0.35 : 0.12;
      materials.darkAlloy.color.setHex(dark ? 0x18202c : 0x4a5568);
      materials.lens.color.setHex(dark ? 0x0a0f1a : 0x2a3547);
      materials.glass.color.setHex(dark ? 0x0d1522 : 0x334155);
      materials.beam.opacity = dark ? 0.08 : 0.04;
      fog.color.setHex(dark ? 0x101c2c : 0xeef2f5);
    };

    const fog = new THREE.FogExp2(isDark ? 0x101c2c : 0xeef2f5, 0.032);
    scene.fog = fog;

    // Lighting (Soft ambient + subtle rim, zero glare)
    const ambientLight = new THREE.AmbientLight(0xdbeafe, isDark ? 0.6 : 1.1);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, isDark ? 0.8 : 1.2);
    dirLight.position.set(6, 8, 8);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, isDark ? 1.0 : 0.4);
    rimLight.position.set(-6, 4, -4);
    scene.add(rimLight);

    // 3D Architectural Optical & Gimbal Assemblies
    const matBrass = new THREE.MeshStandardMaterial({
      color: 0xc4a470,
      roughness: 0.3,
      metalness: 0.82,
    });

    function createAbstractApertureRig(scaleVariant = 1) {
      const group = new THREE.Group();
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.86 * scaleVariant, 0.045, 18, 56), materials.body);
      group.add(outerRing);

      const brassArc = new THREE.Mesh(
        new THREE.TorusGeometry(0.95 * scaleVariant, 0.022, 12, 48, Math.PI * 1.25),
        matBrass
      );
      brassArc.rotation.z = Math.PI * 0.35;
      brassArc.rotation.x = 0.25;
      group.add(brassArc);

      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.56 * scaleVariant, 0.62 * scaleVariant, 0.36 * scaleVariant, 36, 1, true),
        materials.darkAlloy
      );
      barrel.rotation.x = Math.PI / 2;
      group.add(barrel);

      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.52 * scaleVariant, 0.03, 14, 40), materials.darkAlloy);
      innerRing.position.z = 0.14 * scaleVariant;
      group.add(innerRing);

      const glassDisc = new THREE.Mesh(
        new THREE.SphereGeometry(0.46 * scaleVariant, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.35),
        materials.glass
      );
      glassDisc.rotation.x = Math.PI / 2;
      glassDisc.position.z = 0.08 * scaleVariant;
      group.add(glassDisc);

      const core = new THREE.Mesh(new THREE.TorusGeometry(0.22 * scaleVariant, 0.022, 12, 28), materials.lens);
      core.position.z = 0.2 * scaleVariant;
      group.add(core);

      const recDot = new THREE.Mesh(new THREE.SphereGeometry(0.032 * scaleVariant, 10, 10), materials.led);
      recDot.position.set(0.68 * scaleVariant, 0.44 * scaleVariant, 0.08 * scaleVariant);
      group.add(recDot);
      return group;
    }

    function createScanBeam() {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 6, 20, 1, true), materials.beam);
      cone.position.set(0, 0, 3.2);
      cone.rotation.x = -Math.PI * 0.5;
      return cone;
    }

    // Spawn abstract optical rig instances
    const activeInstances = [];
    const rootRig = new THREE.Group();
    scene.add(rootRig);

    function rebuildSceneForPreset(preset) {
      // Clear previous
      while (rootRig.children.length > 0) {
        rootRig.remove(rootRig.children[0]);
      }
      activeInstances.length = 0;

      const currentW = container.clientWidth || window.innerWidth;
      const currentH = container.clientHeight || window.innerHeight;
      const aspect = currentW / (currentH || 1);
      // On narrow mobile screens (aspect < 1.4), scale horizontal spread inward
      const spreadScale = Math.max(0.55, Math.min(1.0, aspect / 1.5));

      preset.layout.forEach((item, idx) => {
        const variant = item.model === "dome" ? 1.0 : item.model === "bullet" ? 0.85 : 1.15;
        const cam = createAbstractApertureRig(variant);

        const posX = item.x * spreadScale;
        const posY = item.y;
        const posZ = item.z || -3;

        cam.position.set(posX, posY, posZ);
        cam.scale.setScalar(item.scale || 1);

        if (item.pointedAway) {
          cam.rotation.y = Math.PI * 0.85;
        }

        if (item.beam) {
          const beam = createScanBeam();
          cam.add(beam);
        }

        rootRig.add(cam);
        activeInstances.push({
          mesh: cam,
          basePos: { x: posX, y: posY, z: posZ },
          phase: idx * 1.3,
          speed: 0.6 + (idx % 3) * 0.2,
        });
      });
    }

    rebuildSceneRef.current = rebuildSceneForPreset;
    rebuildSceneForPreset(currentPresetRef.current);

    // Scene Zone state (showcase | ambient | quiet) per 06 §3.3-B
    let currentZone = "showcase";
    let targetRigOpacity = 1.0;
    let targetRigOffsetZ = 0;

    const applyZone = (zone) => {
      currentZone = zone;
      if (zone === "showcase") {
        targetRigOpacity = isDark ? 0.45 : 0.25;
        targetRigOffsetZ = -1.2;
      } else if (zone === "ambient") {
        targetRigOpacity = isDark ? 0.25 : 0.14;
        targetRigOffsetZ = -3.0; // push to far layer
      } else {
        // quiet
        targetRigOpacity = 0.1;
        targetRigOffsetZ = -4.5;
      }
    };

    // IntersectionObserver to watch sections with data-scene
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
            const sceneType = entry.target.getAttribute("data-scene");
            if (sceneType) {
              applyZone(sceneType);
            }
          }
        });
      },
      { threshold: [0.1, 0.3, 0.6] }
    );

    document.querySelectorAll("section[data-scene]").forEach((el) => observer.observe(el));

    // Mouse pointer tracking
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onMouseMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    // Scroll parallax tracking
    let scrollY = 0;
    const onScroll = () => {
      scrollY = window.scrollY || window.pageYOffset || 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // Window Resize
    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (rebuildSceneRef.current) {
        rebuildSceneRef.current(currentPresetRef.current);
      }
    };
    window.addEventListener("resize", onResize);

    // MutationObserver to watch theme switch on <html>
    const themeObserver = new MutationObserver(() => {
      updateThemeMaterials(getIsDark());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Mark canvas ready for CSS transition fade-in
    if (renderer.domElement) {
      renderer.domElement.dataset.ready = "true";
    }

    let reqId;
    let isTabHidden = typeof document !== "undefined" && document.hidden;
    let slowFrames = 0;
    let qualityReduced = false;
    let clock = new THREE.Clock();

    const animate = () => {
      if (isTabHidden) return;
      const dt = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Automatic quality scaling if frame time > 36ms (< 28 fps)
      if (!qualityReduced && dt > 0.036) {
        slowFrames += 1;
        if (slowFrames >= 10) {
          qualityReduced = true;
          renderer.setPixelRatio(1);
        }
      } else if (slowFrames > 0) {
        slowFrames = Math.max(0, slowFrames - 1);
      }

      // Smooth pointer lerp
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // Parallax & Rig offset
      rootRig.position.y = -scrollY * 0.0006;
      rootRig.position.z += (targetRigOffsetZ - rootRig.position.z) * 0.05;

      // Camera idle patrol & pointer follow
      activeInstances.forEach((inst) => {
        const { mesh, basePos, phase, speed } = inst;
        mesh.position.y = basePos.y + Math.sin(elapsed * speed + phase) * 0.08;
        mesh.rotation.y = Math.sin(elapsed * 0.4 + phase) * 0.18 + mouse.x * 0.25;
        mesh.rotation.x = mouse.y * 0.15;
      });

      renderer.render(scene, camera);

      if (!prefersReducedMotion && !isTabHidden) {
        reqId = requestAnimationFrame(animate);
      }
    };

    const onVisibilityChange = () => {
      isTabHidden = document.hidden;
      if (isTabHidden) {
        if (reqId) cancelAnimationFrame(reqId);
        reqId = null;
      } else if (!prefersReducedMotion) {
        clock.getDelta();
        reqId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else if (!isTabHidden) {
      reqId = requestAnimationFrame(animate);
    }

    // Cleanup on unmount
    return () => {
      rebuildSceneRef.current = null;
      if (reqId) cancelAnimationFrame(reqId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      themeObserver.disconnect();
      observer.disconnect();

      // Dispose Three.js resources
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
  }, []);

  return (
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
  );
}
