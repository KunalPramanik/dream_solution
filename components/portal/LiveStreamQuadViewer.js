"use client";

import React, { useState, useEffect } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";
import { Play, Video } from "lucide-react";

export default function LiveStreamQuadViewer({ user }) {
  const [streams, setStreams] = useState([]);
  const [gridMode, setGridMode] = useState("2x2"); // "1x1" | "2x2" | "4x4"
  const [focusedStream, setFocusedStream] = useState(null);
  const [currentTime, setCurrentTime] = useState("");
  const [error, setError] = useState("");

  const reloadStreams = async () => {
    try {
      setError("");
      const res = await portalFetch("/api/v1/authority/streams");
      setStreams(res.streams || []);
    } catch (e) {
      setError(e.message || "Failed to load surveillance streams.");
    }
  };

  useEffect(() => {
    reloadStreams();
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-IN", { hour12: false }) + "." + String(now.getMilliseconds()).padStart(3, "0")
      );
    }, 100);
    return () => clearInterval(timer);
  }, [user]);

  const gridClass =
    gridMode === "1x1"
      ? "grid-cols-1"
      : gridMode === "2x2"
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-2 sm:grid-cols-4";

  return (
    <div className="space-y-6">
      {/* Top Header & Layout Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
            <h2 className="text-lg font-bold text-white">Live Surveillance CCTV Matrix</h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
              RTSP / HLS GATEWAY
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Multi-channel surveillance matrix with timecode HUD, telemetry, and [DEMO] labeling on simulated feeds.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Layout:</span>
          {["1x1", "2x2", "4x4"].map((mode) => (
            <button
              key={mode}
              onClick={() => setGridMode(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                gridMode === mode ? "bg-rose-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Camera Grid View */}
      {streams.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400 text-xl">
            <Video size={20} aria-hidden="true" />
          </div>
          <h3 className="text-sm font-bold text-white">No Active Camera Streams Registered</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            No live camera feeds have been installed or verified for this jurisdiction. Install and scan cameras in the
            Deployments Manifest to register live feeds.
          </p>
        </div>
      ) : (
        <div className={`grid ${gridClass} gap-4`}>
          {streams.map((s, idx) => (
            <div
              key={s.streamId}
              onClick={() => setFocusedStream(s)}
              className="ds-feed-card group relative bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl cursor-pointer hover:border-rose-500/80 transition"
            >
              {/* Video Surface Container */}
              <div
                className="ds-feed-surface bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center relative"
                style={{ width: "100%", aspectRatio: "16 / 9", height: "auto", minHeight: 0, maxHeight: "none" }}
              >
                {/* Center Crosshair Target */}
                <div className="ds-feed-crosshair w-8 h-8 border border-white/20 rounded-full flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-rose-500 rounded-full"></div>
                </div>

                {/* Top Overlay HUD: [DEMO] tag + Channel + Connection */}
                <div className="ds-feed-hud ds-feed-hud-top font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="ds-feed-tag px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold tracking-wider">
                      {s.tag || "[DEMO]"}
                    </span>
                    <span className="ds-feed-chip px-1.5 py-0.5 rounded bg-black/70 text-slate-200">
                      CH-0{s.channelNumber}
                    </span>
                  </div>

                  <span className="ds-feed-chip ds-feed-chip-live px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-800 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    {s.connectionStatus}
                  </span>
                </div>

                {/* Bottom Overlay HUD: Venue, Timecode & Telemetry */}
                <div className="ds-feed-hud ds-feed-hud-bottom font-mono">
                  <div className="ds-feed-hud-text">
                    <div className="ds-feed-venue text-white font-bold drop-shadow">{s.venueName}</div>
                    <div className="ds-feed-meta text-slate-400 text-[9px] drop-shadow">
                      {s.district} • Cam: {s.cameraSerial}
                    </div>
                  </div>

                  <div className="ds-feed-hud-text text-right">
                    <div className="ds-feed-timecode text-amber-400 font-bold drop-shadow">
                      {currentTime || "00:00:00.000"}
                    </div>
                    <div className="ds-feed-meta text-slate-400 text-[9px] drop-shadow">
                      {s.resolution} • {s.fps}fps • {s.bitrateKbps}kbps
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Focus Drawer Modal */}
      {focusedStream && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-4xl w-full shadow-2xl text-xs space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-rose-600 text-white font-bold font-mono rounded text-[10px]">
                  {focusedStream.tag || "[DEMO]"}
                </span>
                <h3 className="text-sm font-bold text-white">
                  {focusedStream.venueName} (Channel 0{focusedStream.channelNumber})
                </h3>
              </div>
              <button onClick={() => setFocusedStream(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            {/* Large Stream View */}
            <div
              className="ds-feed-surface ds-feed-focus bg-black rounded-xl border border-slate-700 relative flex items-center justify-center overflow-hidden"
              style={{ width: "100%", aspectRatio: "16 / 9", height: "auto", minHeight: 0, maxHeight: "none" }}
            >
              <div className="text-center space-y-2">
                <div className="w-16 h-16 rounded-full border-2 border-rose-500/50 flex items-center justify-center mx-auto text-rose-500">
                  <Play size={16} fill="currentColor" aria-hidden="true" />
                </div>
                <div className="text-slate-300 font-mono text-xs">{focusedStream.streamUrl}</div>
                <div className="text-[10px] text-slate-500">Live HLS/WebRTC RTSP Proxy Engine Active</div>
              </div>

              {/* Running HUD */}
              <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end font-mono text-xs text-white drop-shadow">
                <div>
                  <div className="font-bold">{focusedStream.venueName}</div>
                  <div className="text-[10px] text-slate-300">Codec: {focusedStream.codec}</div>
                </div>
                <div className="text-right">
                  <div className="text-amber-400 font-bold">{currentTime}</div>
                  <div className="text-[10px] text-emerald-400">
                    FPS: {focusedStream.fps} • Bitrate: {focusedStream.bitrateKbps} Kbps
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setFocusedStream(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs font-semibold"
              >
                Close Fullscreen Focus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
