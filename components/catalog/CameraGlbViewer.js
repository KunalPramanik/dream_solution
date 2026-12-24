"use client";
import React, { useEffect, useRef, useState } from "react";
import { useMotionQuality } from "../motion/MotionKit";

/**
 * Optional .glb 3D Camera Viewer (INSTRUCTIONS.md §5)
 * Loaded dynamically ONLY when a camera has a verified .glb file on disk.
 * Falls back cleanly if WebGL is unavailable.
 */
export default function CameraGlbViewer({ glbPath, modelName = "Camera 3D Model" }) {
  const containerRef = useRef(null);
  const { reduced } = useMotionQuality();
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!glbPath || !containerRef.current) return;
    let disposed = false;
    let frameId = 0;
    let renderer = null;
    let controls = null;
    let loadedModel = null;
    let onResize = null;
    let onVisibility = null;
    let onContextLost = null;
    let intersectionObs = null;
    let inView = true;
    let tabVisible = typeof document === "undefined" ? true : document.visibilityState !== "hidden";

    async function init() {
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
        const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");

        if (disposed || !containerRef.current) return;
        const container = containerRef.current;
        const width = container.clientWidth || 360;
        const height = 320;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
        camera.position.set(0, 0.6, 2.8);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        container.innerHTML = "";
        container.appendChild(renderer.domElement);

        const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 1.25);
        scene.add(hemi);
        const dir = new THREE.DirectionalLight(0xffffff, 1.4);
        dir.position.set(3, 5, 4);
        scene.add(dir);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.autoRotate = !reduced;
        controls.autoRotateSpeed = 1.2;

        const loader = new GLTFLoader();
        loader.load(
          glbPath,
          (gltf) => {
            if (disposed) return;
            const model = gltf.scene;
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 1.6 / maxDim;
            model.scale.setScalar(scale);
            model.position.sub(center.multiplyScalar(scale));
            loadedModel = model;
            scene.add(model);
          },
          undefined,
          () => {
            if (!disposed) setError("Could not load 3D model file.");
          }
        );

        const stopLoop = () => {
          if (frameId) {
            window.cancelAnimationFrame(frameId);
            frameId = 0;
          }
        };

        const animate = () => {
          frameId = 0;
          if (disposed || !inView || !tabVisible) return;
          controls?.update();
          renderer?.render(scene, camera);
          frameId = window.requestAnimationFrame(animate);
        };
        if (inView && tabVisible) animate();

        onResize = () => {
          if (!containerRef.current || !renderer) return;
          const w = containerRef.current.clientWidth || 360;
          camera.aspect = w / height;
          camera.updateProjectionMatrix();
          renderer.setSize(w, height);
        };
        window.addEventListener("resize", onResize);

        onVisibility = () => {
          tabVisible = document.visibilityState !== "hidden";
          if (tabVisible && inView && !frameId) animate();
          else if (!tabVisible) stopLoop();
        };
        document.addEventListener("visibilitychange", onVisibility);

        onContextLost = (e) => {
          e.preventDefault();
          stopLoop();
          if (!disposed) setError("3D preview paused (WebGL context lost).");
        };
        renderer.domElement.addEventListener("webglcontextlost", onContextLost);

        if (typeof IntersectionObserver !== "undefined") {
          intersectionObs = new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (inView && tabVisible && !frameId) animate();
              else if (!inView) stopLoop();
            },
            { threshold: 0.05 }
          );
          intersectionObs.observe(container);
        }
      } catch {
        if (!disposed) setError("3D preview is unavailable on this device.");
      }
    }

    init();

    return () => {
      disposed = true;
      if (frameId) window.cancelAnimationFrame(frameId);
      if (onResize) window.removeEventListener("resize", onResize);
      if (onVisibility) document.removeEventListener("visibilitychange", onVisibility);
      if (onContextLost && renderer?.domElement) {
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      }
      intersectionObs?.disconnect();
      if (loadedModel) {
        loadedModel.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (const m of mats) {
              if (m?.map) m.map.dispose();
              m?.dispose?.();
            }
          }
        });
      }
      controls?.dispose?.();
      renderer?.dispose?.();
    };
  }, [glbPath, reduced]);

  if (error) {
    return (
      <div
        style={{
          padding: 20,
          borderRadius: 14,
          background: "var(--color-surface)",
          border: "1px solid var(--color-border-subtle)",
          color: "var(--color-text-muted)",
          fontSize: 15,
        }}
      >
        {error}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`${modelName} interactive 3D preview`}
      style={{
        width: "100%",
        height: 320,
        borderRadius: 16,
        background: "var(--color-surface)",
        border: "1px solid var(--color-border-subtle)",
        overflow: "hidden",
      }}
    />
  );
}
