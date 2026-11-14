"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Icons } from "./UI";

const FEEDS = [
  {
    id: "election",
    name: "Election Webcasting",
    cam: "CAM 01 [PTZ-LIVE]",
    imgSrc: "/feeds/feed_election.jpg",
    location: "Polling Booth #142 (Kasthasali FP School, Purba Bardhaman)",
    type: "Election Webcasting Demonstration Stream",
    resolution: "1920x1080 Full HD @ 25 FPS",
    bitrate: "2048 Kbps H.265 Encrypted",
    status: "LIVE WEBCAST ACTIVE [DEMO]",
    telemetry: "Voters Processed: 428 | Queue: Normal | Power: UPS Online",
    accent: "#00e5ff",
    badge: "ELECTION DEMO",
  },
  {
    id: "naka",
    name: "Highway Naka Checking",
    cam: "CAM 02 [ANPR-IR]",
    imgSrc: "/feeds/feed_naka.jpg",
    location: "NH-34 Inter-District Police Checkpoint",
    type: "Police Barricade & ANPR Number Plate Scan",
    resolution: "2560x1440 2K Quad HD @ 30 FPS",
    bitrate: "3500 Kbps Smart IR Night Vision",
    status: "ANPR RECOGNITION ACTIVE",
    telemetry: "Plate Scanned: WB-42-B-9102 | Speed: 22 KM/H | Barricade: Open",
    accent: "#ff3b4e",
    badge: "POLICE NAKA",
  },
  {
    id: "exam",
    name: "Board Examination Hall",
    cam: "CAM 03 [ANTI-CHEAT]",
    imgSrc: "/feeds/feed_exam.jpg",
    location: "District High School Examination Hall 3B",
    type: "WBBSE / WBCHSE Board Anti-Malpractice Coverage",
    resolution: "2592x1944 5MP Super HD @ 25 FPS",
    bitrate: "2800 Kbps Audio-Video Sync",
    status: "ZERO BLIND-SPOT COMPLIANCE",
    telemetry: "Candidate Desks: 48/48 In View | Invigilators: 2 Present | Audio: Quiet",
    accent: "#00ff88",
    badge: "EXAM WEBCAST",
  },
  {
    id: "puja",
    name: "Durga Puja Mega Pandal",
    cam: "CAM 04 [CROWD-PTZ]",
    imgSrc: "/feeds/feed_puja.jpg",
    location: "Purbasthali Sarbojonin Main Sanctum & Entry Gate",
    type: "Public Gathering & Crowd Management Matrix",
    resolution: "3840x2160 4K Ultra HD @ 30 FPS",
    bitrate: "5500 Kbps Ultra-Low Latency",
    status: "CROWD FLOW NORMAL (42% DENSITY)",
    telemetry: "Entry Gate Flow: 140/min | Exit Gate: Clear | Fire Lane: Unobstructed",
    accent: "#ffaa00",
    badge: "PUJA SURVEILLANCE",
  },
  {
    id: "factory",
    name: "Factory & Rice Mill Yard",
    cam: "CAM 05 [PERIMETER]",
    imgSrc: "/feeds/feed_factory.jpg",
    location: "Industrial Rice Mill Complex Weighbridge",
    type: "Heavy Vehicle & Boundary Perimeter Security",
    resolution: "2560x1440 2K Night Vision (80m IR)",
    bitrate: "2400 Kbps Continuous Local Archive",
    status: "TRIPWIRE PERIMETER SECURE",
    telemetry: "Gross Weight: 26,450 KG | Truck ID: WB-41-E-7810 | Bay: Loaded",
    accent: "#00e5ff",
    badge: "FACTORY PERIMETER",
  },
  {
    id: "vault",
    name: "Bank Currency Chest & Vault",
    cam: "CAM 06 [VAULT-4K]",
    imgSrc: "/feeds/feed_exam.jpg",
    location: "Commercial Bank Strong Room, Kalna Branch",
    type: "Dual-Sensor 4K Ultra HD & Heat Signature",
    resolution: "3840x2160 4K UHD @ 30 FPS",
    bitrate: "6000 Kbps Encrypted Air-Gap Link",
    status: "DUAL-KEY TIMELOCK SECURE",
    telemetry: "Vault Door: Bolted | Dual-Key Auth: Verified | Ambient Temp: 21.4°C",
    accent: "#ff9f1c",
    badge: "BANK VAULT",
  },
  {
    id: "toll",
    name: "Expressway ANPR Toll Barrier",
    cam: "CAM 07 [TOLL-ANPR]",
    imgSrc: "/feeds/feed_naka.jpg",
    location: "Burdwan Expressway Fast-Track Toll Plaza",
    type: "High-Speed ANPR & Optical Gate Trigger",
    resolution: "2560x1440 2K @ 60 FPS Low-Light Shutter",
    bitrate: "4200 Kbps AI Edge Processed",
    status: "AUTOMATIC BARRIER RELEASE ACTIVE",
    telemetry: "FASTag: NETC-88214 | Class: Commercial 6-Axle | Gate: Auto-Pass",
    accent: "#00ff88",
    badge: "SMART TOLL",
  },
];

