"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function isLowEndDevice() {
  if (typeof navigator === "undefined") return false;
  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  return cores <= 4 || memory <= 4;
}

function checkWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function Scene() {
  const mountRef = useRef(null);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    // Respect user motion preferences
    if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWebglSupported(false);
      return;
    }

    if (!checkWebGL()) {
      setWebglSupported(false);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    let R;
    const handleContextLost = (e) => {
      e.preventDefault();
      setWebglSupported(false);
    };

    try {
      R = new THREE.WebGLRenderer({
        antialias: !isLowEndDevice(),
        alpha: true,
        powerPreference: "high-performance",
      });
      R.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      R.setSize(window.innerWidth, window.innerHeight);
      R.toneMapping = THREE.ACESFilmicToneMapping;
      R.toneMappingExposure = 1.18;
      if (R.domElement) {
        R.domElement.addEventListener("webglcontextlost", handleContextLost, false);
      }
      container.appendChild(R.domElement);
    } catch {
      setWebglSupported(false);
      return;
    }

    const S = new THREE.Scene();
    const C = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 100);
    C.position.set(0, 0, 11.2);

    // Natural Architectural & Studio Surveillance Lighting Show
    const ambientLight = new THREE.AmbientLight(0xd4e4f0, 0.95);
    S.add(ambientLight);

    const sunKey = new THREE.DirectionalLight(0xffffff, 1.85);
    sunKey.position.set(6, 10, 8);
    S.add(sunKey);

    const cyanRim = new THREE.DirectionalLight(0x00e5ff, 1.4);
    cyanRim.position.set(-8, 6, 5);
    S.add(cyanRim);

    const amberFill = new THREE.DirectionalLight(0xffb040, 0.85);
    amberFill.position.set(8, -5, 6);
    S.add(amberFill);

    const rotX90 = Math.PI / 2;
    const systemGroup = new THREE.Group();

    // =========================================================================
    // MATERIAL DEFINITIONS: Authentic CCTV powder-coated aluminum, glass, solar
    // =========================================================================
    const whiteCasingMat = new THREE.MeshStandardMaterial({
      color: 0xf4f6f9,
      roughness: 0.26,
      metalness: 0.18,
    });

    const darkAlloyMat = new THREE.MeshStandardMaterial({
      color: 0x161c24,
      roughness: 0.32,
      metalness: 0.7,
    });

    const blackRubberMat = new THREE.MeshStandardMaterial({
      color: 0x0a0d12,
      roughness: 0.88,
      metalness: 0.05,
    });

    const lensGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a192f,
      roughness: 0.03,
      metalness: 0.1,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.92,
    });

    const thermalLensMat = new THREE.MeshStandardMaterial({
      color: 0xc8963e,
      metalness: 0.92,
      roughness: 0.18,
    });

    const solarCellMat = new THREE.MeshStandardMaterial({
      color: 0x0d2244,
      metalness: 0.82,
      roughness: 0.25,
    });

    const smokedDomeMat = new THREE.MeshPhysicalMaterial({
      color: 0x040810,
      roughness: 0.05,
      metalness: 0.2,
      reflectivity: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.78,
    });

    // =========================================================================
    // CAMERA 1: HIGH-PRECISION PTZ SPEED DOME (HERO CENTER-LEFT)
    // =========================================================================
    const ptzDome = new THREE.Group();

    // Swan-neck / Gooseneck Wall Bracket Flange
    const ptzWallFlange = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.75, 0.15, 32),
      whiteCasingMat
    );
    ptzWallFlange.position.set(0, 2.2, -0.6);
    ptzDome.add(ptzWallFlange);

    const ptzArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 1.4, 24),
      whiteCasingMat
    );
    ptzArm.position.set(0, 1.6, -0.1);
    ptzArm.rotation.x = -0.3;
    ptzDome.add(ptzArm);

    // Upper Dome Hemispherical Housing
    const ptzUpperHousing = new THREE.Mesh(
      new THREE.SphereGeometry(1.28, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2),
      whiteCasingMat
    );
    ptzUpperHousing.rotation.x = -rotX90;
    ptzUpperHousing.position.set(0, 0.5, 0.4);
    ptzDome.add(ptzUpperHousing);

    const ptzGasket = new THREE.Mesh(
      new THREE.TorusGeometry(1.29, 0.04, 16, 48),
      blackRubberMat
    );
    ptzGasket.position.set(0, 0.5, 0.4);
    ptzDome.add(ptzGasket);

    // Smoked Lower Polycarbonate Optical Dome Bubble
    const ptzBubble = new THREE.Mesh(
      new THREE.SphereGeometry(1.22, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2),
      smokedDomeMat
    );
    ptzBubble.rotation.x = rotX90;
    ptzBubble.position.set(0, 0.5, 0.4);
    ptzDome.add(ptzBubble);

    // Internal Motorized PTZ Gimbal & Zoom Optical Core (Aims at cursor!)
    const ptzGimbal = new THREE.Group();
    ptzGimbal.position.set(0, 0.5, 0.4);

    const gimbalCore = new THREE.Mesh(
      new THREE.SphereGeometry(0.82, 32, 24),
      darkAlloyMat
    );
    ptzGimbal.add(gimbalCore);

    const ptzLensBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.5, 0.75, 32),
      darkAlloyMat
    );
    ptzLensBarrel.rotation.x = rotX90;
    ptzLensBarrel.position.z = 0.52;
    ptzGimbal.add(ptzLensBarrel);

    const ptzFrontGlass = new THREE.Mesh(
      new THREE.CircleGeometry(0.4, 32),
      lensGlassMat
    );
    ptzFrontGlass.position.z = 0.9;
    ptzGimbal.add(ptzFrontGlass);

    // 18 Micro Infrared Night Vision LEDs around the lens
    const ptzIrRing = new THREE.Group();
    ptzIrRing.position.z = 0.88;
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff1e38 })
      );
      led.position.set(Math.cos(angle) * 0.48, Math.sin(angle) * 0.48, 0);
      ptzIrRing.add(led);
    }
    ptzGimbal.add(ptzIrRing);

    // Live Tally Status REC LED (pulsing red)
    const ptzTally = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff002b })
    );
    ptzTally.position.set(0.38, 0.38, 0.89);
    ptzGimbal.add(ptzTally);

    // Sweeping Volumetric Spotlight Cone from PTZ Lens
    const coneGeo = new THREE.ConeGeometry(3.6, 10, 32, 1, true);
    coneGeo.translate(0, -5, 0);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.042,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanCone = new THREE.Mesh(coneGeo, coneMat);
    scanCone.rotation.x = -rotX90;
    scanCone.position.set(0, 0, 0.9);
    ptzGimbal.add(scanCone);

    ptzDome.add(ptzGimbal);
    ptzDome.position.set(-1.8, 0.2, 0);
    ptzDome.scale.set(0.95, 0.95, 0.95);
    systemGroup.add(ptzDome);

    // =========================================================================
    // CAMERA 2: OUTDOOR WEATHERPROOF COMMERCIAL BULLET CAMERA (CENTER-RIGHT)
    // =========================================================================
    const bulletCam = new THREE.Group();

    const bFlange = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.52, 0.12, 32),
      whiteCasingMat
    );
    bFlange.rotation.x = rotX90;
    bulletCam.add(bFlange);

    const bArm1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.8, 16),
      whiteCasingMat
    );
    bArm1.position.set(0, 0.3, 0.35);
    bArm1.rotation.x = 0.6;
    bulletCam.add(bArm1);

    const conduitCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.2, 0.7),
      new THREE.Vector3(0.2, -0.1, 0.3),
      new THREE.Vector3(0, -0.2, 0.05)
    );
    const conduitMesh = new THREE.Mesh(
      new THREE.TubeGeometry(conduitCurve, 16, 0.04, 8, false),
      blackRubberMat
    );
    bulletCam.add(conduitMesh);

    // Bullet Camera Housing Assembly (Pans and tilts on automated patrol)
    const bulletBodyGroup = new THREE.Group();
    bulletBodyGroup.position.set(0, 0.55, 0.75);

    const bulletBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.52, 1.4, 32),
      whiteCasingMat
    );
    bulletBarrel.rotation.x = rotX90;
    bulletBodyGroup.add(bulletBarrel);

    const sunshield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.56, 1.5, 32, 1, false, 0, Math.PI),
      whiteCasingMat
    );
    sunshield.rotation.x = rotX90;
    sunshield.rotation.z = rotX90;
    sunshield.position.set(0, 0.08, 0.15);
    bulletBodyGroup.add(sunshield);

    const shieldTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.03, 8, 32, Math.PI),
      blackRubberMat
    );
    shieldTrim.rotation.z = Math.PI;
    shieldTrim.position.set(0, 0.08, 0.9);
    bulletBodyGroup.add(shieldTrim);

    const bFaceplate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 0.08, 32),
      darkAlloyMat
    );
    bFaceplate.rotation.x = rotX90;
    bFaceplate.position.z = 0.72;
    bulletBodyGroup.add(bFaceplate);

    const bLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.25, 32),
      lensGlassMat
    );
    bLens.position.z = 0.77;
    bulletBodyGroup.add(bLens);

    // Dual Matrix IR LEDs
    const bIrL = new THREE.Mesh(
      new THREE.CircleGeometry(0.08, 16),
      new THREE.MeshBasicMaterial({ color: 0xff1a30 })
    );
    bIrL.position.set(-0.3, 0, 0.77);
    bulletBodyGroup.add(bIrL);

    const bIrR = new THREE.Mesh(
      new THREE.CircleGeometry(0.08, 16),
      new THREE.MeshBasicMaterial({ color: 0xff1a30 })
    );
    bIrR.position.set(0.3, 0, 0.77);
    bulletBodyGroup.add(bIrR);

    // Micro LAN / Power Green LED
    const bLinkLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.03, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x00ff88 })
    );
    bLinkLed.position.set(0, -0.32, 0.76);
    bulletBodyGroup.add(bLinkLed);

    bulletCam.add(bulletBodyGroup);
    bulletCam.position.set(2.4, 0.4, 0.4);
    bulletCam.scale.set(0.9, 0.9, 0.9);
    systemGroup.add(bulletCam);

    // =========================================================================
    // CAMERA 3: SOLAR-POWERED 4G FIELD CAMERA (UPPER LEFT - REMOTE HIGHWAY/NAKA)
    // =========================================================================
    const solarCam = new THREE.Group();

    // Solar Panel Support Bracket
    const solarBracket = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.8, 0.4),
      darkAlloyMat
    );
    solarBracket.position.set(0, 0.9, 0);
    solarCam.add(solarBracket);

    // Photovoltaic Solar Panel on top
    const solarPanel = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.05, 0.9),
      solarCellMat
    );
    solarPanel.position.set(0, 1.3, 0.1);
    solarPanel.rotation.x = 0.35;
    solarCam.add(solarPanel);

    // White Aluminum Solar Panel Frame
    const solarFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.44, 0.06, 0.94),
      whiteCasingMat
    );
    solarFrame.position.set(0, 1.29, 0.1);
    solarFrame.rotation.x = 0.35;
    solarCam.add(solarFrame);

    // Twin 4G LTE Rubber High-Gain Antennas
    const antL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.03, 0.7, 12),
      blackRubberMat
    );
    antL.position.set(-0.55, 1.1, -0.3);
    antL.rotation.z = -0.2;
    solarCam.add(antL);

    const antR = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.03, 0.7, 12),
      blackRubberMat
    );
    antR.position.set(0.55, 1.1, -0.3);
    antR.rotation.z = 0.2;
    solarCam.add(antR);

    // Dual-Lens Camera Body (Panoramic + Zoom)
    const solarBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.44, 0.9, 32),
      whiteCasingMat
    );
    solarBody.rotation.x = rotX90;
    solarCam.add(solarBody);

    // Dual Lens Optics Faceplate
    const dualFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.4, 32),
      darkAlloyMat
    );
    dualFace.position.z = 0.46;
    solarCam.add(dualFace);

    const lensTop = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), lensGlassMat);
    lensTop.position.set(0, 0.15, 0.47);
    solarCam.add(lensTop);

    const lensBottom = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), lensGlassMat);
    lensBottom.position.set(0, -0.15, 0.47);
    solarCam.add(lensBottom);

    // Warm-Light Color Night Vision Floodlight (Active Deterrent Lights)
    const floodlightL = new THREE.Mesh(
      new THREE.CircleGeometry(0.06, 16),
      new THREE.MeshBasicMaterial({ color: 0xffeedd })
    );
    floodlightL.position.set(-0.25, 0, 0.47);
    solarCam.add(floodlightL);

    const floodlightR = new THREE.Mesh(
      new THREE.CircleGeometry(0.06, 16),
      new THREE.MeshBasicMaterial({ color: 0xffeedd })
    );
    floodlightR.position.set(0.25, 0, 0.47);
    solarCam.add(floodlightR);

    // Alternating Police / Security Deterrent Strobe LED (Blue / Red)
    const policeStrobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x0066ff })
    );
    policeStrobe.position.set(0, 0.35, 0.46);
    solarCam.add(policeStrobe);

    solarCam.position.set(-4.5, 1.8, -0.4);
    solarCam.rotation.set(0.2, 0.45, 0);
    solarCam.scale.set(0.78, 0.78, 0.78);
    systemGroup.add(solarCam);

    // =========================================================================
    // CAMERA 4: 360° PANORAMIC FISHEYE CEILING DISC CAMERA (TOP CENTER)
    // =========================================================================
    const fisheyeCam = new THREE.Group();

    // Flush Ceiling Mount Circular Disc
    const feDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 0.95, 0.12, 48),
      whiteCasingMat
    );
    feDisc.rotation.x = rotX90;
    fisheyeCam.add(feDisc);

    // Concentric black bezel trim
    const feTrim = new THREE.Mesh(
      new THREE.TorusGeometry(0.85, 0.03, 16, 48),
      blackRubberMat
    );
    feTrim.position.z = 0.08;
    fisheyeCam.add(feTrim);

    // Center Hemispherical Fisheye Glass Dome Lens
    const feDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 32, 24, 0, Math.PI * 2, 0, Math.PI / 2),
      lensGlassMat
    );
    feDome.rotation.x = rotX90;
    feDome.position.z = 0.08;
    fisheyeCam.add(feDome);

    // Circular Blue / Cyan Status LED Ring
    const feLedRing = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.68, 32),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, side: THREE.DoubleSide })
    );
    feLedRing.position.z = 0.09;
    fisheyeCam.add(feLedRing);

    fisheyeCam.position.set(0.6, 2.9, -0.3);
    fisheyeCam.rotation.set(0.35, -0.1, 0);
    fisheyeCam.scale.set(0.8, 0.8, 0.8);
    systemGroup.add(fisheyeCam);

    // =========================================================================
    // CAMERA 5: BI-SPECTRUM THERMAL & FIRE DETECTION CAMERA (FAR RIGHT)
    // =========================================================================
    const thermalCam = new THREE.Group();

    const tMount = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.45, 0.1, 24),
      whiteCasingMat
    );
    tMount.rotation.x = rotX90;
    thermalCam.add(tMount);

    const tArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 0.65, 16),
      whiteCasingMat
    );
    tArm.position.set(0, 0.25, 0.25);
    tArm.rotation.x = 0.5;
    thermalCam.add(tArm);

    // Twin Barrel Housing (Left: Thermal Germanium, Right: 4K Optical)
    const tBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.55, 0.85),
      whiteCasingMat
    );
    tBody.position.set(0, 0.5, 0.65);
    thermalCam.add(tBody);

    // Germanium Thermal Lens (Left)
    const tGermLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.18, 24),
      thermalLensMat
    );
    tGermLens.position.set(-0.25, 0.5, 1.08);
    thermalCam.add(tGermLens);

    // Optical 4K Zoom Lens (Right)
    const tOptLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.18, 24),
      lensGlassMat
    );
    tOptLens.position.set(0.25, 0.5, 1.08);
    thermalCam.add(tOptLens);

    // Fire Warning Red Strobe
    const tStrobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xff1100 })
    );
    tStrobe.position.set(0, 0.72, 1.05);
    thermalCam.add(tStrobe);

    thermalCam.position.set(4.8, 1.2, -0.6);
    thermalCam.rotation.set(0.25, -0.5, 0);
    thermalCam.scale.set(0.8, 0.8, 0.8);
    systemGroup.add(thermalCam);

    // =========================================================================
    // CAMERA 6: PHOTOELECTRIC SMOKE & HEAT FIRE DETECTOR (CEILING)
    // =========================================================================
    const smokeDetector = new THREE.Group();

    const sdBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.75, 0.08, 32),
      whiteCasingMat
    );
    sdBase.rotation.x = rotX90;
    smokeDetector.add(sdBase);

    const sdChamber = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.18, 32),
      whiteCasingMat
    );
    sdChamber.rotation.x = rotX90;
    sdChamber.position.z = 0.12;
    smokeDetector.add(sdChamber);

    const sdMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.63, 0.03, 8, 32),
      darkAlloyMat
    );
    sdMesh.position.z = 0.14;
    smokeDetector.add(sdMesh);

    const sdButton = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.05, 24),
      whiteCasingMat
    );
    sdButton.rotation.x = rotX90;
    sdButton.position.z = 0.22;
    smokeDetector.add(sdButton);

    const sdLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x00ff88 })
    );
    sdLed.position.set(0.34, 0, 0.21);
    smokeDetector.add(sdLed);

    smokeDetector.position.set(-2.4, 2.7, -0.4);
    smokeDetector.rotation.set(0.3, 0.2, 0);
    smokeDetector.scale.set(0.8, 0.8, 0.8);
    systemGroup.add(smokeDetector);

    // =========================================================================
    // LIGHTS SHOW: AMBER PATROL VOLUMETRIC BEAM (RIGHT SWEEP)
    // =========================================================================
    const amberBeamGeo = new THREE.ConeGeometry(2.8, 8.5, 32, 1, true);
    amberBeamGeo.translate(0, -4.25, 0);
    const amberBeamMat = new THREE.MeshBasicMaterial({
      color: 0xff9f1c,
      transparent: true,
      opacity: 0.032,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const amberScanBeam = new THREE.Mesh(amberBeamGeo, amberBeamMat);
    amberScanBeam.rotation.x = -rotX90;
    amberScanBeam.position.set(0, 0, 0.8);
    bulletBodyGroup.add(amberScanBeam);

    // Fine Rotating Focus Reticle around PTZ
    const hudReticle = new THREE.Group();
    const reticleRing = new THREE.Mesh(
      new THREE.RingGeometry(1.65, 1.68, 64),
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        transparent: true,
        opacity: 0.25,
        side: THREE.DoubleSide,
      })
    );
    hudReticle.add(reticleRing);
    hudReticle.position.set(-1.8, 0.7, 0.6);
    systemGroup.add(hudReticle);

    // 450 Atmospheric Optical Bokeh Particles
    const particleCount = 450;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 26;
      posArray[i + 1] = (Math.random() - 0.5) * 18;
      posArray[i + 2] = (Math.random() - 0.5) * 20;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x70d8ff,
      size: 0.048,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
    });
    const motes = new THREE.Points(particleGeo, particleMat);
    S.add(motes);

    S.add(systemGroup);

    // =========================================================================
    // INTERACTION & REAL-WORLD SURVEILLANCE PATROL & LIGHTS SHOW ANIMATION LOOP
    // =========================================================================
    let mx = 0, my = 0, sy = 0, t = 0, animId = null;

    const onMouseMove = (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      sy = window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
    };

    const onResize = () => {
      if (!R || !C) return;
      R.setSize(window.innerWidth, window.innerHeight, false);
      C.aspect = window.innerWidth / window.innerHeight;
      C.updateProjectionMatrix();
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    onResize();

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      systemGroup.position.set(0, 0, 0);
      R.render(S, C);
      return () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        R.dispose();
      };
    }

    let isRunning = true;
    const renderLoop = () => {
      if (!isRunning) return;
      animId = requestAnimationFrame(renderLoop);
      t += 0.016;

      const isMobile = window.innerWidth < 800;
      const targetX = isMobile ? 0 : Math.sin(sy * Math.PI * 2.5) * 1.6;
      const baseScale = isMobile ? 0.58 : 0.92;

      // Group smooth response to scroll
      systemGroup.position.x += (targetX - systemGroup.position.x) * 0.05;
      systemGroup.position.y = Math.sin(t * 0.85) * 0.08;
      systemGroup.scale.set(baseScale, baseScale, baseScale);

      // 1. PTZ GIMBAL: Stepper Motor Tracking to Mouse Cursor
      const targetAimX = mx * 0.45;
      const targetAimY = -my * 0.35;
      ptzGimbal.rotation.y += (targetAimX - ptzGimbal.rotation.y) * 0.055;
      ptzGimbal.rotation.x += (targetAimY - ptzGimbal.rotation.x) * 0.055;

      // 2. BULLET CAMERA: Stepped Patrol Movement
      const patrolCycle = Math.sin(t * 0.6);
      bulletBodyGroup.rotation.y = -0.3 + patrolCycle * 0.28;
      bulletBodyGroup.rotation.x = 0.15 + Math.cos(t * 0.4) * 0.06;

      // 3. SOLAR 4G CAMERA: Swaying Antenna & Alternating Police Strobe
      antL.rotation.x = Math.sin(t * 2) * 0.03;
      antR.rotation.x = Math.cos(t * 2.2) * 0.03;
      const strobeBlue = Math.sin(t * 8) > 0;
      policeStrobe.material.color.setRGB(strobeBlue ? 0.0 : 1.0, 0.1, strobeBlue ? 1.0 : 0.0);

      // 4. THERMAL CAMERA: Red Fire Warning Pulsing Strobe
      const thermalPulse = (Math.sin(t * 6) + 1) * 0.5;
      tStrobe.material.color.setRGB(thermalPulse > 0.6 ? 1.0 : 0.2, 0.0, 0.0);

      // 5. SMOKE DETECTOR: Green Supervisory Heartbeat Flash
      const flash = Math.sin(t * 1.5) > 0.92;
      sdLed.material.color.setRGB(0.0, flash ? 1.0 : 0.2, flash ? 0.4 : 0.1);

      // 6. PTZ Breathing Red Tally REC Light
      const recPulse = 0.4 + Math.sin(t * 4.5) * 0.6;
      ptzTally.material.color.setRGB(1.0 * recPulse, 0.0, 0.1 * recPulse);

      // 7. Fisheye status ring breathing glow
      feLedRing.material.opacity = 0.4 + Math.sin(t * 2) * 0.3;

      // 8. HUD Reticle subtle continuous rotation
      hudReticle.rotation.z = t * 0.06;

      // 9. Floating light motes gentle drift
      motes.rotation.y = t * 0.015;
      motes.rotation.x = Math.sin(t * 0.02) * 0.04;

      R.render(S, C);
    };

    renderLoop();

    const disposeNode = (node) => {
      if (!node) return;
      if (node.geometry) {
        node.geometry.dispose();
      }
      if (node.material) {
        if (Array.isArray(node.material)) {
          node.material.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        } else {
          if (node.material.map) node.material.map.dispose();
          node.material.dispose();
        }
      }
    };

    const disposeScene = (scene) => {
      if (!scene) return;
      scene.traverse(disposeNode);
    };

    return () => {
      isRunning = false;
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (R) {
        if (R.domElement) {
          R.domElement.removeEventListener("webglcontextlost", handleContextLost);
          if (R.domElement.parentNode) {
            R.domElement.parentNode.removeChild(R.domElement);
          }
        }
        disposeScene(S);
        R.dispose();
      }
    };
  }, []);

  if (!webglSupported) return null;

  return (
    <div
      ref={mountRef}
      id="gl"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
