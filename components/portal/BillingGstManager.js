"use client";

import React, { useState, useEffect } from "react";
import {
  listInvoices,
  recordInvoicePayment,
  getReceivablesAgeingReport,
  createManualInvoice,
} from "../../lib/billing/invoice-service.js";
import { getJobProfitAndLoss } from "../../lib/billing/job-pl-payroll.js";

export default function BillingGstManager() {
  const [invoices, setInvoices] = useState([]);
  const [ageingReport, setAgeingReport] = useState(null);
  const [jobPlList, setJobPlList] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmountRupees, setPaymentAmountRupees] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [transactionRef, setTransactionRef] = useState("");

  const reloadData = () => {
    try {
      const invs = listInvoices();
      setInvoices(invs);
      const ageing = getReceivablesAgeingReport();
      setAgeingReport(ageing);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleRecordPayment = (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    const paise = Math.round(Number(paymentAmountRupees) * 100);

    try {
      recordInvoicePayment({
        invoiceId: selectedInvoice.id,
        amountPaise: paise,
        paymentMethod,
        transactionRef,
        actorId: "DS-OWNER-01",
      });
      setShowPaymentModal(false);
      setPaymentAmountRupees("");
      setTransactionRef("");
      setSelectedInvoice(null);
      reloadData();
      alert("Payment recorded successfully.");
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Billing, GST Invoices & Receivables Ageing
          </h2>
          <p className="text-xs text-slate-400">
            PRD §9: Sequential non-gapped GST invoice numbering (INV-YYMM-NNNN), HSN/SAC 998525/998729, and receivables ageing breakdown.
          </p>
        </div>
      </div>

      {/* Receivables Ageing Strip */}
      {ageingReport && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Total Receivables</span>
            <div className="text-lg font-bold font-mono text-white mt-1">
              ₹{(ageingReport.totalOutstandingPaise / 100).toFixed(2)}
            </div>
          </div>
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-[10px] text-emerald-400 uppercase font-semibold">Current (0-30 Days)</span>
            <div className="text-lg font-bold font-mono text-emerald-400 mt-1">
              ₹{(ageingReport.buckets?.days_0_30_paise / 100 || 0).toFixed(2)}
            </div>
          </div>
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-[10px] text-amber-400 uppercase font-semibold">31-60 Days Overdue</span>
            <div className="text-lg font-bold font-mono text-amber-400 mt-1">
              ₹{(ageingReport.buckets?.days_31_60_paise / 100 || 0).toFixed(2)}
            </div>
          </div>
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-[10px] text-orange-400 uppercase font-semibold">61-90 Days Overdue</span>
            <div className="text-lg font-bold font-mono text-orange-400 mt-1">
              ₹{(ageingReport.buckets?.days_61_90_paise / 100 || 0).toFixed(2)}
            </div>
          </div>
          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl">
            <span className="text-[10px] text-rose-400 uppercase font-semibold">90+ Days Critical</span>
            <div className="text-lg font-bold font-mono text-rose-400 mt-1">
              ₹{(ageingReport.buckets?.days_90_plus_paise / 100 || 0).toFixed(2)}
            </div>
          </div>
        </div>
      )}

      {/* Invoice Ledger Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="px-4 py-3">Invoice Number</th>
              <th className="px-4 py-3">Customer / Entity</th>
              <th className="px-4 py-3">Taxable Value</th>
              <th className="px-4 py-3">GST Tax Amount</th>
              <th className="px-4 py-3">Grand Total</th>
              <th className="px-4 py-3">Balance Due</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                  No invoices generated yet. Generate invoices from customer bookings.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-mono font-medium text-emerald-400">
                    <div>{inv.invoiceNumber}</div>
                    <div className="text-[10px] text-slate-500">{new Date(inv.invoiceDate).toLocaleDateString("en-IN")}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{inv.customerName}</div>
                    <div className="text-[10px] font-mono text-slate-400">{inv.customerGstin || "UNREGISTERED"}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-300">
                    ₹{((inv.taxableAmountPaise || 0) / 100).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-400">
                    ₹{((inv.taxAmountPaise || 0) / 100).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-white">
                    ₹{((inv.grandTotalPaise || 0) / 100).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-rose-400">
                    ₹{((inv.balanceAmountPaise || 0) / 100).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        inv.status === "PAID"
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : inv.status === "PARTIAL"
                          ? "bg-amber-950 text-amber-400 border border-amber-800"
                          : "bg-slate-800 text-slate-300 border border-slate-700"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {inv.balanceAmountPaise > 0 && (
                      <button
                        onClick={() => {
                          setSelectedInvoice(inv);
                          setPaymentAmountRupees((inv.balanceAmountPaise / 100).toFixed(2));
                          setShowPaymentModal(true);
                        }}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-medium"
                      >
                        Record Pay
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Record Payment Modal */}
      {showPaymentModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-white">Record Invoice Payment</h3>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-950 border border-slate-800 rounded">
                <div className="text-slate-400">Invoice: <span className="font-mono text-emerald-400">{selectedInvoice.invoiceNumber}</span></div>
                <div className="text-slate-400">Balance Due: <span className="font-mono text-rose-400">₹{(selectedInvoice.balanceAmountPaise / 100).toFixed(2)}</span></div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Payment Amount (₹ INR)</label>
                <input
                  type="number"
                  step="0.01"
                  value={paymentAmountRupees}
                  onChange={(e) => setPaymentAmountRupees(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                >
                  <option value="UPI">UPI / Instant Transfer</option>
                  <option value="NEFT">NEFT / RTGS Bank Transfer</option>
                  <option value="CASH">Cash Deposit</option>
                  <option value="RAZORPAY">Razorpay Gateway</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Transaction Reference / UTR</label>
                <input
                  type="text"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="e.g. UTR-982104928"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white uppercase font-mono"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded"
                >
                  Confirm Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
