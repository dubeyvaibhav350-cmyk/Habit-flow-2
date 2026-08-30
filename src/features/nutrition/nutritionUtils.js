import { uid } from "../../lib/id.js";

export const MEAL_TYPES = [
  { value: "breakfast", label: "Breakfast", icon: "🍳" },
  { value: "lunch", label: "Lunch", icon: "🥗" },
  { value: "dinner", label: "Dinner", icon: "🍝" },
  { value: "snack", label: "Snack", icon: "🍎" },
];

export const WATER_GOAL_GLASSES = 8;

export function sanitizeMeal(m) {
  if (!m || typeof m !== "object") return null;
  if (!(typeof m.date === "string" && m.date)) return null;
  if (!(typeof m.name === "string" && m.name.trim())) return null;
  return {
    id: typeof m.id === "string" && m.id ? m.id : uid("meal"),
    date: m.date,
    mealType: MEAL_TYPES.some(t => t.value === m.mealType) ? m.mealType : "snack",
    name: m.name.trim(),
    calories: m.calories === "" || m.calories === null || m.calories === undefined ? "" : (Number(m.calories) || 0),
    notes: typeof m.notes === "string" ? m.notes : "",
    createdAt: typeof m.createdAt === "number" ? m.createdAt : Date.now(),
  };
}

export function sanitizeNutritionState(parsed) {
  const meals = Array.isArray(parsed && parsed.meals) ? parsed.meals.map(sanitizeMeal).filter(Boolean) : [];
  const waterRaw = parsed && parsed.water && typeof parsed.water === "object" ? parsed.water : {};
  const water = {};
  Object.keys(waterRaw).forEach(k => {
    const n = Number(waterRaw[k]);
    if (Number.isFinite(n) && n >= 0) water[k] = Math.round(n);
  });
  return { meals, water };
}
