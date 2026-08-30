import { uid } from "../../lib/id.js";

export function sanitizeExercise(e) {
  if (!e || typeof e !== "object") return null;
  if (!(typeof e.name === "string" && e.name.trim())) return null;
  return {
    id: typeof e.id === "string" && e.id ? e.id : uid("ex"),
    name: e.name.trim(),
    sets: typeof e.sets === "number" && e.sets >= 0 ? e.sets : (Number(e.sets) || 0),
    reps: typeof e.reps === "number" && e.reps >= 0 ? e.reps : (Number(e.reps) || 0),
    weight: e.weight === "" || e.weight === null || e.weight === undefined ? "" : (Number(e.weight) || 0),
    notes: typeof e.notes === "string" ? e.notes : "",
  };
}

export function sanitizeSession(s) {
  if (!s || typeof s !== "object") return null;
  if (!(typeof s.date === "string" && s.date)) return null;
  const exercises = Array.isArray(s.exercises) ? s.exercises.map(sanitizeExercise).filter(Boolean) : [];
  return {
    id: typeof s.id === "string" && s.id ? s.id : uid("wo"),
    date: s.date,
    title: typeof s.title === "string" && s.title.trim() ? s.title.trim() : "Workout",
    exercises,
    durationMin: Number.isInteger(s.durationMin) ? s.durationMin : (Number(s.durationMin) || 0),
    notes: typeof s.notes === "string" ? s.notes : "",
    fromTemplateId: typeof s.fromTemplateId === "string" ? s.fromTemplateId : null,
    createdAt: typeof s.createdAt === "number" ? s.createdAt : Date.now(),
  };
}

export function sanitizeSessions(list) {
  return Array.isArray(list) ? list.map(sanitizeSession).filter(Boolean) : [];
}

// Names the user has typed before, most recent first, deduped — a convenience
// "recently used" list derived purely from their own data, never preloaded.
export function recentExerciseNames(sessions, limit = 12) {
  const seen = new Map();
  [...sessions].sort((a, b) => b.createdAt - a.createdAt).forEach(s => {
    s.exercises.forEach(e => { if (!seen.has(e.name.toLowerCase())) seen.set(e.name.toLowerCase(), e.name); });
  });
  return Array.from(seen.values()).slice(0, limit);
}
