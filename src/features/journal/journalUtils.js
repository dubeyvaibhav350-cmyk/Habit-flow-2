import { uid } from "../../lib/id.js";

export const MOODS = [
  { value: "great", emoji: "😄", label: "Great" },
  { value: "good", emoji: "🙂", label: "Good" },
  { value: "okay", emoji: "😐", label: "Okay" },
  { value: "low", emoji: "😕", label: "Low" },
  { value: "rough", emoji: "😞", label: "Rough" },
];
export const MOOD_MAP = Object.fromEntries(MOODS.map(m => [m.value, m]));

export function sanitizeEntry(e) {
  if (!e || typeof e !== "object") return null;
  if (!(typeof e.date === "string" && e.date)) return null;
  if (!(typeof e.text === "string" && e.text.trim())) return null;
  return {
    id: typeof e.id === "string" && e.id ? e.id : uid("journal"),
    date: e.date,
    mood: MOODS.some(m => m.value === e.mood) ? e.mood : "okay",
    text: e.text.trim(),
    createdAt: typeof e.createdAt === "number" ? e.createdAt : Date.now(),
  };
}

export function sanitizeEntries(list) {
  return Array.isArray(list) ? list.map(sanitizeEntry).filter(Boolean) : [];
}
