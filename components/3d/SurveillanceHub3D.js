"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export default function SurveillanceHub3D({ className = "", style = {} }) {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 240;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);
    } catch {
      setWebglFailed(true);
      return;
    }

    const getIsDark = () => {
      if (typeof document === "undefined") return true;
      const t = document.documentElement.dataset.theme;
      if (t === "dark") return true;
      if (t === "light") return false;
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    // Group to hold all 3D objects
    const hubGroup = new THREE.Group();
    scene.add(hubGroup);

    // 1. Central Dome Camera Node (Replacing abstract icosahedron with real camera hardware)
    const camMountMat = new THREE.MeshStandardMaterial({
      color: getIsDark() ? 0x1e2530 : 0xdce2e8,
      roughness: 0.28,
      metalness: 0.72,
    });
    const camAlloyMat = new THREE.MeshStandardMaterial({
      color: 0x10141a,
      roughness: 0.34,
      metalness: 0.82,
    });
    const camDomeGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x121d26,
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: 0.44,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      side: THREE.DoubleSide,
    });
    const camBrassMat = new THREE.MeshStandardMaterial({
      color: 0xe2c185,
      roughness: 0.26,
      metalness: 0.88,
    });

    const coreBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.22, 40), camMountMat);
    coreBase.position.y = 0.55;
    hubGroup.add(coreBase);

    const coreTrim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.025, 14, 48), camBrassMat);
    coreTrim.rotation.x = Math.PI / 2;
    coreTrim.position.y = 0.44;
    hubGroup.add(coreTrim);

    const coreBody = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), camAlloyMat);
    coreBody.position.y = 0.08;
    hubGroup.add(coreBody);

    const coreLens = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.3, 28), camMountMat);
    coreLens.rotation.x = Math.PI / 2;
    coreLens.position.set(0, 0.02, 0.52);
    hubGroup.add(coreLens);

    const coreDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.88, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.54),
      camDomeGlassMat
    );
    coreDome.rotation.x = Math.PI;
    coreDome.position.y = 0.38;
    hubGroup.add(coreDome);

    const ambientLight = new THREE.AmbientLight(0xf4f6f8, getIsDark() ? 0.9 : 1.35);
    scene.add(ambientLight);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(3, 5, 4);
    scene.add(keyLight);

    // 2. Concentric Orbit Rings & Radar Sweep Sector
    const ring1Geo = new THREE.TorusGeometry(1.85, 0.018, 16, 100);
    const ring1Mat = new THREE.MeshBasicMaterial({ color: 0xe2c185, transparent: true, opacity: 0.72 });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    hubGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(2.3, 0.014, 16, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x9bd6ff, transparent: true, opacity: 0.45 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 3;
    hubGroup.add(ring2);

    const ring3Geo = new THREE.TorusGeometry(2.7, 0.01, 16, 100);
    const ring3Mat = new THREE.MeshBasicMaterial({ color: 0xf4f6f8, transparent: true, opacity: 0.25 });
    const ring3 = new THREE.Mesh(ring3Geo, ring3Mat);
    ring3.rotation.y = Math.PI / 4;
    hubGroup.add(ring3);

    // Radar sweep sector
    const sweepGeo = new THREE.CircleGeometry(2.65, 32, 0, Math.PI * 0.42);
    const sweepMat = new THREE.MeshBasicMaterial({
      color: 0x9bd6ff,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sweepSector = new THREE.Mesh(sweepGeo, sweepMat);
    sweepSector.rotation.x = Math.PI / 3;
    hubGroup.add(sweepSector);

    // Signal Pulse Ring
    const pulseGeo = new THREE.TorusGeometry(1.2, 0.016, 12, 64);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: 0xe2c185,
      transparent: true,
      opacity: 0.65,
    });
    const pulseRing = new THREE.Mesh(pulseGeo, pulseMat);
    pulseRing.rotation.x = Math.PI / 3;
    hubGroup.add(pulseRing);

    // Connected Satellite Camera Nodes + Coverage Cones
    const nodeGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.16, 18);
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0xe2c185, roughness: 0.3, metalness: 0.85 });
    const coneGeo = new THREE.ConeGeometry(0.36, 0.85, 20, 1, true);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x9bd6ff,
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const linkMat = new THREE.LineBasicMaterial({ color: 0x9aa4b2, transparent: true, opacity: 0.4 });

    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 8;
      const nx = Math.cos(angle) * 2.3;
      const nz = Math.sin(angle) * 2.3;
      const ny = Math.sin(angle * 2) * 0.35;

      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(nx, ny, nz);
      hubGroup.add(node);

      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(nx * 1.18, ny, nz * 1.18);
      cone.lookAt(nx * 2, ny, nz * 2);
      cone.rotateX(-Math.PI / 2);
      hubGroup.add(cone);

      const linkGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(nx, ny, nz),
      ]);
      hubGroup.add(new THREE.Line(linkGeo, linkMat));
    }

    // 3. Floating Data Particles
    const particleCount = 80;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const radius = 2.8 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      positions[i] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i + 2] = radius * Math.cos(phi);
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const pMat = new THREE.PointsMaterial({
      color: 0x00e5ff,
      size: 0.06,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    hubGroup.add(particles);

    // Mouse tracking
    let targetRotX = 0;
    let targetRotY = 0;

    function handleMouseMove(e) {
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      targetRotY = x * 0.8;
      targetRotX = y * 0.8;
    }

    container.addEventListener("mousemove", handleMouseMove);

    // Animation Loop with IntersectionObserver, visibility pause & context loss
    let animId = 0;
    let isInView = true;
    let isTabVisible = typeof document === "undefined" ? true : document.visibilityState !== "hidden";
    let isDisposed = false;
    let contextLost = false;

    const stopLoop = () => {
      if (animId) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const startLoop = () => {
      if (isDisposed || contextLost || !isInView || !isTabVisible || animId) return;
      animId = requestAnimationFrame(animate);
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
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    const themeObs = new MutationObserver(() => {
      const dark = getIsDark();
      camMountMat.color.setHex(dark ? 0x1e2530 : 0xdce2e8);
      ambientLight.intensity = dark ? 0.9 : 1.35;
      sweepMat.opacity = dark ? 0.14 : 0.18;
      coneMat.opacity = dark ? 0.15 : 0.19;
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    let pulsePhase = 0;
    function animate() {
      animId = 0;
      if (isDisposed || contextLost || !isInView || !isTabVisible) return;
      animId = requestAnimationFrame(animate);

      if (!prefersReduced) {
        // Smooth mouse interpolation
        hubGroup.rotation.y += (targetRotY - hubGroup.rotation.y) * 0.05;
        hubGroup.rotation.x += (targetRotX - hubGroup.rotation.x) * 0.05;

        // Autonomous radar sweep, ring rotation, camera dome pan & signal pulse
        ring1.rotation.z += 0.007;
        ring2.rotation.x += 0.005;
        ring2.rotation.y += 0.004;
        ring3.rotation.y += 0.005;
        sweepSector.rotation.z -= 0.018;
        coreBody.rotation.y += 0.006;
        particles.rotation.y -= 0.002;

        pulsePhase = (pulsePhase + 0.012) % 1;
        const scale = 1 + pulsePhase * 1.25;
        pulseRing.scale.set(scale, scale, 1);
        pulseMat.opacity = (1 - pulsePhase) * 0.65;
      }

      renderer.render(scene, camera);
    }

    startLoop();

    // Resize handler
    function handleResize() {
      if (!container || !renderer) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 240;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }

    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      isDisposed = true;
      stopLoop();
      container.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      if (intersectionObs) intersectionObs.disconnect();
      themeObs.disconnect();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      hubGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className={className}
      style={{
        width: "100%",
        height: "100%",
        minHeight: 220,
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "auto",
        ...style,
      }}
    >
      <div
        ref={mountRef}
        style={{
          width: "100%",
          height: "100%",
          minHeight: 220,
          display: webglFailed ? "none" : "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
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
            gap: 8,
            color: "var(--color-text-muted)",
          }}
        >
          <div style={{ width: 64, height: 64, borderRadius: "50%", border: "2px solid var(--color-signal)" }} />
          <span style={{ fontSize: 12, fontWeight: 600 }}>Surveillance Hub Telemetry</span>
        </div>
      )}
    </div>
  );
}
