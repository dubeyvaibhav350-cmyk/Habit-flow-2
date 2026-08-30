// date.js — shared date helpers. Weekday index 0=Sunday..6=Saturday to match
// Date#getDay(), used consistently across habits, planner, workout, study and templates.

export const WEEKDAYS_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
export const WEEKDAYS_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// Monday-first ordering for the weekly-template editor (Mon..Sun), values are still 0-6 day indices.
export const WEEK_MON_FIRST = [1, 2, 3, 4, 5, 6, 0];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function pad(n) { return n < 10 ? "0" + n : "" + n; }

export function keyOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

export function todayKey() { return keyOf(new Date()); }

export function parseKey(k) {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(d, n) { const r = new Date(d); r.setDate(r.getDate() + n); return r; }

export function startOfDay(d) { const r = new Date(d); r.setHours(0, 0, 0, 0); return r; }

export function startOfWeek(d) { // Monday-start week
  const r = startOfDay(d);
  const dow = r.getDay(); // 0=Sun
  const diff = dow === 0 ? -6 : 1 - dow;
  return addDays(r, diff);
}

export function formatDayLabel(date) {
  return date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
}

export function formatShort(date) {
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

export function isToday(dateKey) { return dateKey === todayKey(); }

export function minutesBetween(t1, t2) {
  // t1/t2 are "HH:MM" strings, handles overnight (t2 < t1 means it rolls to next day)
  const [h1, m1] = t1.split(":").map(Number);
  const [h2, m2] = t2.split(":").map(Number);
  let mins = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (mins < 0) mins += 24 * 60;
  return mins;
}

export function formatDuration(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  if (h <= 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
