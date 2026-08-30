// habitUtils.js — habit domain logic, extracted verbatim (same behavior, same
// storage key) from the original HabitFlow so existing installs keep working
// and existing localStorage data is preserved untouched.
import { addDays, keyOf, pad, startOfDay, todayKey } from "./date.js";

export const EMOJIS = ["🏃", "💧", "📚", "🧘", "🥗", "😴", "✍️", "🎯", "🧹", "🎨", "💪", "🚭", "🎧", "🧠", "💊", "🌱"];
export const COLORS = ["emerald", "sky", "violet", "amber", "rose", "orange", "teal", "fuchsia"];
export const COLOR_HEX = { emerald: "#10b981", sky: "#0ea5e9", violet: "#8b5cf6", amber: "#f59e0b", rose: "#f43f5e", orange: "#f97316", teal: "#14b8a6", fuchsia: "#d946ef" };

// Same key the original single-file app used — DO NOT change, it's what keeps
// existing users' habits, XP, achievements, and theme choice intact.
export const HABITS_STORAGE_KEY = "habitflow:state";

export const ACHIEVEMENTS = [
  { id: "first_step", name: "First step", desc: "Complete your first habit", icon: "🌱", check: s => s.totalCompletions >= 1 },
  { id: "three_day", name: "3-day streak", desc: "Reach a 3-day streak on any habit", icon: "🔥", check: s => s.bestStreakAny >= 3 },
  { id: "week_warrior", name: "Week warrior", desc: "Reach a 7-day streak", icon: "⚡", check: s => s.bestStreakAny >= 7 },
  { id: "consistency", name: "Consistency champion", desc: "Reach a 30-day streak", icon: "🏆", check: s => s.bestStreakAny >= 30 },
  { id: "perfect_day", name: "Perfect day", desc: "Complete every habit scheduled in a day", icon: "✨", check: s => s.hadPerfectDay },
  { id: "collector", name: "Habit collector", desc: "Create 5 habits", icon: "📚", check: s => s.habitCount >= 5 },
  { id: "century", name: "Century club", desc: "Log 100 total completions", icon: "💯", check: s => s.totalCompletions >= 100 },
  { id: "leveled_up", name: "Leveling up", desc: "Reach level 5", icon: "⭐", check: s => s.level >= 5 },
];

export function isScheduled(habit, date) {
  if (habit.frequency.type === "daily") return true;
  return habit.frequency.days.includes(date.getDay());
}

export function currentStreak(habit) {
  let cursor = startOfDay(new Date());
  const created = startOfDay(new Date(habit.createdAt));
  if (isScheduled(habit, cursor) && !habit.history[keyOf(cursor)]) cursor = addDays(cursor, -1);
  let count = 0, guard = 0;
  while (cursor >= created && guard < 3650) {
    guard++;
    if (isScheduled(habit, cursor)) {
      if (habit.history[keyOf(cursor)]) { count++; cursor = addDays(cursor, -1); }
      else break;
    } else cursor = addDays(cursor, -1);
  }
  return count;
}

export function bestStreak(habit) {
  const start = startOfDay(new Date(habit.createdAt));
  const end = startOfDay(new Date());
  let cursor = new Date(start), run = 0, best = 0, guard = 0;
  while (cursor <= end && guard < 3650) {
    guard++;
    if (isScheduled(habit, cursor)) {
      if (habit.history[keyOf(cursor)]) { run++; best = Math.max(best, run); }
      else run = 0;
    }
    cursor = addDays(cursor, 1);
  }
  return best;
}

export function scheduledCountSince(habit) {
  const start = startOfDay(new Date(habit.createdAt));
  const end = startOfDay(new Date());
  let cursor = new Date(start), count = 0, guard = 0;
  while (cursor <= end && guard < 3650) { guard++; if (isScheduled(habit, cursor)) count++; cursor = addDays(cursor, 1); }
  return count;
}

export function totalCompletionsFor(habit) { return Object.values(habit.history).filter(Boolean).length; }

export function completionPct(habit) {
  const scheduled = scheduledCountSince(habit);
  if (scheduled === 0) return 0;
  return Math.round((totalCompletionsFor(habit) / scheduled) * 100);
}

