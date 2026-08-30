import { uid } from "../../lib/id.js";

export const PRIORITIES = [
  { value: "low", label: "Low", color: "#0ea5e9" },
  { value: "medium", label: "Medium", color: "#f59e0b" },
  { value: "high", label: "High", color: "#e64361" },
];
export const PRIORITY_COLOR = Object.fromEntries(PRIORITIES.map(p => [p.value, p.color]));

export function sanitizeTask(t) {
  if (!t || typeof t !== "object") return null;
  if (!(typeof t.date === "string" && t.date)) return null;
  if (!(typeof t.title === "string" && t.title.trim())) return null;
  return {
    id: typeof t.id === "string" && t.id ? t.id : uid("task"),
    date: t.date,
    title: t.title.trim(),
    time: typeof t.time === "string" ? t.time : "",
    priority: PRIORITIES.some(p => p.value === t.priority) ? t.priority : "medium",
    notes: typeof t.notes === "string" ? t.notes : "",
    done: !!t.done,
    fromTemplateId: typeof t.fromTemplateId === "string" ? t.fromTemplateId : null,
    createdAt: typeof t.createdAt === "number" ? t.createdAt : Date.now(),
  };
}

export function sanitizeTasks(list) {
  return Array.isArray(list) ? list.map(sanitizeTask).filter(Boolean) : [];
}

export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (!!a.done !== !!b.done) return a.done ? 1 : -1;
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;
    return a.createdAt - b.createdAt;
  });
}