export default function LiveSurveillanceMatrix() {
  const [activeFeedIdx, setActiveFeedIdx] = useState(0);
  const [isQuadView, setIsQuadView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTimecode, setCurrentTimecode] = useState("");
  const [loopProgress, setLoopProgress] = useState(0);
  const [snapshotMsg, setSnapshotMsg] = useState("");

  const canvasRef = useRef(null);
  const quadCanvasRefs = useRef([]);
  const feedImagesRef = useRef({});

  const activeFeed = FEEDS[activeFeedIdx];

  // Preload all 5 photorealistic AI-generated surveillance images into memory
  useEffect(() => {
    FEEDS.forEach((f) => {
      const img = new Image();
      img.src = f.imgSrc;
      feedImagesRef.current[f.id] = img;
    });
  }, []);

  // Live timecode ticker with millisecond precision
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const pad = (n, len = 2) => String(n).padStart(len, "0");
      const dStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
      const tStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(
        Math.floor(now.getMilliseconds() / 10)
      )}`;
      setCurrentTimecode(`${dStr} ${tStr}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 40);
    return () => clearInterval(timer);
  }, []);

  // 15-second video loop progress timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setLoopProgress((prev) => {
        const next = prev + (40 / 15000) * 100;
        return next >= 100 ? 0 : next;
      });
    }, 40);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Video render loop
  useEffect(() => {
    let animId;
    let t = 0;

    const render = () => {
      t += 0.035;

      // Draw Main Canvas if in single view
      if (!isQuadView && canvasRef.current) {
        const cv = canvasRef.current;
        const ctx = cv.getContext("2d");
        drawFeedScene(ctx, cv.width, cv.height, activeFeedIdx, t, currentTimecode, feedImagesRef.current);
      }

      // Draw Quad Canvases if in quad view
      if (isQuadView) {
        for (let i = 0; i < 4; i++) {
          const cv = quadCanvasRefs.current[i];
          if (cv) {
            const ctx = cv.getContext("2d");
            drawFeedScene(ctx, cv.width, cv.height, i, t, currentTimecode, feedImagesRef.current, true);
          }
        }
      }

      if (isPlaying) {
        animId = requestAnimationFrame(render);
      }
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [activeFeedIdx, isQuadView, isPlaying, currentTimecode]);

  // Capture Snapshot function
  const handleSnapshot = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    try {
      const link = document.createElement("a");
      link.download = `DreamSolutions_CCTV_${activeFeed.id}_${Date.now()}.png`;
      link.href = cv.toDataURL("image/png");
      link.click();
      setSnapshotMsg("✓ High-resolution surveillance snapshot downloaded");
      setTimeout(() => setSnapshotMsg(""), 3500);
    } catch {
      setSnapshotMsg("Snapshot ready in viewer");
    }
  };

  return (
    <div className="hud" style={{ padding: "24px 20px", marginTop: 24 }}>
      {/* Control Room Top Telemetry Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          borderBottom: "1px solid var(--line)",
          paddingBottom: 16,
          marginBottom: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "rgba(255, 59, 78, 0.15)",
              color: "var(--r)",
              border: "1px solid var(--r)",
              padding: "4px 10px",
              borderRadius: 3,
              fontSize: 12,
              fontWeight: 700,
              fontFamily: "ui-monospace, monospace",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "var(--r)",
                animation: isPlaying ? "bl 1s infinite" : "none",
              }}
            />
            {isPlaying ? "LIVE FEED ACTIVE" : "FEED PAUSED"}
          </span>
          <span className="mono" style={{ fontSize: 13, color: "var(--fg)" }}>
            {currentTimecode}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {/* Quad Screen Matrix Toggle */}
          <button
            type="button"
            onClick={() => setIsQuadView(!isQuadView)}
            className={`btn o ${isQuadView ? "active-pill" : ""}`}
            style={{
              padding: "6px 14px",
              fontSize: 12,
              minHeight: 36,
              fontWeight: 700,
            }}
          >
            {isQuadView ? "Single Focus View (1x1)" : "4-Channel Quad Matrix (2x2)"}
          </button>

          {/* Play / Pause Toggle */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="btn o"
            style={{ padding: "6px 14px", fontSize: 12, minHeight: 36 }}
          >
            {isPlaying ? "Pause Stream" : "Resume Stream"}
          </button>

          {/* Snapshot Button */}
          <button
            type="button"
            onClick={handleSnapshot}
            className="btn o"
            style={{ padding: "6px 14px", fontSize: 12, minHeight: 36 }}
            title="Download watermarked evidence snapshot"
          >
            Capture Still
          </button>
        </div>
      </div>

      {snapshotMsg && (
        <div
          style={{
            background: "rgba(0, 255, 136, 0.15)",
            border: "1px solid var(--color-matrix-green, #00ff88)",
            color: "var(--color-matrix-green, #00ff88)",
            padding: "8px 14px",
            borderRadius: 4,
            fontSize: 13,
            marginBottom: 14,
            fontFamily: "ui-monospace, monospace",
          }}
        >
          {snapshotMsg}
        </div>
      )}

      {/* Feed Selection Tabs */}
      {!isQuadView && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 16,
          }}
        >
          {FEEDS.map((f, idx) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFeedIdx(idx)}
              style={{
                background:
                  activeFeedIdx === idx
                    ? "var(--a)"
                    : "rgba(0, 229, 255, 0.05)",
                color: activeFeedIdx === idx ? "#001018" : "var(--fg)",
                border: "1px solid",
                borderColor: activeFeedIdx === idx ? "var(--a)" : "var(--line)",
                padding: "8px 14px",
                borderRadius: 4,
                cursor: "pointer",
                fontSize: 12,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                transition: "all 0.15s ease",
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: activeFeedIdx === idx ? "#001018" : f.accent,
                }}
              />
              {f.name}
            </button>
          ))}
        </div>
      )}

      {/* Video / Canvas Screen Container */}
      <div
        style={{
          position: "relative",
          background: "#02070d",
          borderRadius: 6,
          overflow: "hidden",
          border: "1px solid rgba(0, 229, 255, 0.25)",
          boxShadow: "0 14px 40px rgba(0, 0, 0, 0.75)",
        }}
      >
        {/* Prominent [DEMO] Watermark Banner */}
        <div
          style={{
            position: "absolute",
            top: 10,
            right: 12,
            background: "rgba(255, 176, 32, 0.92)",
            color: "#0a0e14",
            fontWeight: 900,
            fontSize: 10,
            fontFamily: "ui-monospace, monospace",
            letterSpacing: "0.08em",
            padding: "3px 8px",
            borderRadius: 4,
            zIndex: 10,
            boxShadow: "0 2px 8px rgba(0,0,0,0.5)",
          }}
        >
          [DEMO FEED]
        </div>
        {/* SINGLE CAMERA VIEW */}
        {!isQuadView && (
          <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9" }}>
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              style={{
                width: "100%",
                height: "100%",
                display: "block",
                objectFit: "contain",
              }}
            />

            {/* Overlaid 15-second video loop progress indicator */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                height: 3,
                width: `${loopProgress}%`,
                background: "var(--a)",
                boxShadow: "0 0 10px var(--a)",
                transition: "width 0.04s linear",
              }}
            />
          </div>
        )}

        {/* 4-CHANNEL QUAD MATRIX VIEW (2x2 GRID) */}
        {isQuadView && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gridTemplateRows: "1fr 1fr",
              gap: 2,
              background: "#000",
              aspectRatio: "16 / 9",
            }}
          >
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={FEEDS[idx].id}
                style={{ position: "relative", width: "100%", height: "100%" }}
              >
                <canvas
                  ref={(el) => (quadCanvasRefs.current[idx] = el)}
                  width={640}
                  height={360}
                  style={{ width: "100%", height: "100%", display: "block" }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Telemetry & Technical Feed Details */}
      <div
        style={{
          marginTop: 18,
          background: "rgba(0, 229, 255, 0.03)",
          border: "1px solid var(--line)",
          padding: 16,
          borderRadius: 6,
          fontSize: 13,
          lineHeight: 1.6,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 14,
          }}
        >
          <div>
            <span style={{ color: "var(--mut)", display: "block", fontSize: 11 }}>
              ACTIVE CAMERA &amp; TYPE
            </span>
            <b style={{ color: "var(--a)" }}>{activeFeed.cam}</b>
            <div style={{ color: "var(--fg)", fontSize: 12 }}>{activeFeed.type}</div>
          </div>

          <div>
            <span style={{ color: "var(--mut)", display: "block", fontSize: 11 }}>
              OPERATIONAL LOCATION
            </span>
            <b style={{ color: "var(--fg)" }}>{activeFeed.location}</b>
          </div>

          <div>
            <span style={{ color: "var(--mut)", display: "block", fontSize: 11 }}>
              STREAM RESOLUTION &amp; ENCRYPTION
            </span>
            <span className="mono" style={{ color: "var(--b)", fontSize: 12 }}>
              {activeFeed.resolution} • {activeFeed.bitrate}
            </span>
          </div>

          <div>
            <span style={{ color: "var(--mut)", display: "block", fontSize: 11 }}>
              SYSTEM TELEMETRY
            </span>
            <span className="mono" style={{ color: "var(--color-matrix-green, #00ff88)", fontSize: 12 }}>
              ● {activeFeed.status}
            </span>
            <div style={{ color: "var(--mut)", fontSize: 11 }}>{activeFeed.telemetry}</div>
          </div>
        </div>

        <div
          style={{
            marginTop: 14,
            paddingTop: 12,
            borderTop: "1px solid rgba(255, 255, 255, 0.06)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
          }}
        >
          <span style={{ color: "var(--mut)", fontSize: 12 }}>
            Simulated 15-second real-life CCTV feeds across polling booths, highway police nakas, board examination halls, festival puja pandals, and industrial complexes.
          </span>
          <Link
            className="btn"
            href={`/packages?service=${activeFeed.id}&scale=Bulk&mode=Rent`}
            style={{ fontSize: 12, minHeight: 36, padding: "6px 14px" }}
          >
            Configure This Setup →
          </Link>
        </div>
      </div>
    </div>
  );
}

