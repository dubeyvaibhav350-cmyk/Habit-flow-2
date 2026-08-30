import React, { useMemo } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Trophy } from "lucide-react";
import { Screen, TopBar, Card, SectionHeader, EmptyState } from "../../ui/primitives.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { addDays, formatDuration, keyOf } from "../../lib/date.js";
import { ACHIEVEMENTS, isScheduled, computeGlobalStats } from "../../lib/habitUtils.js";
import { durationMinutes } from "../sleep/sleepUtils.js";
import { MOODS } from "../journal/journalUtils.js";

function last7Days() {
  return Array.from({ length: 7 }, (_, i) => addDays(new Date(), -(6 - i)));
}

function MiniChart({ title, children, empty }) {
  return (
    <Card className="p-4 mb-4">
      <p className="text-sm font-semibold mb-3 text-[var(--on-surface)]">{title}</p>
      {empty ? (
        <p className="text-xs text-center py-8 text-[var(--on-surface-muted)]">Not enough data yet — check back after a few days of logging.</p>
      ) : (
        <div style={{ width: "100%", height: 150 }}>
          <ResponsiveContainer>{children}</ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}

export default function ProgressScreen({ onBack, habitsState, plannerTasks, workoutSessions, studySessions, sleepEntries, journalEntries }) {
  const { isDark } = useTheme();
  const axisColor = isDark ? "#8a919a" : "#8a919a";
  const gridColor = isDark ? "#23272e" : "#f1f3f6";
  const days = useMemo(() => last7Days(), []);

  const level = Math.floor(habitsState.xp / 100) + 1;
  const xpIntoLevel = habitsState.xp % 100;
  const unlockedCount = habitsState.achievements.length;

  const habitWeekData = useMemo(() => days.map(date => {
    const k = keyOf(date);
    const scheduled = habitsState.habits.filter(h => new Date(h.createdAt) <= date && isScheduled(h, date));
    const done = scheduled.filter(h => h.history[k]).length;
    return { day: date.toLocaleDateString(undefined, { weekday: "short" }), pct: scheduled.length ? Math.round((done / scheduled.length) * 100) : 0 };
  }), [days, habitsState.habits]);

  const plannerWeekData = useMemo(() => days.map(date => {
    const k = keyOf(date);
    const dayTasks = plannerTasks.filter(t => t.date === k);
    const done = dayTasks.filter(t => t.done).length;
    return { day: date.toLocaleDateString(undefined, { weekday: "short" }), pct: dayTasks.length ? Math.round((done / dayTasks.length) * 100) : 0 };
  }), [days, plannerTasks]);

  const workoutWeekData = useMemo(() => days.map(date => {
    const k = keyOf(date);
    const count = workoutSessions.filter(s => s.date === k).length;
    return { day: date.toLocaleDateString(undefined, { weekday: "short" }), sessions: count };
  }), [days, workoutSessions]);

  const studyWeekData = useMemo(() => days.map(date => {
    const k = keyOf(date);
    const mins = studySessions.filter(s => s.date === k).reduce((sum, s) => sum + (s.durationMin || 0), 0);
    return { day: date.toLocaleDateString(undefined, { weekday: "short" }), minutes: mins };
  }), [days, studySessions]);

  const sleepWeekData = useMemo(() => days.map(date => {
    const k = keyOf(date);
    const entry = sleepEntries.find(e => e.date === k);
    return { day: date.toLocaleDateString(undefined, { weekday: "short" }), hours: entry ? Math.round((durationMinutes(entry) / 60) * 10) / 10 : 0 };
  }), [days, sleepEntries]);

  const moodValue = { rough: 1, low: 2, okay: 3, good: 4, great: 5 };
  const moodWeekData = useMemo(() => days.map(date => {
    const k = keyOf(date);
    const dayEntries = journalEntries.filter(e => e.date === k);
    const avg = dayEntries.length ? dayEntries.reduce((s, e) => s + moodValue[e.mood], 0) / dayEntries.length : null;
    return { day: date.toLocaleDateString(undefined, { weekday: "short" }), mood: avg ? Math.round(avg * 10) / 10 : null };
  }), [days, journalEntries]);

  const hasWorkoutData = workoutWeekData.some(d => d.sessions > 0);
  const hasStudyData = studyWeekData.some(d => d.minutes > 0);
  const hasSleepData = sleepWeekData.some(d => d.hours > 0);
  const hasMoodData = moodWeekData.some(d => d.mood !== null);
  const hasPlannerData = plannerTasks.length > 0;
  const totalStudyMinutes = studyWeekData.reduce((s, d) => s + d.minutes, 0);

  return (
    <Screen>
      <TopBar title="Progress" subtitle="Last 7 days across every section" onBack={onBack} />

      <Card className="p-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-semibold flex items-center gap-1.5 text-[var(--on-surface)]"><Trophy size={14} style={{ color: "var(--warning)" }} /> Level {level}</p>
          <p className="text-xs text-[var(--on-surface-muted)]">{xpIntoLevel}/100 XP · {unlockedCount}/{ACHIEVEMENTS.length} badges</p>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden bg-[var(--surface-container-high)]">
          <div className="h-full rounded-full" style={{ width: `${xpIntoLevel}%`, backgroundColor: "var(--warning)", transition: "width .6s ease" }} />
        </div>
      </Card>

      <MiniChart title="Habits completed">
        <BarChart data={habitWeekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} domain={[0, 100]} />
          <Tooltip contentStyle={{ background: "var(--surface-container-high)", border: "none", borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v}%`, "Completed"]} />
          <Bar dataKey="pct" fill="var(--primary)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </MiniChart>

      <MiniChart title="Planner tasks completed" empty={!hasPlannerData}>
        <BarChart data={plannerWeekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} domain={[0, 100]} />
          <Tooltip contentStyle={{ background: "var(--surface-container-high)", border: "none", borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v}%`, "Completed"]} />
          <Bar dataKey="pct" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
        </BarChart>
      </MiniChart>

      <MiniChart title="Workout sessions" empty={!hasWorkoutData}>
        <BarChart data={workoutWeekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: "var(--surface-container-high)", border: "none", borderRadius: 10, fontSize: 12 }} formatter={(v) => [v, "Sessions"]} />
          <Bar dataKey="sessions" fill="#f59e0b" radius={[6, 6, 0, 0]} />
        </BarChart>
      </MiniChart>

      <MiniChart title={`Study time${totalStudyMinutes ? ` · ${formatDuration(totalStudyMinutes)} this week` : ""}`} empty={!hasStudyData}>
        <BarChart data={studyWeekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: "var(--surface-container-high)", border: "none", borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v} min`, "Studied"]} />
          <Bar dataKey="minutes" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
        </BarChart>
      </MiniChart>

      <MiniChart title="Sleep duration (hours)" empty={!hasSleepData}>
        <LineChart data={sleepWeekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: "var(--surface-container-high)", border: "none", borderRadius: 10, fontSize: 12 }} formatter={(v) => [`${v}h`, "Slept"]} />
          <Line type="monotone" dataKey="hours" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
        </LineChart>
      </MiniChart>

      <MiniChart title="Mood trend" empty={!hasMoodData}>
        <LineChart data={moodWeekData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 11, fill: axisColor }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: "var(--surface-container-high)", border: "none", borderRadius: 10, fontSize: 12 }} formatter={(v) => [MOODS.find(m => moodValue[m.value] === Math.round(v))?.label || v, "Mood"]} />
          <Line type="monotone" dataKey="mood" stroke="#ec4899" strokeWidth={2.5} dot={{ r: 3 }} connectNulls />
        </LineChart>
      </MiniChart>
    </Screen>
  );
}
