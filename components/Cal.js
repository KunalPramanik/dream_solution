"use client";
import { useState } from "react";
import { getTodayIST } from "../lib/time";

const pad = (n) => String(n).padStart(2, "0");
const toDateStr = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

export default function Cal({ from, to, onPick, booked = {}, total = 16 }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = getTodayIST();
    const [y, m] = today.split("-").map(Number);
    return new Date(y, m - 1, 1);
  });

  const y = currentMonth.getFullYear();
  const mo = currentMonth.getMonth();
  const firstDay = new Date(y, mo, 1).getDay();
  const daysInMonth = new Date(y, mo + 1, 0).getDate();
  const todayStr = getTodayIST();

  const cells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const pick = (dateStr) => {
    if (!from || to || dateStr < from) {
      onPick(dateStr, "");
    } else {
      onPick(from, dateStr);
    }
  };

  const prevMonth = () => setCurrentMonth(new Date(y, mo - 1, 1));
  const nextMonth = () => setCurrentMonth(new Date(y, mo + 1, 1));

  const monthLabel = currentMonth.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="cal" role="region" aria-label="Camera Rental Availability Calendar">
      <div className="calh">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          style={{ minWidth: 44, minHeight: 44 }}
        >
          ‹
        </button>
        <b>{monthLabel}</b>
        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          style={{ minWidth: 44, minHeight: 44 }}
        >
          ›
        </button>
      </div>

      <div className="calg">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, i) => (
          <i key={i} title={day}>
            {day.slice(0, 1)}
          </i>
        ))}

        {cells.map((dayNum, i) => {
          if (!dayNum) return <span key={`empty-${i}`} aria-hidden="true" />;

          const dateStr = toDateStr(y, mo, dayNum);
          const bookedCount = booked[dateStr] || 0;
          const freeCount = Math.max(0, total - bookedCount);
          const isFull = freeCount <= 0;
          const isPast = dateStr < todayStr;
          const isSelected = from && dateStr >= from && dateStr <= (to || from);

          const ariaDesc = `${dayNum} ${monthLabel}: ${isPast ? "Past date" : isFull ? "High demand — multi-booking open" : `${freeCount} cameras available`}`;

          return (
            <button
              type="button"
              key={dateStr}
              disabled={isPast}
              className={`${isSelected ? "on " : ""}${isFull ? "full" : ""}`}
              aria-label={ariaDesc}
              title={ariaDesc}
              onClick={() => pick(dateStr)}
              style={{ minHeight: 44, touchAction: "manipulation" }}
            >
              <span>{dayNum}</span>
              <small aria-hidden="true">{isPast ? "" : freeCount}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
