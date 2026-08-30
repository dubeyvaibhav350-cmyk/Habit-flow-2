import { uid } from "../../lib/id.js";

export function sanitizeSession(s) {
  if (!s || typeof s !== "object") return null;
  if (!(typeof s.date === "string" && s.date)) return null;
  if (!(typeof s.subject === "string" && s.subject.trim())) return null;
  return {
    id: typeof s.id === "string" && s.id ? s.id : uid("study"),
    date: s.date,
    subject: s.subject.trim(),
    topic: typeof s.topic === "string" ? s.topic : "",
    time: typeof s.time === "string" ? s.time : "",
    durationMin: Number.isInteger(s.durationMin) ? s.durationMin : (Number(s.durationMin) || 0),
    done: !!s.done,
    fromTemplateId: typeof s.fromTemplateId === "string" ? s.fromTemplateId : null,
    createdAt: typeof s.createdAt === "number" ? s.createdAt : Date.now(),
  };
}

export function sanitizeSessions(list) {
  return Array.isArray(list) ? list.map(sanitizeSession).filter(Boolean) : [];
}

export function sortStudy(list) {
  return [...list].sort((a, b) => {
    if (!!a.done !== !!b.done) return a.done ? 1 : -1;
    if (a.time && b.time) return a.time.localeCompare(b.time);
    if (a.time) return -1;
    if (b.time) return 1;
    return a.createdAt - b.createdAt;
  });
}

export function recentSubjects(sessions, limit = 10) {
  const seen = new Map();
  [...sessions].sort((a, b) => b.createdAt - a.createdAt).forEach(s => {
    if (!seen.has(s.subject.toLowerCase())) seen.set(s.subject.toLowerCase(), s.subject);
  });
  return Array.from(seen.values()).slice(0, limit);
}
