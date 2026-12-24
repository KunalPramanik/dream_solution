"use client";

import React, { useState, useEffect } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";

const ExpenseCategory = {
  PETROL_FUEL: "PETROL_FUEL",
  FOOD_ALLOWANCE: "FOOD_ALLOWANCE",
  TRAVEL_TICKET: "TRAVEL_TICKET",
  HOTEL_LODGING: "HOTEL_LODGING",
  SITE_HARDWARE: "SITE_HARDWARE",
  OTHER: "OTHER",
};

const ExpenseStatus = {
  SUBMITTED: "SUBMITTED",
  SUPERVISOR_APPROVED: "SUPERVISOR_APPROVED",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
  PAID: "PAID",
};

const PaymentMode = {
  CASH: "CASH",
  UPI: "UPI",
  COMPANY_CARD: "COMPANY_CARD",
};

const DEFAULT_EXPENSE_POLICIES = {
  [ExpenseCategory.PETROL_FUEL]: { maxPerClaimPaise: 250000 },
  [ExpenseCategory.FOOD_ALLOWANCE]: { maxPerClaimPaise: 50000 },
};

export default function ExpenseManagementHub({ activeRole = "owner", currentEmployeeId = "EMP-2611-001" }) {
  const [tab, setTab] = useState("my_expenses"); // "my_expenses" | "approvals" | "analytics"
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [advanceBalance, setAdvanceBalance] = useState({ outstandingPaise: 0 });

  // Submission Form State
  const [category, setCategory] = useState(ExpenseCategory.PETROL_FUEL);
  const [amountRupees, setAmountRupees] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [billNumber, setBillNumber] = useState("");
  const [billDate, setBillDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentMode, setPaymentMode] = useState(PaymentMode.CASH);
  const [jobId, setJobId] = useState("");
  const [venueId, setVenueId] = useState("");
  const [notes, setNotes] = useState("");
  const [receiptFiles, setReceiptFiles] = useState([]);

  // Petrol Specific State
  const [odometerStart, setOdometerStart] = useState("");
  const [odometerEnd, setOdometerEnd] = useState("");
  const [litres, setLitres] = useState("");

  // Approvals & Modal State
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [advanceEmpId, setAdvanceEmpId] = useState(currentEmployeeId);
  const [advanceRupees, setAdvanceRupees] = useState("5000");

  const reloadData = async () => {
    try {
      const [listRes, summRes, advRes] = await Promise.all([
        portalFetch("/api/v1/expenses"),
        portalFetch("/api/v1/expenses?summary=true").catch(() => ({ summary: null })),
        portalFetch(`/api/v1/expenses?advanceBalance=${encodeURIComponent(currentEmployeeId)}`).catch(() => ({
          balance: { outstandingPaise: 0 },
        })),
      ]);
      setExpenses(listRes.expenses || []);
      setSummary(summRes.summary || null);
      setAdvanceBalance(advRes.balance || { outstandingPaise: 0 });
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    reloadData();
  }, [currentEmployeeId]);

  const handleSubmitExpense = async (e) => {
    e.preventDefault();
    const paise = Math.round(Number(amountRupees) * 100);
    if (!paise || paise <= 0) {
      alert("Please enter a valid expense amount in Rupees.");
      return;
    }

    let petrolData = null;
    if (category === ExpenseCategory.PETROL_FUEL) {
      const odoStart = Number(odometerStart);
      const odoEnd = Number(odometerEnd);
      if (isNaN(odoStart) || isNaN(odoEnd)) {
        alert("Please enter valid odometer start and end readings.");
        return;
      }
      if (odoEnd <= odoStart) {
        alert("Odometer end must be strictly greater than odometer start.");
        return;
      }
      petrolData = {
        odometerStart: odoStart,
        odometerEnd: odoEnd,
        distanceKm: odoEnd - odoStart,
        litres: Number(litres) || 0,
        fuelType: "PETROL",
      };
    }

    try {
      await portalFetch("/api/v1/expenses", {
        method: "POST",
        body: JSON.stringify({
          action: "submit",
          employeeId: currentEmployeeId,
          jobId: jobId ? String(jobId).trim() : null,
          venueId: venueId ? String(venueId).trim() : null,
          category,
          amountPaise: paise,
          vendorName,
          billNumber,
          billDate,
          paymentMode,
          receiptFiles,
          notes,
          petrolData,
        }),
      });

      // Reset form
      setAmountRupees("");
      setVendorName("");
      setBillNumber("");
      setNotes("");
      setOdometerStart("");
      setOdometerEnd("");
      setLitres("");
      setReceiptFiles([]);
      await reloadData();
      alert("Expense claim submitted successfully for verification.");
    } catch (err) {
      alert(`Submission Rejected: ${err.message}`);
    }
  };

  const handleApprove = async (expId) => {
    try {
      await portalFetch("/api/v1/expenses", {
        method: "POST",
        body: JSON.stringify({ action: "approve", expenseId: expId }),
      });
      await reloadData();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleReject = async (expId) => {
    const reason = prompt("Enter mandatory rejection reason:", "Receipt unclear or exceeds policy limit");
    if (!reason) return;
    try {
      await portalFetch("/api/v1/expenses", {
        method: "POST",
        body: JSON.stringify({ action: "reject", expenseId: expId, reason }),
      });
      await reloadData();
    } catch (e) {
      alert(e.message);
    }
  };

  const handlePay = async (expId) => {
    const ref = prompt("Enter bank/payment reference ID:", "NEFT-IMPS-0021");
    if (!ref) return;
    try {
      await portalFetch("/api/v1/expenses", {
        method: "POST",
        body: JSON.stringify({ action: "pay", expenseId: expId, paymentReference: ref }),
      });
      await reloadData();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleIssueAdvance = async (e) => {
    e.preventDefault();
    const paise = Math.round(Number(advanceRupees) * 100);
    try {
      await portalFetch("/api/v1/expenses", {
        method: "POST",
        body: JSON.stringify({
          action: "advance",
          employeeId: advanceEmpId,
          amountPaise: paise,
          notes: "Operational travel advance",
        }),
      });
      setShowAdvanceModal(false);
      await reloadData();
      alert(`Issued advance of ₹${advanceRupees} to ${advanceEmpId}`);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportCSV = () => {
    window.open("/api/v1/expenses?export=csv", "_blank");
  };

  const pendingApprovals = expenses.filter(
    (e) => e.status === ExpenseStatus.SUBMITTED || e.status === ExpenseStatus.SUPERVISOR_APPROVED
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Tab Navigation */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-500"></span>
            Employee Expense & Travel Reimbursement Engine
          </h2>
          <p className="text-xs text-slate-400">
            Master Prompt §7C: Track who spent how much, on what, for which job, with attached bills, fuel odometer
            validation, and advance recovery.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("my_expenses")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              tab === "my_expenses" ? "bg-violet-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Submit Expense
          </button>
          <button
            onClick={() => setTab("approvals")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold relative transition ${
              tab === "approvals" ? "bg-violet-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Approvals Queue
            {pendingApprovals.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] rounded-full bg-rose-500 text-white">
                {pendingApprovals.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab("analytics")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              tab === "analytics" ? "bg-violet-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Owner Analytics
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg border border-slate-700"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* TAB 1: SUBMIT EXPENSE */}
      {tab === "my_expenses" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Submission Form */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Add Operational Expense</h3>

            <form onSubmit={handleSubmitExpense} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 mb-1">Expense Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                  >
                    <option value={ExpenseCategory.PETROL_FUEL}>Petrol / Fuel (Odometer Verified)</option>
                    <option value={ExpenseCategory.FOOD}>Food & Meals</option>
                    <option value={ExpenseCategory.LODGING}>Lodging / Hotel Stay</option>
                    <option value={ExpenseCategory.TOLL}>Toll Charges</option>
                    <option value={ExpenseCategory.PARKING}>Parking Charges</option>
                    <option value={ExpenseCategory.LOCAL_TRAVEL}>Local Travel (Auto/Taxi)</option>
                    <option value={ExpenseCategory.TRAIN_BUS_TICKET}>Train / Bus Ticket</option>
                    <option value={ExpenseCategory.MATERIAL_PURCHASE}>Material / Cable Purchase</option>
                    <option value={ExpenseCategory.REPAIR}>Equipment Repair</option>
                    <option value={ExpenseCategory.TOOLS}>Field Tools</option>
                    <option value={ExpenseCategory.COMMUNICATION}>Mobile / SIM Recharge</option>
                    <option value={ExpenseCategory.OTHER}>Other Operational</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1">Amount (₹ INR)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={amountRupees}
                    onChange={(e) => setAmountRupees(e.target.value)}
                    placeholder="e.g. 450.00"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono text-sm focus:outline-none focus:border-violet-500"
                    required
                  />
                </div>
              </div>

              {/* Odometer section if Petrol */}
              {category === ExpenseCategory.PETROL_FUEL && (
                <div className="p-4 bg-slate-950 border border-violet-900/40 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-violet-400">Petrol / Travel Details</span>
                    <span className="text-[10px] text-slate-500">Policy: ₹3.50/km standard rate</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-400 mb-1">Odometer Start (KM)</label>
                      <input
                        type="number"
                        value={odometerStart}
                        onChange={(e) => setOdometerStart(e.target.value)}
                        placeholder="e.g. 14200"
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1">Odometer End (KM)</label>
                      <input
                        type="number"
                        value={odometerEnd}
                        onChange={(e) => setOdometerEnd(e.target.value)}
                        placeholder="e.g. 14320"
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1">Litres Dispensed</label>
                      <input
                        type="number"
                        step="0.1"
                        value={litres}
                        onChange={(e) => setLitres(e.target.value)}
                        placeholder="e.g. 4.2"
                        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-700 rounded text-white"
                      />
                    </div>
                  </div>

                  {odometerStart && odometerEnd && Number(odometerEnd) > Number(odometerStart) && (
                    <div className="text-[11px] text-emerald-400">
                      Calculated Distance: {Number(odometerEnd) - Number(odometerStart)} KM • Estimated Standard
                      Allowance: ₹{((Number(odometerEnd) - Number(odometerStart)) * 3.5).toFixed(2)}
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Vendor / Fuel Pump Name</label>
                  <input
                    type="text"
                    value={vendorName}
                    onChange={(e) => setVendorName(e.target.value)}
                    placeholder="e.g. Indian Oil Burdwan"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Bill / Invoice Number</label>
                  <input
                    type="text"
                    value={billNumber}
                    onChange={(e) => setBillNumber(e.target.value)}
                    placeholder="e.g. IOC-9812"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white uppercase font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Bill Date</label>
                  <input
                    type="date"
                    value={billDate}
                    onChange={(e) => setBillDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                  >
                    <option value={PaymentMode.CASH}>Personal Cash (Reimburse me)</option>
                    <option value={PaymentMode.UPI}>Personal UPI (Reimburse me)</option>
                    <option value={PaymentMode.COMPANY_ADVANCE}>Company Advance (Settle from Advance)</option>
                    <option value={PaymentMode.CARD}>Corporate Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Job / Booking ID (Optional)</label>
                  <input
                    type="text"
                    value={jobId}
                    onChange={(e) => setJobId(e.target.value)}
                    placeholder="e.g. BK-2611-001"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Venue ID (Optional)</label>
                  <input
                    type="text"
                    value={venueId}
                    onChange={(e) => setVenueId(e.target.value)}
                    placeholder="e.g. VEN-001"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Attach Receipt / Bill Photo</label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setReceiptFiles([
                        {
                          name: file.name,
                          size: file.size,
                          uploadedAt: new Date().toISOString(),
                        },
                      ]);
                    }
                  }}
                  className="text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Operational Remarks</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Emergency diesel purchase for generator during power outage"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-lg text-xs shadow-lg transition"
                >
                  Submit Claim for Approval
                </button>
              </div>
            </form>
          </div>

          {/* Advance Balance & My Past Claims */}
          <div className="space-y-6">
            {/* Advance Balance Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">My Advance Balance</h4>
                <button
                  onClick={() => setShowAdvanceModal(true)}
                  className="text-[10px] text-violet-400 hover:underline"
                >
                  + Issue Advance
                </button>
              </div>
              <div className="text-2xl font-bold font-mono text-emerald-400">
                ₹{(advanceBalance.outstandingPaise / 100).toFixed(2)}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Settles automatically when selecting "Company Advance" payment mode.
              </p>
            </div>

            {/* My Recent Claims */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">My Claims History</h4>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {expenses.length === 0 ? (
                  <div className="text-xs text-slate-500 text-center py-4">No claims recorded yet.</div>
                ) : (
                  expenses.slice(0, 8).map((exp) => (
                    <div key={exp.id} className="p-3 bg-slate-950 border border-slate-800/80 rounded-lg text-xs">
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <span className="font-semibold text-white">{exp.category}</span>
                          <div className="text-[10px] text-slate-400">
                            {exp.vendorName} • {exp.billDate}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-white">₹{(exp.amountPaise / 100).toFixed(2)}</span>
                          <div>
                            <span
                              className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                                exp.status === ExpenseStatus.APPROVED || exp.status === ExpenseStatus.PAID
                                  ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                                  : exp.status === ExpenseStatus.REJECTED
                                    ? "bg-rose-950 text-rose-400 border border-rose-800"
                                    : "bg-amber-950 text-amber-400 border border-amber-800"
                              }`}
                            >
                              {exp.status}
                            </span>
                          </div>
                        </div>
                      </div>
                      {exp.policyWarnings && exp.policyWarnings.length > 0 && (
                        <div className="text-[10px] text-amber-400/90 mt-1">⚠️ {exp.policyWarnings[0].message}</div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPROVALS QUEUE */}
      {tab === "approvals" && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white">Pending Approval Queue ({pendingApprovals.length} Items)</h3>
            <span className="text-xs text-slate-400">
              Dual Authorization: Supervisor Approval &gt; Owner Settlement
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Claim ID & Date</th>
                  <th className="px-4 py-3">Staff Member</th>
                  <th className="px-4 py-3">Category & Details</th>
                  <th className="px-4 py-3">Amount (INR)</th>
                  <th className="px-4 py-3">Payment Mode</th>
                  <th className="px-4 py-3">Policy Audit</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {pendingApprovals.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      No pending expense claims requiring approval.
                    </td>
                  </tr>
                ) : (
                  pendingApprovals.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3 font-medium text-white">
                        <div className="font-mono text-blue-400">{exp.id}</div>
                        <div className="text-[10px] text-slate-500">{exp.billDate}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div>{exp.employeeName}</div>
                        <div className="text-[10px] font-mono text-slate-400">{exp.employeeId}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-200">{exp.category}</div>
                        <div className="text-[10px] text-slate-400">{exp.vendorName}</div>
                        {exp.petrolData && (
                          <div className="text-[10px] text-violet-300">
                            {exp.petrolData.distanceKm} km (Odo: {exp.petrolData.odometerStart} -{" "}
                            {exp.petrolData.odometerEnd})
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-white">
                        ₹{(exp.amountPaise / 100).toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[10px] text-slate-300">
                          {exp.paymentMode}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {exp.policyWarnings && exp.policyWarnings.length > 0 ? (
                          <span className="px-2 py-0.5 bg-amber-950 text-amber-300 border border-amber-800 rounded text-[10px]">
                            {exp.policyWarnings[0].code}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded text-[10px]">
                            POLICY_PASS
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <button
                          onClick={() => handleApprove(exp.id)}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded text-[11px]"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(exp.id)}
                          className="px-2.5 py-1 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded text-[11px]"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: OWNER ANALYTICS & BILL GALLERY */}
      {tab === "analytics" && summary && (
        <div className="space-y-6">
          {/* KPI Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <span className="text-xs text-slate-400">Total Spent / Approved</span>
              <div className="text-xl font-bold font-mono text-white mt-1">
                ₹{(summary.totalSpentPaise / 100).toFixed(2)}
              </div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <span className="text-xs text-slate-400">Pending Approvals</span>
              <div className="text-xl font-bold font-mono text-amber-400 mt-1">
                ₹{(summary.pendingApprovalPaise / 100).toFixed(2)}
              </div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <span className="text-xs text-slate-400">Reimbursed / Paid</span>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
                ₹{(summary.paidPaise / 100).toFixed(2)}
              </div>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <span className="text-xs text-slate-400">Total Claims Processed</span>
              <div className="text-xl font-bold font-mono text-blue-400 mt-1">{summary.totalClaimsCount}</div>
            </div>
          </div>

          {/* Breakdown Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Spenders by Employee */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h4 className="text-sm font-bold text-white mb-3">Top Spenders (Staff)</h4>
              <div className="space-y-2">
                {summary.topSpenders.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-3 bg-slate-950 border border-slate-800/80 rounded-lg text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">{s.employeeName}</div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {s.employeeId} • {s.count} claims
                      </div>
                    </div>
                    <div className="text-right font-mono font-bold text-emerald-400">
                      ₹{(s.totalPaise / 100).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h4 className="text-sm font-bold text-white mb-3">Spend by Operational Category</h4>
              <div className="space-y-2">
                {Object.entries(summary.spendByCategory).map(([cat, paise], idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center p-3 bg-slate-950 border border-slate-800/80 rounded-lg text-xs"
                  >
                    <span className="text-slate-200">{cat}</span>
                    <span className="font-mono font-bold text-white">₹{(paise / 100).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bill Gallery */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <h4 className="text-sm font-bold text-white mb-3">Auditable Bill Gallery</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {summary.gallery.length === 0 ? (
                <div className="col-span-4 text-center py-6 text-xs text-slate-500">
                  No uploaded receipt files in the gallery yet.
                </div>
              ) : (
                summary.gallery.map((g, idx) => (
                  <div key={idx} className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs">
                    <div className="font-mono text-[10px] text-blue-400">{g.expenseId}</div>
                    <div className="font-bold text-white my-1">₹{(g.amountPaise / 100).toFixed(2)}</div>
                    <div className="text-[10px] text-slate-400">
                      {g.employeeName} • {g.category}
                    </div>
                    <div className="mt-2 text-[10px] text-emerald-400 font-mono">
                      ✓ {g.files.length} Receipt Encrypted
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Issue Advance Modal */}
      {showAdvanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-white">Issue Staff Operational Advance</h3>
              <button onClick={() => setShowAdvanceModal(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleIssueAdvance} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Staff ID</label>
                <input
                  type="text"
                  value={advanceEmpId}
                  onChange={(e) => setAdvanceEmpId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Advance Amount (₹ INR)</label>
                <input
                  type="number"
                  value={advanceRupees}
                  onChange={(e) => setAdvanceRupees(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded text-white font-mono"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdvanceModal(false)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded"
                >
                  Issue Advance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
