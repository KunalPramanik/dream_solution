"use client";

import React, { useState, useEffect } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";

const BookingStatus = {
  NEW: "NEW",
  CONFIRMED: "CONFIRMED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
};

export default function CustomerBookingsManager({ onNavigateToInvoice }) {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("table"); // "table" | "calendar"
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingInvoices, setBookingInvoices] = useState([]);
  const [loadingInvoices, setLoadingInvoices] = useState(false);
  const [creatingInvoiceId, setCreatingInvoiceId] = useState(null);
  const [bannerMsg, setBannerMsg] = useState("");

  const reloadData = async () => {
    try {
      const res = await portalFetch("/api/v1/commercial/bookings");
      setBookings(res.bookings || []);
    } catch (e) {
      if (e?.status !== 401) console.error(e);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleViewBooking = async (booking) => {
    setSelectedBooking(booking);
    setBookingInvoices([]);
    setLoadingInvoices(true);
    try {
      const res = await portalFetch(`/api/v1/billing/invoices?bookingId=${encodeURIComponent(booking.id)}`);
      setBookingInvoices(res.invoices || []);
    } catch {
      setBookingInvoices([]);
    } finally {
      setLoadingInvoices(false);
    }
  };

  const handleCreateInvoice = async (bookingId) => {
    try {
      setCreatingInvoiceId(bookingId);
      const res = await portalFetch("/api/v1/billing/invoices", {
        method: "POST",
        body: JSON.stringify({ action: "convert_booking", bookingId }),
      });
      const inv = res.invoice || res;
      setBannerMsg(`GST Invoice created: ${inv.invoiceNumber || inv.id} for ${bookingId}`);
      if (selectedBooking?.id === bookingId) {
        setBookingInvoices((prev) => [inv, ...prev]);
      }
      if (onNavigateToInvoice) {
        onNavigateToInvoice(inv.id || inv.invoiceNumber);
      }
      await reloadData();
    } catch (err) {
      setBannerMsg(`Invoice generation failed: ${err.message}`);
    } finally {
      setCreatingInvoiceId(null);
    }
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await portalFetch("/api/v1/commercial/bookings", {
        method: "PATCH",
        body: JSON.stringify({ action: "status", bookingId, newStatus }),
      });
      await reloadData();
    } catch (e) {
      setBannerMsg(`Status update failed: ${e.message}`);
    }
  };

  const filtered = bookings.filter((b) => {
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    const matchSearch =
      !search ||
      (b.id || "").toLowerCase().includes(search.toLowerCase()) ||
      (b.customerName || "").toLowerCase().includes(search.toLowerCase()) ||
      (b.customerPhone || "").includes(search);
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
            Real-time booking management, hardware allocation availability, advance payments, and one-click GST invoice
            conversion.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
              viewMode === "table" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Table View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
              viewMode === "calendar" ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Calendar View
          </button>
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

      {/* Calendar View for Visits OR Bookings Ledger Table */}
      {viewMode === "calendar" ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
          <div className="text-xs font-semibold text-slate-300">
            Scheduled Visits &amp; Rental Calendar ({filtered.length} bookings)
          </div>
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">No visits scheduled matching your filter.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(
                filtered.reduce((acc, b) => {
                  const key = b.rentalStart || "Unscheduled";
                  if (!acc[key]) acc[key] = [];
                  acc[key].push(b);
                  return acc;
                }, {})
              )
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([dateKey, dayBookings]) => (
                  <div key={dateKey} className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
                      <span className="font-mono text-xs font-bold text-indigo-400">{dateKey}</span>
                      <span className="text-[11px] text-slate-400">{dayBookings.length} visit(s)</span>
                    </div>
                    <div className="space-y-2">
                      {dayBookings.map((b) => (
                        <div key={b.id} className="p-2 rounded bg-slate-900 border border-slate-800 text-xs space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-white">{b.customerName}</span>
                            <span className="font-mono text-[10px] text-emerald-400">{b.status}</span>
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {b.venueName || "Assigned Site"} • {b.id}
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleViewBooking(b)}
                              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-[11px]"
                            >
                              View
                            </button>
                            {b.customerPhone && (
                              <a
                                href={`tel:${b.customerPhone}`}
                                className="px-2 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded text-[11px] no-underline"
                              >
                                Call
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      ) : (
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
                      <div className="text-rose-400 text-[10px]">
                        Due: ₹{((b.balanceDuePaise || 0) / 100).toFixed(2)}
                      </div>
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
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="ds-booking-actions">
                        {b.customerPhone && (
                          <a
                            href={`tel:${b.customerPhone}`}
                            className="inline-block px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded text-[11px] font-medium transition no-underline"
                          >
                            Call
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleViewBooking(b)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 rounded text-[11px] font-medium transition"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          disabled={creatingInvoiceId === b.id}
                          onClick={() => handleCreateInvoice(b.id)}
                          className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded text-[11px] font-medium transition"
                        >
                          {creatingInvoiceId === b.id ? "Creating..." : "Invoice"}
                        </button>
                      </div>
                      <select
                        value={b.status}
                        onChange={(e) => handleStatusChange(b.id, e.target.value)}
                        className="ds-booking-status ds-compact-select bg-slate-950 border border-slate-700 text-[10px] text-slate-300 rounded px-1.5 py-1"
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
      )}

      {bannerMsg && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs rounded-lg flex justify-between items-center">
          <span>✓ {bannerMsg}</span>
          <button type="button" onClick={() => setBannerMsg("")} className="text-emerald-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* Booking Details & Invoice Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-start border-b border-slate-800 pb-4">
              <div>
                <div className="text-xs font-mono text-indigo-400">{selectedBooking.id}</div>
                <h3 className="text-lg font-bold text-white mt-0.5">{selectedBooking.customerName}</h3>
                <div className="text-xs text-slate-400 mt-0.5">
                  {selectedBooking.customerPhone}{" "}
                  {selectedBooking.customerEmail ? `• ${selectedBooking.customerEmail}` : ""}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
              >
                ✕ Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-slate-400 mb-1">Venue / Site</div>
                <div className="text-white font-medium">{selectedBooking.venueName || "Assigned Site"}</div>
                {selectedBooking.venueAddress && (
                  <div className="text-slate-400 mt-0.5">{selectedBooking.venueAddress}</div>
                )}
                {selectedBooking.district && (
                  <div className="text-slate-500 mt-0.5">District: {selectedBooking.district}</div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-slate-400 mb-1">Rental Schedule</div>
                <div className="text-white font-mono">
                  {selectedBooking.rentalStart} to {selectedBooking.rentalEnd}
                </div>
                <div className="text-slate-400 mt-1">
                  Duration:{" "}
                  <span className="text-emerald-400 font-semibold">{selectedBooking.rentalDays || 1} day(s)</span>
                </div>
                <div className="text-slate-400 mt-0.5">Status: {selectedBooking.status}</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-slate-400 mb-1">Equipment &amp; Scope</div>
                <div className="text-white">
                  {selectedBooking.cameraCount
                    ? `${selectedBooking.cameraCount} Cameras`
                    : selectedBooking.serviceType || "CCTV Package"}
                </div>
                {(selectedBooking.cameraBrand || selectedBooking.cameraResolution || selectedBooking.recorderType) && (
                  <div className="text-slate-400 mt-0.5">
                    {[selectedBooking.cameraBrand, selectedBooking.cameraResolution, selectedBooking.recorderType]
                      .filter(Boolean)
                      .join(" • ")}
                  </div>
                )}
                {Array.isArray(selectedBooking.items) && selectedBooking.items.length > 0 && (
                  <ul className="mt-1.5 space-y-0.5 text-slate-300">
                    {selectedBooking.items.map((it, idx) => (
                      <li key={idx}>
                        • {it.name || it.itemName} × {it.qty || it.quantity || 1}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono">
                <div className="text-slate-400 font-sans mb-1">Payment Summary</div>
                <div className="flex justify-between text-white">
                  <span>Total:</span>
                  <span className="font-bold">₹{((selectedBooking.totalAmountPaise || 0) / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-emerald-400 mt-0.5">
                  <span>Advance Paid:</span>
                  <span>₹{((selectedBooking.advancePaidPaise || 0) / 100).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-rose-400 mt-0.5">
                  <span>Balance Due:</span>
                  <span>₹{((selectedBooking.balanceDuePaise || 0) / 100).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {selectedBooking.notes && (
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                <div className="text-slate-400 mb-1">Customer / Dispatch Notes</div>
                <div className="text-slate-200">{selectedBooking.notes}</div>
              </div>
            )}

            {selectedBooking.cameraPlan?.cameras?.length > 0 && (
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-amber-400">
                    Customer Camera Floor Plan ({selectedBooking.cameraPlan.spaceType || "site"})
                  </span>
                  <span className="text-slate-400">{selectedBooking.cameraPlan.cameras.length} camera(s) placed</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] text-slate-300">
                  {selectedBooking.cameraPlan.cameras.map((cam, idx) => (
                    <div
                      key={cam.id || idx}
                      className="px-2 py-1 rounded bg-slate-900 border border-slate-800 font-mono"
                    >
                      {cam.label || cam.id}: ({cam.x}%, {cam.y}%) • {cam.angle}°
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Linked GST Invoices</span>
                <button
                  type="button"
                  disabled={creatingInvoiceId === selectedBooking.id}
                  onClick={() => handleCreateInvoice(selectedBooking.id)}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded text-xs font-semibold transition"
                >
                  {creatingInvoiceId === selectedBooking.id ? "Creating Invoice..." : "+ Create GST Invoice"}
                </button>
              </div>
              {loadingInvoices ? (
                <div className="text-slate-400">Checking existing invoices...</div>
              ) : bookingInvoices.length === 0 ? (
                <div className="text-slate-500">No invoice generated yet for this booking.</div>
              ) : (
                <div className="space-y-1.5">
                  {bookingInvoices.map((inv) => (
                    <div
                      key={inv.invoiceNumber || inv.id}
                      className="flex items-center justify-between p-2 rounded bg-slate-900 border border-slate-800"
                    >
                      <div>
                        <span className="font-mono text-emerald-400 font-semibold">{inv.invoiceNumber}</span>
                        <span className="text-slate-400 ml-2">
                          ₹{((inv.grandTotalPaise || inv.totalPaise || 0) / 100).toFixed(2)} ({inv.status || "ISSUED"})
                        </span>
                      </div>
                      {onNavigateToInvoice && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBooking(null);
                            onNavigateToInvoice(inv.id || inv.invoiceNumber);
                          }}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px]"
                        >
                          Open in Billing
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