// =========================================================================
// CANVAS SCENE RENDERER: Renders AI-generated video frames with dynamic motion
// =========================================================================
function drawFeedScene(ctx, W, H, feedIdx, t, timecode, feedImages, isMini = false) {
  const feed = FEEDS[feedIdx];
  const bgImg = feedImages ? feedImages[feed.id] : null;

  // Clear background
  ctx.fillStyle = "#02060d";
  ctx.fillRect(0, 0, W, H);

  // 1. Draw Real Photorealistic AI-Generated Surveillance Image Frame with dynamic motion
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    // Subtle realistic surveillance video pan, tilt & digital zoom (15-second oscillation)
    const panX = Math.sin(t * 0.2) * (isMini ? 8 : 22);
    const panY = Math.cos(t * 0.18) * (isMini ? 5 : 14);
    const zoom = 1.05 + Math.sin(t * 0.12) * 0.035;

    const drawW = W * zoom;
    const drawH = H * zoom;
    const drawX = (W - drawW) / 2 + panX;
    const drawY = (H - drawH) / 2 + panY;

    ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);

    // Subtle atmospheric CCTV color grading
    if (feed.id === "naka") {
      // Night IR green/blue tint
      ctx.fillStyle = "rgba(0, 30, 20, 0.12)";
      ctx.fillRect(0, 0, W, H);
    } else if (feed.id === "puja") {
      // Warm festival lighting bloom
      ctx.fillStyle = "rgba(255, 120, 0, 0.06)";
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    // Fallback procedural background while image is caching
    ctx.fillStyle = "#0a131c";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(0, 229, 255, 0.05)";
    ctx.fillRect(W * 0.1, H * 0.2, W * 0.8, H * 0.6);
  }

  // 2. Realistic CCTV Sensor Scanlines & Edge Vignette
  const scanStep = isMini ? 4 : 3;
  ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
  for (let y = 0; y < H; y += scanStep) {
    ctx.fillRect(0, y, W, 1);
  }

  // Radial optical lens vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 0.85);
  vig.addColorStop(0, "rgba(0, 0, 0, 0)");
  vig.addColorStop(1, "rgba(0, 0, 0, 0.45)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // 3. Dynamic Real-Time AI Detection & Surveillance Bounding Boxes
  if (feed.id === "election") {
    // Tracking voter entering / standing
    const vx = W * 0.38 + Math.sin(t * 0.6) * 15;
    const vy = H * 0.42;
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = isMini ? 1.5 : 2;
    ctx.strokeRect(vx, vy, isMini ? 40 : 80, isMini ? 90 : 180);
    ctx.fillStyle = "#00e5ff";
    ctx.font = `bold ${isMini ? 7 : 11}px monospace`;
    ctx.fillText("VOTER #104 [VERIFIED]", vx, vy - 6);

    // Ballot box cubicle zone
    ctx.strokeStyle = "rgba(255, 170, 0, 0.7)";
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(W * 0.7, H * 0.35, isMini ? 60 : 140, isMini ? 90 : 200);
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffaa00";
    ctx.fillText("VOTING COMPARTMENT [SHIELDED]", W * 0.7, H * 0.33);

    // ECI Live Webcasting watermark
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    ctx.font = `bold ${isMini ? 12 : 24}px sans-serif`;
    ctx.fillText("ECI SECURE STREAM - PURBA BARDHAMAN", W * 0.08, H * 0.88);
  } else if (feed.id === "naka") {
    // ANPR Vehicle Number Plate Detection Target Box
    const cx = W * 0.42 + Math.sin(t * 0.5) * 18;
    const cy = H * 0.58;
    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = isMini ? 1.5 : 2.5;
    ctx.strokeRect(cx, cy, isMini ? 65 : 140, isMini ? 35 : 70);
    ctx.fillStyle = "#00ff88";
    ctx.font = `bold ${isMini ? 8 : 12}px monospace`;
    ctx.fillText("ANPR: WB-42-B-9102 [PASS]", cx, cy - 8);

    // Radar speed overlay
    ctx.fillStyle = "#ffcc00";
    ctx.fillText("SPEED: 22 KM/H [NORMAL]", cx, cy + (isMini ? 45 : 90));

    // Police Barricade Line indicator
    ctx.strokeStyle = "rgba(255, 59, 78, 0.8)";
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(W * 0.15, H * 0.72);
    ctx.lineTo(W * 0.85, H * 0.72);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ff3b4e";
    ctx.font = `${isMini ? 7 : 10}px monospace`;
    ctx.fillText("NAKA BARRICADE LINE", W * 0.15, H * 0.70);

    // Flashing Police Beacon Reflection (Blue & Red)
    const strobe = Math.sin(t * 10) > 0;
    ctx.fillStyle = strobe ? "rgba(255, 0, 0, 0.08)" : "rgba(0, 100, 255, 0.08)";
    ctx.fillRect(0, 0, W, H);
  } else if (feed.id === "exam") {
    // Anti-Cheating Candidate Desk Matrix
    ctx.strokeStyle = "rgba(0, 229, 255, 0.5)";
    ctx.lineWidth = 1;
    ctx.strokeRect(W * 0.12, H * 0.32, W * 0.76, H * 0.58);

    // Invigilator tracking box
    const ix = W * 0.46 + Math.sin(t * 0.4) * (W * 0.15);
    const iy = H * 0.38;
    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ix, iy, isMini ? 35 : 70, isMini ? 75 : 150);
    ctx.fillStyle = "#00ff88";
    ctx.font = `bold ${isMini ? 7 : 10}px monospace`;
    ctx.fillText("INVIGILATOR #02 [PATROL]", ix, iy - 6);

    ctx.fillStyle = "#00e5ff";
    ctx.fillText("ZERO BLIND-SPOT COMPLIANCE: 48/48 IN VIEW", W * 0.14, H * 0.30);
  } else if (feed.id === "puja") {
    // Crowd flow density heatmap overlay
    ctx.strokeStyle = "#ffaa00";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(W * 0.25, H * 0.48, W * 0.5, H * 0.4);
    ctx.fillStyle = "#ffaa00";
    ctx.font = `bold ${isMini ? 7 : 11}px monospace`;
    ctx.fillText("CROWD FLOW: 140/MIN (DENSITY: 42% NORMAL)", W * 0.27, H * 0.46);

    // Emergency Fire Lane Box
    ctx.strokeStyle = "#00ff88";
    ctx.strokeRect(W * 0.78, H * 0.52, isMini ? 50 : 110, isMini ? 80 : 160);
    ctx.fillStyle = "#00ff88";
    ctx.fillText("FIRE LANE: CLEAR", W * 0.78, H * 0.50);
  } else if (feed.id === "vault") {
    // Bank Strong Room Safe Door Tracking
    ctx.strokeStyle = "#ffaa00";
    ctx.lineWidth = 2;
    ctx.strokeRect(W * 0.32, H * 0.28, isMini ? 120 : 260, isMini ? 110 : 230);
    ctx.fillStyle = "#ffaa00";
    ctx.font = `bold ${isMini ? 8 : 12}px monospace`;
    ctx.fillText("CURRENCY CHEST TIME-LOCK #01 [SECURE]", W * 0.33, H * 0.26);

    // Thermal Signature Readout
    ctx.fillStyle = "#00ff88";
    ctx.fillText("THERMAL: 21.4°C (NO HUMAN PRESENCE)", W * 0.33, H * 0.68);

    // Vibration Seismic Sensor Status
    ctx.fillStyle = "#00e5ff";
    ctx.fillText("SEISMIC VIBRATION: 0.02 G (NORMAL)", W * 0.33, H * 0.73);
  } else if (feed.id === "toll") {
    // Expressway ANPR Plate Box
    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 2;
    ctx.strokeRect(W * 0.36, H * 0.44, isMini ? 110 : 240, isMini ? 40 : 80);
    ctx.fillStyle = "#00ff88";
    ctx.font = `bold ${isMini ? 8 : 12}px monospace`;
    ctx.fillText("FASTag: NETC-88214 [CONFIRMED]", W * 0.37, H * 0.42);

    // Automatic Barrier Gate Status
    ctx.fillStyle = "#00e5ff";
    ctx.fillText("AUTOMATIC BOOM BARRIER: RELEASED", W * 0.37, H * 0.58);
  } else {
    // Factory weighbridge & truck tracking
    ctx.strokeStyle = "#00ff88";
    ctx.lineWidth = 2;
    ctx.strokeRect(W * 0.25, H * 0.42, isMini ? 120 : 280, isMini ? 70 : 150);
    ctx.fillStyle = "#00ff88";
    ctx.font = `bold ${isMini ? 8 : 12}px monospace`;
    ctx.fillText("TRUCK: WB-41-E-7810 | GROSS: 26,450 KG", W * 0.26, H * 0.40);

    // Virtual Perimeter Tripwire Line
    ctx.strokeStyle = "rgba(0, 229, 255, 0.75)";
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(W * 0.05, H * 0.88);
    ctx.lineTo(W * 0.95, H * 0.88);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#00e5ff";
    ctx.font = `${isMini ? 7 : 10}px monospace`;
    ctx.fillText("PERIMETER TRIPWIRE 01 - SECURE", W * 0.08, H * 0.86);
  }

  // 4. COMMON CCTV TELEMETRY OVERLAYS
  // Blinking REC tally top left
  ctx.fillStyle = "#ff3b4e";
  ctx.beginPath();
  ctx.arc(isMini ? 16 : 28, isMini ? 16 : 28, isMini ? 4 : 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${isMini ? 8 : 13}px monospace`;
  ctx.fillText("REC", isMini ? 24 : 40, isMini ? 19 : 33);

  // Camera ID & Resolution top left
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  ctx.font = `${isMini ? 8 : 12}px monospace`;
  ctx.fillText(feed.cam, isMini ? 58 : 95, isMini ? 19 : 33);

  // Timecode top right
  ctx.fillStyle = "rgba(255, 255, 255, 0.98)";
  ctx.font = `${isMini ? 8 : 13}px monospace`;
  const timeText = timecode || "2026-10-31 16:50:00";
  const tWidth = ctx.measureText(timeText).width;
  ctx.fillText(timeText, W - tWidth - (isMini ? 10 : 20), isMini ? 19 : 33);

  // Location watermark bottom left
  ctx.fillStyle = "rgba(0, 229, 255, 0.9)";
  ctx.font = `${isMini ? 7 : 11}px monospace`;
  ctx.fillText(`LOCATION: ${feed.location}`, isMini ? 12 : 20, H - (isMini ? 12 : 18));

  // Center optical focus reticle
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = 1;
  const cx = W * 0.5;
  const cy = H * 0.5;
  const retLen = isMini ? 8 : 16;
  ctx.beginPath();
  ctx.moveTo(cx - retLen, cy);
  ctx.lineTo(cx + retLen, cy);
  ctx.moveTo(cx, cy - retLen);
  ctx.lineTo(cx, cy + retLen);
  ctx.stroke();
}
