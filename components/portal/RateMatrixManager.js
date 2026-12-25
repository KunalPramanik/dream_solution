"use client";

import React, { useState, useEffect } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";

export default function RateMatrixManager() {
  const [currentVersion, setCurrentVersion] = useState(null);
  const [publishedInfo, setPublishedInfo] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [newRentalRupees, setNewRentalRupees] = useState("");
  const [newPurchaseRupees, setNewPurchaseRupees] = useState("");
  const [syncStatus, setSyncStatus] = useState("");
  const [loadError, setLoadError] = useState("");
  const [showAddTypeModal, setShowAddTypeModal] = useState(false);
  const [customTypeName, setCustomTypeName] = useState("");
  const [customCategory, setCustomCategory] = useState("CCTV_CAMERA");
  const [customCategoryOther, setCustomCategoryOther] = useState("");
  const [customRentalRupees, setCustomRentalRupees] = useState("250");
  const [customPurchaseRupees, setCustomPurchaseRupees] = useState("3500");

  const reloadRates = async () => {
    try {
      setLoadError("");
      const res = await portalFetch("/api/v1/commercial/rates");
      const versionData = res.data || res;
      if (!versionData || !versionData.rates) {
        throw new Error("Rate matrix payload is empty.");
      }
      setCurrentVersion(versionData);
      setPublishedInfo(versionData);
    } catch (e) {
      setLoadError(e.message || "Failed to load rate matrix.");
    }
  };

  useEffect(() => {
    reloadRates();
  }, []);

  const handleSaveItemRate = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    const rentalPaise = Math.round(Number(newRentalRupees) * 100);
    const purchasePaise = Math.round(Number(newPurchaseRupees) * 100);

    try {
      await portalFetch("/api/v1/commercial/rates", {
        method: "POST",
        body: JSON.stringify({
          action: "update",
          newRates: {
            [editingItem]: {
              ...currentVersion.rates[editingItem],
              dailyRentalPaise: rentalPaise,
              purchasePaise: purchasePaise,
            },
          },
          reason: `Manual rate adjustment for ${editingItem}`,
        }),
      });
      setEditingItem(null);
      await reloadRates();
      alert(`Rate for ${editingItem} updated in working version. Publish to apply to website.`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePublish = async () => {
    try {
      const res = await portalFetch("/api/v1/commercial/rates", {
        method: "POST",
        body: JSON.stringify({ action: "publish" }),
      });
      const pub = res.data || res;
      setSyncStatus(`Live on website! Version ${pub.publishedVersion} synced in ${pub.syncLatencySec}s.`);
      await reloadRates();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleSyncStock = async () => {
    try {
      const res = await portalFetch("/api/v1/commercial/rates", {
        method: "POST",
        body: JSON.stringify({ action: "sync_stock" }),
      });
      setSyncStatus(res.message || "Stock rates synced.");
      await reloadRates();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddCustomType = async (e) => {
    e.preventDefault();
    const cleanName = customTypeName.trim();
    if (!cleanName) return;
    const resolvedCategory =
      customCategory === "__custom__"
        ? (customCategoryOther.trim() || "CUSTOM").toUpperCase().replace(/\s+/g, "_")
        : customCategory;

    try {
      await portalFetch("/api/v1/commercial/rates", {
        method: "POST",
        body: JSON.stringify({
          action: "update",
          newRates: {
            [cleanName]: {
              dailyRentalPaise: Math.max(0, Math.round(Number(customRentalRupees || 0) * 100)),
              purchasePaise: Math.max(0, Math.round(Number(customPurchaseRupees || 0) * 100)),
              category: resolvedCategory,
              source: "CUSTOM_TYPE",
            },
          },
          reason: `Added custom rate type: ${cleanName}`,
        }),
      });
      setShowAddTypeModal(false);
      setCustomTypeName("");
      setCustomCategoryOther("");
      setSyncStatus(`Added "${cleanName}" to working Rate Matrix. Click Publish to apply to website.`);
      await reloadRates();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loadError) {
    return (
      <div
        className="p-6 bg-slate-900 rounded-xl"
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}
      >
        <span style={{ color: "var(--color-danger)", fontSize: 13 }}>{loadError}</span>
        <button type="button" onClick={reloadRates} className="px-4 py-2 bg-emerald-600 rounded-lg text-xs">
          Retry
        </button>
      </div>
    );
  }

  if (!currentVersion) {
    return <div className="p-6 text-slate-400 text-xs">Loading Rate Matrix...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Commercial Rate Matrix &amp; Tariff Versioning
          </h2>
          <p className="text-xs text-slate-400">
            Granular daily rental rates, purchase prices, labour, setup fees, and instant website sync.
          </p>
        </div>

        <div className="ds-rate-header-actions flex flex-wrap items-center gap-2.5">
          <div className="ds-rate-versions text-right text-xs mr-1">
            <div className="text-slate-400">
              Published Version: <span className="font-mono text-emerald-400 font-bold">v{publishedInfo?.version}</span>
            </div>
            <div className="text-[10px] text-slate-500">Working Version: v{currentVersion.version}</div>
          </div>
          <button
            type="button"
            onClick={() => setShowAddTypeModal(true)}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-xs shadow transition"
          >
            + Add Custom Type
          </button>
          <button
            type="button"
            onClick={handleSyncStock}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold rounded-lg text-xs transition"
          >
            Sync Stock Rates
          </button>
          <button
            type="button"
            onClick={handlePublish}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs shadow-lg transition"
          >
            Publish to Website
          </button>
        </div>
      </div>

      {syncStatus && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs rounded-lg flex justify-between items-center">
          <span>✓ {syncStatus}</span>
          <button onClick={() => setSyncStatus("")} className="text-emerald-400">
            ✕
          </button>
        </div>
      )}

      {/* Aux Fees Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-xs text-slate-400">Electrician Labour Rate</span>
          <div className="text-xl font-bold font-mono text-white mt-1">
            ₹{((currentVersion.auxFees?.electricianLabourPerPointPaise || 25000) / 100).toFixed(2)}
          </div>
          <span className="text-[10px] text-slate-500">Per camera point</span>
        </div>
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-xs text-slate-400">Base Venue Setup Fee</span>
          <div className="text-xl font-bold font-mono text-white mt-1">
            ₹{((currentVersion.auxFees?.venueSetupBaseFeePaise || 150000) / 100).toFixed(2)}
          </div>
          <span className="text-[10px] text-slate-500">Per deployment site</span>
        </div>
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
          <span className="text-xs text-slate-400">Cat-6 Cable Rate</span>
          <div className="text-xl font-bold font-mono text-white mt-1">
            ₹{((currentVersion.auxFees?.cat6CablePerMeterPaise || 2500) / 100).toFixed(2)}
          </div>
          <span className="text-[10px] text-slate-500">Per meter laying</span>
        </div>
      </div>

      {/* Equipment Rates Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="px-4 py-3">Equipment Specification</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Daily Rental (INR)</th>
              <th className="px-4 py-3">Replacement / Cost Price</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {Object.entries(currentVersion.rates || {}).map(([name, item]) => (
              <tr key={name} className="hover:bg-slate-800/40 transition">
                <td className="px-4 py-3 font-medium text-white">{name}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[10px]">
                    {item.category}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono font-bold text-emerald-400">
                  ₹{(item.dailyRentalPaise / 100).toFixed(2)} / day
                </td>
                <td className="px-4 py-3 font-mono text-slate-400">₹{(item.purchasePaise / 100).toFixed(2)}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => {
                      setEditingItem(name);
                      setNewRentalRupees((item.dailyRentalPaise / 100).toFixed(2));
                      setNewPurchaseRupees((item.purchasePaise / 100).toFixed(2));
                    }}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px]"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit Rate Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-white">Edit Rate: {editingItem}</h3>
              <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveItemRate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Daily Rental Rate (₹ INR)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newRentalRupees}
                  onChange={(e) => setNewRentalRupees(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Purchase / Cost Price (₹ INR)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newPurchaseRupees}
                  onChange={(e) => setNewPurchaseRupees(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded"
                >
                  Update Rate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Custom Rate Type Modal */}
      {showAddTypeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-white">Add Custom Rate Type / Equipment</h3>
              <button
                type="button"
                onClick={() => setShowAddTypeModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomType} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Equipment / Service Name *</label>
                <input
                  type="text"
                  value={customTypeName}
                  onChange={(e) => setCustomTypeName(e.target.value)}
                  placeholder="e.g. 4G Solar PTZ Camera 4MP"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Category *</label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                >
                  <option value="CCTV_CAMERA">CCTV_CAMERA</option>
                  <option value="NVR_DVR">NVR_DVR</option>
                  <option value="LAPTOP">LAPTOP</option>
                  <option value="MONITOR">MONITOR</option>
                  <option value="ROUTER">ROUTER</option>
                  <option value="POE_SWITCH">POE_SWITCH</option>
                  <option value="HDD">HDD</option>
                  <option value="ADAPTER">ADAPTER</option>
                  <option value="SERVICE_PACKAGE">SERVICE_PACKAGE</option>
                  <option value="__custom__">+ Custom Category</option>
                </select>
              </div>

              {customCategory === "__custom__" && (
                <div>
                  <label className="block text-slate-300 mb-1">Custom Category Name *</label>
                  <input
                    type="text"
                    value={customCategoryOther}
                    onChange={(e) => setCustomCategoryOther(e.target.value)}
                    placeholder="e.g. SOLAR_KIT"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Daily Rental (₹ INR) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={customRentalRupees}
                    onChange={(e) => setCustomRentalRupees(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Purchase Price (₹ INR) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={customPurchaseRupees}
                    onChange={(e) => setCustomPurchaseRupees(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                    required
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTypeModal(false)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded"
                >
                  Save Rate Type
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
