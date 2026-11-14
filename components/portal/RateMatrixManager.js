"use client";

import React, { useState, useEffect } from "react";
import {
  getCurrentRates,
  getPublishedRates,
  updateRates,
  publishRatesToWebsite,
} from "../../lib/commercial/rate-matrix.js";

export default function RateMatrixManager() {
  const [currentVersion, setCurrentVersion] = useState(null);
  const [publishedInfo, setPublishedInfo] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [newRentalRupees, setNewRentalRupees] = useState("");
  const [newPurchaseRupees, setNewPurchaseRupees] = useState("");
  const [syncStatus, setSyncStatus] = useState("");

  const reloadRates = () => {
    try {
      const current = getCurrentRates();
      setCurrentVersion(current);
      const pub = getPublishedRates();
      setPublishedInfo(pub);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    reloadRates();
  }, []);

  const handleSaveItemRate = (e) => {
    e.preventDefault();
    if (!editingItem) return;

    const rentalPaise = Math.round(Number(newRentalRupees) * 100);
    const purchasePaise = Math.round(Number(newPurchaseRupees) * 100);

    try {
      updateRates({
        newRates: {
          [editingItem]: {
            ...currentVersion.rates[editingItem],
            dailyRentalPaise: rentalPaise,
            purchasePaise: purchasePaise,
          },
        },
        reason: `Manual rate adjustment for ${editingItem}`,
      });
      setEditingItem(null);
      reloadRates();
      alert(`Rate for ${editingItem} updated in working version. Publish to apply to website.`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePublish = () => {
    try {
      const res = publishRatesToWebsite("DS-OWNER-01");
      setSyncStatus(`Live on website! Version ${res.publishedVersion} synced in ${res.syncLatencySec}s.`);
      reloadRates();
    } catch (err) {
      alert(err.message);
    }
  };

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
            Commercial Rate Matrix & Tariff Versioning
          </h2>
          <p className="text-xs text-slate-400">
            PRD §8: Granular daily rental rates, purchase prices, labour, setup fees, and instant (&lt;60s) website sync.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right text-xs">
            <div className="text-slate-400">Published Version: <span className="font-mono text-emerald-400 font-bold">v{publishedInfo?.version}</span></div>
            <div className="text-[10px] text-slate-500">Working Version: v{currentVersion.version}</div>
          </div>
          <button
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
          <button onClick={() => setSyncStatus("")} className="text-emerald-400">✕</button>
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
                <td className="px-4 py-3 font-mono text-slate-400">
                  ₹{(item.purchasePaise / 100).toFixed(2)}
                </td>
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
              <button onClick={() => setEditingItem(null)} className="text-slate-400 hover:text-white">✕</button>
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
    </div>
  );
}