export function computeGlobalStats(habits, xp) {
  const totalCompletions = habits.reduce((s, h) => s + totalCompletionsFor(h), 0);
  const bestStreakAny = habits.reduce((m, h) => Math.max(m, bestStreak(h)), 0);
  const habitCount = habits.length;
  const level = Math.floor(xp / 100) + 1;
  const now = new Date();
  const scheduledToday = habits.filter(h => isScheduled(h, now));
  const hadPerfectDay = scheduledToday.length > 0 && scheduledToday.every(h => h.history[todayKey()]);
  return { totalCompletions, bestStreakAny, habitCount, level, hadPerfectDay };
}

export function sanitizeHabit(h) {
  if (!h || typeof h !== "object") return null;
  const freqType = h.frequency && h.frequency.type === "weekly" ? "weekly" : "daily";
  const freqDays = h.frequency && Array.isArray(h.frequency.days) ? h.frequency.days.filter(d => Number.isInteger(d) && d >= 0 && d <= 6) : [];
  const goal = h.goal && h.goal.target ? { target: h.goal.target, unit: typeof h.goal.unit === "string" && h.goal.unit ? h.goal.unit : "times" } : null;
  const history = {};
  if (h.history && typeof h.history === "object") {
    Object.keys(h.history).forEach(k => { if (h.history[k]) history[k] = true; });
  }
  return {
    id: typeof h.id === "string" && h.id ? h.id : ("h_" + Date.now() + "_" + Math.floor(Math.random() * 99999)),
    name: typeof h.name === "string" && h.name.trim() ? h.name.trim() : "Untitled habit",
    emoji: typeof h.emoji === "string" && h.emoji ? h.emoji : "⭐",
    color: COLORS.includes(h.color) ? h.color : "emerald",
    frequency: { type: freqType, days: freqDays },
    reminderTime: typeof h.reminderTime === "string" ? h.reminderTime : "",
    goal,
    history,
    createdAt: typeof h.createdAt === "number" && !isNaN(h.createdAt) ? h.createdAt : Date.now(),
  };
}

export function sanitizeHabits(list) {
  return Array.isArray(list) ? list.map(sanitizeHabit).filter(Boolean) : [];
}

export function seedHabits() {
  const now = Date.now();
  const mk = (offsets) => { const h = {}; offsets.forEach(o => { h[keyOf(addDays(new Date(), o))] = true; }); return h; };
  return [
    { id: "seed1", name: "Morning run", emoji: "🏃", color: "emerald", frequency: { type: "daily", days: [] }, reminderTime: "07:00", goal: { target: 30, unit: "minutes" }, history: mk([-1, -2, -3, -5, -6]), createdAt: now - 9 * 86400000 },
    { id: "seed2", name: "Read", emoji: "📚", color: "violet", frequency: { type: "daily", days: [] }, reminderTime: "", goal: { target: 20, unit: "pages" }, history: mk([-1, -2]), createdAt: now - 6 * 86400000 },
    { id: "seed3", name: "Gym session", emoji: "💪", color: "amber", frequency: { type: "weekly", days: [1, 3, 5] }, reminderTime: "18:00", goal: null, history: mk([-2, -4]), createdAt: now - 13 * 86400000 },
  ];
}

export function sanitizeHabitState(parsed) {
  const cleanHabits = sanitizeHabits(parsed && parsed.habits);
  return {
    habits: cleanHabits,
    xp: parsed && typeof parsed.xp === "number" && !isNaN(parsed.xp) ? parsed.xp : 0,
    achievements: parsed && Array.isArray(parsed.achievements) ? parsed.achievements.filter(id => ACHIEVEMENTS.some(a => a.id === id)) : [],
    settings: parsed && parsed.settings && typeof parsed.settings === "object" ? { remindersEnabled: !!parsed.settings.remindersEnabled } : { remindersEnabled: false },
    theme: parsed && parsed.theme === "dark" ? "dark" : (parsed && parsed.theme === "light" ? "light" : undefined),
  };
}

export const pad2 = pad;
