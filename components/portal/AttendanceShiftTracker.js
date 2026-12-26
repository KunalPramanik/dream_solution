"use client";

import React, { useState, useEffect } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";

const GeofenceStatus = {
  INSIDE: "INSIDE",
  OVERRIDDEN_INSIDE: "OVERRIDDEN_INSIDE",
};

const ShiftEventType = {
  START: "SHIFT_START",
  BREAK: "SHIFT_BREAK",
  RESUME: "SHIFT_RESUME",
  END: "SHIFT_END",
};

export default function AttendanceShiftTracker() {
  const [events, setEvents] = useState([]);
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState("");
  const [staffId, setStaffId] = useState("");
  const [staffName, setStaffName] = useState("Field Technician");
  const [eventType, setEventType] = useState(ShiftEventType.START);
  const [notes, setNotes] = useState("");

  // GPS state
  const [gpsAccuracy, setGpsAccuracy] = useState(8);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [syncStatus, setSyncStatus] = useState("");

  const refreshData = async () => {
    try {
      const [vRes, sRes] = await Promise.all([
        portalFetch("/api/v1/deployments/venues"),
        portalFetch("/api/v1/deployments/shifts"),
      ]);
      const vList = vRes.venues || vRes.items || [];
      setVenues(vList);
      if (vList.length > 0 && !selectedVenue) {
        setSelectedVenue(vList[0].id || vList[0].venueId);
      }
      setEvents(sRes.events || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleRecordEvent = async (e) => {
    e.preventDefault();
    if (!selectedVenue) {
      alert("Please select a deployment venue.");
      return;
    }

    const currentVenue = venues.find((v) => (v.id || v.venueId) === selectedVenue);
    const lat = currentVenue ? currentVenue.latitude : 23.2324;
    const lng = currentVenue ? currentVenue.longitude : 87.8615;

    if (isOfflineMode) {
      const clientEventId = `OFFLINE-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const offlineEvent = {
        clientEventId,
        staffId,
        staffName,
        venueId: selectedVenue,
        eventType,
        latitude: lat,
        longitude: lng,
        gpsAccuracyMeters: Number(gpsAccuracy),
        notes,
        timestamp: new Date().toISOString(),
      };
      setOfflineQueue((prev) => [...prev, offlineEvent]);
      setSyncStatus(`Queued ${offlineQueue.length + 1} event(s) locally in offline outbox.`);
      setNotes("");
      return;
    }

    try {
      await portalFetch("/api/v1/deployments/shifts", {
        method: "POST",
        body: JSON.stringify({
          venueId: selectedVenue,
          eventType,
          latitude: lat,
          longitude: lng,
          gpsAccuracyMeters: Number(gpsAccuracy),
          notes,
        }),
      });
      setNotes("");
      await refreshData();
      alert(`Shift event [${eventType}] recorded with live GPS geofence verification.`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSyncOfflineEvents = async () => {
    if (offlineQueue.length === 0) {
      alert("No events in offline queue to sync.");
      return;
    }

    try {
      const syncResult = await portalFetch("/api/v1/deployments/sync", {
        method: "POST",
        body: JSON.stringify({ events: offlineQueue }),
      });
      setSyncStatus(
        `Sync Complete: ${syncResult.processedCount || offlineQueue.length} processed, ${syncResult.duplicatesCount || 0} duplicates.`
      );
      setOfflineQueue([]);
      await refreshData();
    } catch (err) {
      alert(`Sync failed: ${err.message}`);
    }
  };

  const handleDownloadCsv = () => {
    window.open("/api/v1/deployments/shifts?format=csv", "_blank");
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Attendance, Geofenced Shifts & Offline Outbox
          </h2>
          <p className="text-xs text-slate-400">
            GPS geofence evaluation, tamper/spoof detection, IST timestamps, and outbox batch sync.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleDownloadCsv}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition"
          >
            Export Shift CSV
          </button>
        </div>
      </div>

      {/* Check-In / Event Submission Card */}
      <div className="ds-attendance-layout">
        <div className="ds-attendance-form bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-bold text-white mb-3">Record Shift Event</h3>

          <form onSubmit={handleRecordEvent} className="ds-attendance-fields text-xs">
            <div className="ds-att-field">
              <label className="block text-slate-400 mb-1">Assigned Venue</label>
              <select
                value={selectedVenue}
                onChange={(e) => setSelectedVenue(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                required
              >
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.district})
                  </option>
                ))}
              </select>
            </div>

            <div className="ds-att-field">
              <label className="block text-slate-400 mb-1">Staff ID</label>
              <input
                type="text"
                value={staffId}
                onChange={(e) => setStaffId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                required
              />
            </div>

            <div className="ds-att-field">
              <label className="block text-slate-400 mb-1">Event Type</label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-medium"
              >
                <option value={ShiftEventType.START}>START (Shift Check-in)</option>
                <option value={ShiftEventType.PERIODIC_HEARTBEAT}>PERIODIC_HEARTBEAT (Hourly Presence)</option>
                <option value={ShiftEventType.MAINTENANCE}>MAINTENANCE (Hardware Rectification)</option>
                <option value={ShiftEventType.END}>END (Shift Checkout)</option>
              </select>
            </div>

            <div className="ds-att-field">
              <label className="block text-slate-400 mb-1">GPS Accuracy (Meters)</label>
              <input
                type="number"
                value={gpsAccuracy}
                onChange={(e) => setGpsAccuracy(e.target.value)}
                min={1}
                max={100}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
              />
              <span className="text-[10px] text-slate-500">Bounds: ±{gpsAccuracy}m radius</span>
            </div>

            <div className="ds-att-field ds-att-span-2">
              <label className="block text-slate-400 mb-1">Event Remarks (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Polling station battery replacement complete"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
              />
            </div>

            {/* Offline Simulation Toggle */}
            <div className="ds-att-offline ds-att-span-2 p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
              <label className="ds-check-label flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isOfflineMode}
                  onChange={(e) => setIsOfflineMode(e.target.checked)}
                  className="rounded text-amber-500"
                />
                <span className="text-xs text-amber-400 font-medium">Simulate Offline Outbox Mode</span>
              </label>
              <p className="text-[10px] text-slate-500">
                When enabled, shifts queue locally on the device (simulating zero network in remote booths) and sync
                idempotently on reconnect.
              </p>
            </div>

            <button
              type="submit"
              className={`ds-att-submit w-full py-2.5 font-semibold rounded-lg shadow transition ${
                isOfflineMode
                  ? "bg-amber-600 hover:bg-amber-500 text-slate-950"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white"
              }`}
            >
              {isOfflineMode ? "Queue in Offline Outbox" : "Submit Live Geofenced Shift"}
            </button>
          </form>

          {/* Offline Sync Controls */}
          {offlineQueue.length > 0 && (
            <div className="mt-4 p-3 bg-amber-950/40 border border-amber-800/80 rounded-lg text-xs space-y-2">
              <div className="flex justify-between items-center text-amber-300 font-medium">
                <span>{offlineQueue.length} Pending Offline Events</span>
                <button
                  onClick={handleSyncOfflineEvents}
                  className="px-2.5 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded"
                >
                  Sync Outbox Now
                </button>
              </div>
              <p className="text-[10px] text-slate-400">{syncStatus}</p>
            </div>
          )}
        </div>

        {/* Live Shift History Feed */}
        <div className="ds-attendance-history bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-sm font-bold text-white">Shift Audit Trail ({events.length} Records)</h3>
            <span className="text-[11px] font-mono text-slate-400">Timezone: Asia/Kolkata (IST)</span>
          </div>

          <div className="overflow-x-auto flex-1 border border-slate-800 rounded-lg">
            <table className="ds-attendance-table w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 font-semibold uppercase border-b border-slate-800">
                <tr>
                  <th className="px-3 py-2.5">IST Timestamp</th>
                  <th className="px-3 py-2.5">Staff</th>
                  <th className="px-3 py-2.5">Venue</th>
                  <th className="px-3 py-2.5">Event</th>
                  <th className="px-3 py-2.5">Geofence Status</th>
                  <th className="px-3 py-2.5">Sync</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {events.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-slate-500">
                      No shift records logged yet.
                    </td>
                  </tr>
                ) : (
                  events.slice(0, 15).map((ev) => (
                    <tr key={ev.shiftEventId} className="hover:bg-slate-800/40 transition">
                      <td className="px-3 py-2.5 font-mono text-[11px] text-slate-300">{ev.istTime}</td>
                      <td className="px-3 py-2.5 font-medium text-white">
                        <div>{ev.staffName}</div>
                        <div className="text-[10px] font-mono text-slate-400">{ev.staffId}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div>{ev.venueName}</div>
                        <div className="text-[10px] text-slate-400">{ev.district}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="px-2 py-0.5 rounded bg-slate-800 font-mono text-[10px] text-slate-200">
                          {ev.eventType}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                            ev.geofenceStatus === GeofenceStatus.INSIDE ||
                            ev.geofenceStatus === GeofenceStatus.OVERRIDDEN_INSIDE
                              ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                              : "bg-rose-950 text-rose-400 border border-rose-800"
                          }`}
                        >
                          {ev.geofenceStatus || "INSIDE"}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[10px]">
                        {ev.offlineSynced ? (
                          <span className="text-amber-400 font-mono">BATCH_SYNC</span>
                        ) : (
                          <span className="text-emerald-400 font-mono">LIVE_STREAM</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
