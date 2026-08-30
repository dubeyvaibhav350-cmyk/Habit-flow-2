import { uid } from "../../lib/id.js";

export const TEMPLATE_MODULES = [
  { value: "planner", label: "Daily Planner" },
  { value: "workout", label: "Workout" },
  { value: "study", label: "Study Planner" },
];

export function sanitizeTemplateItem(t) {
  if (!t || typeof t !== "object") return null;
  const module = TEMPLATE_MODULES.some(m => m.value === t.module) ? t.module : "planner";
  const days = Array.isArray(t.days) ? t.days.filter(d => Number.isInteger(d) && d >= 0 && d <= 6) : [];
  if (!(typeof t.title === "string" && t.title.trim())) return null;
  return {
    id: typeof t.id === "string" && t.id ? t.id : uid("tpl"),
    module,
    title: t.title.trim(),
    time: typeof t.time === "string" ? t.time : "",
    notes: typeof t.notes === "string" ? t.notes : "",
    days,
    createdAt: typeof t.createdAt === "number" ? t.createdAt : Date.now(),
  };
}

export function sanitizeTemplates(list) {
  return Array.isArray(list) ? list.map(sanitizeTemplateItem).filter(Boolean) : [];
}

export function templatesForDay(templates, module, dayIndex) {
  return templates.filter(t => t.module === module && t.days.includes(dayIndex));
}
