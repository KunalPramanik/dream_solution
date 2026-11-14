"use client";

import React, { useState, useEffect } from "react";
import {
  getBookingsList,
  updateBookingStatus,
  BookingStatus,
} from "../../lib/commercial/bookings-ledger.js";
import { createInvoiceFromBooking } from "../../lib/billing/invoice-service.js";

export default function CustomerBookingsManager({ onNavigateToInvoice }) {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const reloadData = () => {
    try {
      const list = getBookingsList();
      setBookings(list);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleCreateInvoice = (bookingId) => {
    try {
      const inv = createInvoiceFromBooking(bookingId, "DS-OWNER-01");
      alert(`GST Invoice created successfully: ${inv.invoiceNumber}`);
      if (onNavigateToInvoice) {
        onNavigateToInvoice(inv.id);
      }
      reloadData();
    } catch (err) {
      alert(`Invoice generation failed: ${err.message}`);
    }
  };

  const handleStatusChange = (bookingId, newStatus) => {
    try {
      updateBookingStatus(bookingId, newStatus, "DS-OWNER-01");
      reloadData();
    } catch (e) {
      alert(e.message);
    }
  };

  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    const matchSearch =
      !search ||
      b.id.toLowerCase().includes(search.toLowerCase()) ||
      b.customerName.toLowerCase().includes(search.toLowerCase()) ||
      b.customerPhone.includes(search);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
            Customer Bookings & Event Ledger
          </h2>
          <p className="text-xs text-slate-400">
            PRD §7: Real-time booking management, hardware allocation availability, advance payments, and one-click GST invoice conversion.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by booking ID (BK-), customer name, or phone..."
          className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-indigo-500"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-indigo-500"
        >
          <option value="ALL">All Statuses</option>
          <option value={BookingStatus.NEW}>New Bookings</option>
          <option value={BookingStatus.CONFIRMED}>Confirmed</option>
          <option value={BookingStatus.IN_PROGRESS}>In Progress / Live</option>
          <option value={BookingStatus.COMPLETED}>Completed</option>
          <option value={BookingStatus.CANCELLED}>Cancelled</option>
        </select>
      </div>

      {/* Bookings Ledger Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="px-4 py-3">Booking ID</th>
              <th className="px-4 py-3">Customer & Contact</th>
              <th className="px-4 py-3">Rental Dates</th>
              <th className="px-4 py-3">Total Amount</th>
              <th className="px-4 py-3">Advance / Balance</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                  No bookings found matching query.
                </td>
              </tr>
            ) : (
              filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3 font-mono font-medium text-indigo-400">
                    <div>{b.id}</div>
                    <div className="text-[10px] text-slate-500">{b.venueName || "Assigned Site"}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{b.customerName}</div>
                    <div className="text-[10px] text-slate-400">{b.customerPhone}</div>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-slate-300">
                    <div>{b.rentalStart}</div>
                    <div className="text-[10px] text-slate-500">to {b.rentalEnd}</div>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold text-white">
                    ₹{((b.totalAmountPaise || 0) / 100).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-[11px] font-mono">
                    <span className="text-emerald-400">Paid: ₹{((b.advancePaidPaise || 0) / 100).toFixed(2)}</span>
                    <div className="text-rose-400 text-[10px]">Due: ₹{((b.balanceDuePaise || 0) / 100).toFixed(2)}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        b.status === BookingStatus.CONFIRMED
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                          : b.status === BookingStatus.IN_PROGRESS
                          ? "bg-blue-950 text-blue-400 border border-blue-800"
                          : "bg-slate-800 text-slate-300 border border-slate-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1">
                    <button
                      onClick={() => handleCreateInvoice(b.id)}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-[11px] font-medium transition"
                    >
                      Invoice
                    </button>
                    <select
                      value={b.status}
                      onChange={(e) => handleStatusChange(b.id, e.target.value)}
                      className="bg-slate-950 border border-slate-700 text-[10px] text-slate-300 rounded px-1 py-1"
                    >
                      <option value={BookingStatus.NEW}>NEW</option>
                      <option value={BookingStatus.CONFIRMED}>CONFIRMED</option>
                      <option value={BookingStatus.IN_PROGRESS}>IN_PROGRESS</option>
                      <option value={BookingStatus.COMPLETED}>COMPLETED</option>
                      <option value={BookingStatus.CANCELLED}>CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
