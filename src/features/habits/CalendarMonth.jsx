import React from "react";
import { WEEKDAYS_SHORT, keyOf, todayKey } from "../../lib/date.js";
import { isScheduled } from "../../lib/habitUtils.js";

export default function CalendarMonth({ monthDate, habits, filterId }) {
  const year = monthDate.getFullYear(), month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const filtered = filterId === "all" ? habits : habits.filter(h => h.id === filterId);

  function cellInfo(date) {
    if (!date) return null;
    const k = keyOf(date);
    const relevant = filtered.filter(h => new Date(h.createdAt) <= date && isScheduled(h, date));
    if (relevant.length === 0) return { scheduled: 0, done: 0 };
    const done = relevant.filter(h => h.history[k]).length;
    return { scheduled: relevant.length, done };
  }

  const today = todayKey();

  return (
    <div>
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS_SHORT.map(d => <div key={d} className="text-center text-xs font-medium text-[var(--on-surface-muted)]">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((date, i) => {
          if (!date) return <div key={i} />;
          const info = cellInfo(date);
          const isToday = keyOf(date) === today;
          const isFuture = date > new Date();
          let bg = "transparent", color = "var(--on-surface-variant)";
          if (info && info.scheduled > 0 && !isFuture) {
            const ratio = info.done / info.scheduled;
            if (ratio >= 1) { bg = "var(--primary)"; color = "#fff"; }
            else if (ratio > 0) { bg = "var(--warning)"; color = "#fff"; }
            else { bg = "var(--danger-container)"; color = "var(--on-danger-container)"; }
          }
          return (
            <div key={i} className="aspect-square flex items-center justify-center">
              <div className="w-full h-full rounded-lg flex items-center justify-center text-xs font-medium"
                style={{ backgroundColor: bg, color, boxShadow: isToday ? `0 0 0 2px var(--surface), 0 0 0 3.5px var(--on-surface-muted)` : "none" }}>
                {date.getDate()}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
