import { uid } from "../../lib/id.js";
import { minutesBetween } from "../../lib/date.js";

export function sanitizeEntry(e) {
  if (!e || typeof e !== "object") return null;
  if (!(typeof e.date === "string" && e.date)) return null;
  if (!(typeof e.bedTime === "string" && e.bedTime) || !(typeof e.wakeTime === "string" && e.wakeTime)) return null;
  const quality = Number.isInteger(e.quality) && e.quality >= 1 && e.quality <= 5 ? e.quality : 3;
  return {
    id: typeof e.id === "string" && e.id ? e.id : uid("sleep"),
    date: e.date,
    bedTime: e.bedTime,
    wakeTime: e.wakeTime,
    quality,
    notes: typeof e.notes === "string" ? e.notes : "",
    createdAt: typeof e.createdAt === "number" ? e.createdAt : Date.now(),
  };
}

export function sanitizeEntries(list) {
  if (!Array.isArray(list)) return [];
  const byDate = new Map();
  list.map(sanitizeEntry).filter(Boolean).forEach(e => byDate.set(e.date, e));
  return Array.from(byDate.values());
}

export function durationMinutes(entry) {
  return minutesBetween(entry.bedTime, entry.wakeTime);
}
