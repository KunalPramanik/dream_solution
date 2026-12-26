"use client";

import React, { useState, useEffect } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";
import { MessageCircle } from "lucide-react";

const InquiryStatus = {
  NEW: "NEW",
  REVIEWED: "REVIEWED",
  CONTACTED: "CONTACTED",
  QUOTED: "QUOTED",
  APPROVED: "APPROVED",
  CANCELLED: "CANCELLED",
};

const PIPELINE_COLUMNS = [
  { id: InquiryStatus.NEW, label: "New Leads", color: "blue" },
  { id: InquiryStatus.REVIEWED, label: "Under Review", color: "amber" },
  { id: InquiryStatus.CONTACTED, label: "Contacted", color: "purple" },
  { id: InquiryStatus.QUOTED, label: "Quote Sent", color: "indigo" },
  { id: InquiryStatus.APPROVED, label: "Approved / Won", color: "emerald" },
  { id: InquiryStatus.CANCELLED, label: "Closed / Lost", color: "rose" },
];

export default function InquiryPipelineManager({ onConvertLead }) {
  const [inquiries, setInquiries] = useState([]);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [viewMode, setViewMode] = useState("kanban"); // "kanban" | "table"

  const reloadData = async () => {
    try {
      const res = await portalFetch("/api/v1/commercial/inquiries");
      setInquiries(res.inquiries || []);
    } catch (e) {
      if (e?.status !== 401) console.error(e);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleStatusChange = async (inqId, newStatus) => {
    try {
      await portalFetch("/api/v1/commercial/inquiries", {
        method: "PATCH",
        body: JSON.stringify({ action: "status", inquiryId: inqId, newStatus }),
      });
      await reloadData();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleWhatsApp = async (inqId) => {
    try {
      const res = await portalFetch("/api/v1/commercial/inquiries", {
        method: "PATCH",
        body: JSON.stringify({ action: "whatsapp_reply", inquiryId: inqId }),
      });
      if (res?.whatsapp?.encodedUrl) {
        window.open(res.whatsapp.encodedUrl, "_blank");
      }
    } catch (e) {
      alert(e.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
            Inquiry Pipeline & Lead Conversion
          </h2>
          <p className="text-xs text-slate-400">
            Real-time website inquiry lead tracking, 24h duplicate prevention, WhatsApp quick reply, and one-click
            booking conversion.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("kanban")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              viewMode === "kanban" ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Kanban Stages
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              viewMode === "table" ? "bg-cyan-600 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Table View
          </button>
        </div>
      </div>

      {/* KANBAN VIEW */}
      {viewMode === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 overflow-x-auto pb-4">
          {PIPELINE_COLUMNS.map((col) => {
            const colItems = inquiries.filter((i) => i.status === col.id);
            return (
              <div
                key={col.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col min-w-[220px]"
              >
                <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
                  <span className="text-xs font-bold text-white">{col.label}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {colItems.length}
                  </span>
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto max-h-[500px]">
                  {colItems.length === 0 ? (
                    <div className="text-[11px] text-slate-500 text-center py-6">No leads</div>
                  ) : (
                    colItems.map((item) => (
                      <div
                        key={item.id}
                        className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs space-y-1.5 hover:border-cyan-500/50 transition cursor-pointer"
                        onClick={() => setSelectedInquiry(item)}
                      >
                        <div className="flex justify-between items-start">
                          <span className="font-semibold text-white truncate max-w-[140px]">{item.name}</span>
                          {item.isDuplicate && (
                            <span className="text-[9px] px-1 bg-amber-950 text-amber-400 border border-amber-800 rounded">
                              DUP
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-cyan-400">{item.service}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{item.phone}</div>
                        <div className="text-[9px] text-slate-500">
                          {new Date(item.createdAt).toLocaleDateString("en-IN")}
                        </div>

                        {/* Status transition quick action */}
                        <div className="pt-2 flex justify-between items-center border-t border-slate-800/80">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleWhatsApp(item.id);
                            }}
                            className="text-[10px] text-emerald-400 hover:underline"
                          >
                            <MessageCircle
                              size={13}
                              aria-hidden="true"
                              style={{ verticalAlign: "-2px", marginRight: 5 }}
                            />{" "}
                            WhatsApp
                          </button>
                          <select
                            value={item.status}
                            onChange={(e) => {
                              e.stopPropagation();
                              handleStatusChange(item.id, e.target.value);
                            }}
                            className="bg-slate-900 border border-slate-700 text-[10px] text-slate-300 rounded px-1 py-0.5"
                          >
                            {PIPELINE_COLUMNS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TABLE VIEW */}
      {viewMode === "table" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="px-4 py-3">Inquiry ID</th>
                <th className="px-4 py-3">Lead Name</th>
                <th className="px-4 py-3">Phone & Email</th>
                <th className="px-4 py-3">Service Required</th>
                <th className="px-4 py-3">Date Submitted</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {inquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No leads recorded yet.
                  </td>
                </tr>
              ) : (
                inquiries.map((inq) => (
                  <tr key={inq.id} className="hover:bg-slate-800/40 transition">
                    <td className="px-4 py-3 font-mono text-[11px] text-cyan-400">{inq.id}</td>
                    <td className="px-4 py-3 font-medium text-white">{inq.name}</td>
                    <td className="px-4 py-3">
                      <div>{inq.phone}</div>
                      {inq.email && <div className="text-[10px] text-slate-500">{inq.email}</div>}
                    </td>
                    <td className="px-4 py-3 text-slate-200">{inq.service}</td>
                    <td className="px-4 py-3 text-[11px] text-slate-400">
                      {new Date(inq.createdAt).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-800 border border-slate-700 text-slate-300">
                        {inq.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button
                        onClick={() => handleWhatsApp(inq.id)}
                        className="px-2 py-1 bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 rounded text-[11px]"
                      >
                        WhatsApp
                      </button>
                      <button
                        onClick={() => setSelectedInquiry(inq)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px]"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Inquiry Detail & Convert Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-lg w-full shadow-2xl text-xs space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white">Lead Details: {selectedInquiry.id}</h3>
              <button onClick={() => setSelectedInquiry(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-2 text-slate-300">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-950 border border-slate-800 rounded">
                <div>
                  <span className="text-slate-500">Customer:</span>{" "}
                  <strong className="text-white">{selectedInquiry.name}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Phone:</span>{" "}
                  <span className="font-mono text-cyan-400">{selectedInquiry.phone}</span>
                </div>
                <div>
                  <span className="text-slate-500">Service:</span>{" "}
                  <span className="text-slate-200">{selectedInquiry.service}</span>
                </div>
                <div>
                  <span className="text-slate-500">Status:</span>{" "}
                  <span className="font-mono text-amber-400">{selectedInquiry.status}</span>
                </div>
              </div>

              {selectedInquiry.address && (
                <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                  <span className="text-slate-500">Premises / Address:</span>
                  <div className="text-slate-200 mt-1">{selectedInquiry.address}</div>
                </div>
              )}

              {selectedInquiry.history && selectedInquiry.history.length > 0 && (
                <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                  <span className="text-slate-500 mb-1 block">Activity Audit Log:</span>
                  <div className="space-y-1">
                    {selectedInquiry.history.map((h, i) => (
                      <div key={i} className="text-[10px] text-slate-400 flex justify-between">
                        <span>
                          {h.status} by {h.actor}
                        </span>
                        <span>{new Date(h.changedAt).toLocaleString("en-IN")}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => handleWhatsApp(selectedInquiry.id)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded text-xs"
              >
                Send WhatsApp Quote
              </button>
              <button
                onClick={() => setSelectedInquiry(null)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
