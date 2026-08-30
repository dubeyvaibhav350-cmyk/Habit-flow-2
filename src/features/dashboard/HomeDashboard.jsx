import React from "react";
import { BookOpen, Check, ChevronRight, Dumbbell, Droplet, Flame, ListChecks, Moon, NotebookPen } from "lucide-react";
import { Screen, Card, ProgressRing, EmptyState } from "../../ui/primitives.jsx";
import { COLOR_HEX, currentStreak, isScheduled } from "../../lib/habitUtils.js";
import { addDays, formatDuration, keyOf, todayKey } from "../../lib/date.js";
import { durationMinutes } from "../sleep/sleepUtils.js";
import { WATER_GOAL_GLASSES } from "../nutrition/nutritionUtils.js";
import { MOOD_MAP } from "../journal/journalUtils.js";

function QuickCard({ icon, iconBg, iconColor, label, value, detail, onClick }) {
  return (
    <Card onClick={onClick} className="p-3.5 flex flex-col gap-2">
      <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: iconBg }}>
        {React.cloneElement(icon, { size: 16, color: iconColor })}
      </div>
      <div>
        <p className="text-xs font-medium text-[var(--on-surface-muted)]">{label}</p>
        <p className="text-base font-bold text-[var(--on-surface)] truncate">{value}</p>
        {detail && <p className="text-[11px] text-[var(--on-surface-muted)] mt-0.5">{detail}</p>}
      </div>
    </Card>
  );
}

export default function HomeDashboard({
  habitsState, toggleHabit, plannerTasks, workoutSessions, studySessions, nutritionState, sleepEntries, journalEntries,
  onNavigate,
}) {
  const today = new Date();
  const tKey = todayKey();
  const hour = today.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const dateLabel = today.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  const scheduledToday = habitsState.habits.filter(h => isScheduled(h, today));
  const doneToday = scheduledToday.filter(h => h.history[tKey]).length;
  const pct = scheduledToday.length ? Math.round((doneToday / scheduledToday.length) * 100) : 0;
  const bestActiveStreak = habitsState.habits.reduce((m, h) => Math.max(m, currentStreak(h)), 0);

  let motivational;
  if (scheduledToday.length === 0) motivational = "Add a habit to start your streak today.";
  else if (pct === 100) motivational = "Every habit done. That's a perfect day.";
  else if (pct >= 50) motivational = "Past the halfway mark — keep it going.";
  else if (pct > 0) motivational = "Good start. A few more to go.";
  else motivational = "Your habits are waiting for you today.";

  const todayTasks = plannerTasks.filter(t => t.date === tKey);
  const tasksDone = todayTasks.filter(t => t.done).length;

  const todayWorkouts = workoutSessions.filter(s => s.date === tKey);

  const todayStudyMin = studySessions.filter(s => s.date === tKey).reduce((s, x) => s + (x.durationMin || 0), 0);

  const waterCount = nutritionState.water[tKey] || 0;

  const yesterdayKey = keyOf(addDays(today, -1));
  const sleepEntry = sleepEntries.find(e => e.date === tKey || e.date === yesterdayKey);

  const todayJournal = journalEntries.filter(e => e.date === tKey);
  const latestMood = todayJournal.length ? MOOD_MAP[todayJournal[0].mood] : null;

  return (
    <Screen>
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--on-surface-muted)]">{dateLabel}</p>
          <h1 className="text-2xl font-bold mt-0.5 tracking-tight text-[var(--on-surface)]">{greeting}</h1>
        </div>
        <ProgressRing pct={pct} size={58} stroke={6}>
          <span className="text-xs font-bold text-[var(--on-surface)]">{pct}%</span>
        </ProgressRing>
      </div>

      <Card className="p-3.5 mb-5 flex items-center gap-2.5" style={{ backgroundColor: "var(--primary-container)", borderColor: "transparent" }}>
        <span className="text-lg">💬</span>
        <p className="text-sm font-medium" style={{ color: "var(--on-primary-container)" }}>{motivational}</p>
        {bestActiveStreak > 0 && (
          <span className="flex items-center gap-0.5 text-xs font-bold shrink-0 ml-auto" style={{ color: "var(--on-primary-container)" }}>
            <Flame size={13} strokeWidth={2.5} />{bestActiveStreak}
          </span>
        )}
      </Card>

      <div className="grid grid-cols-2 gap-2.5 mb-6">
        <QuickCard icon={<ListChecks />} iconBg="#dbeafe" iconColor="#0ea5e9" label="Planner" value={`${tasksDone}/${todayTasks.length}`} detail="tasks today" onClick={() => onNavigate("planner")} />
        <QuickCard icon={<Dumbbell />} iconBg="var(--primary-container)" iconColor="var(--on-primary-container)" label="Workout" value={todayWorkouts.length ? `${todayWorkouts.length} logged` : "None yet"} detail={todayWorkouts.length ? todayWorkouts.map(w => w.title).slice(0, 1).join(", ") : "log a session"} onClick={() => onNavigate("workout")} />
        <QuickCard icon={<BookOpen />} iconBg="#ede9fe" iconColor="#8b5cf6" label="Study" value={todayStudyMin ? formatDuration(todayStudyMin) : "None yet"} detail="planned today" onClick={() => onNavigate("study")} />
        <QuickCard icon={<Droplet />} iconBg="#e0f2fe" iconColor="#0ea5e9" label="Water" value={`${waterCount}/${WATER_GOAL_GLASSES}`} detail="glasses" onClick={() => onNavigate("nutrition")} />
        <QuickCard icon={<Moon />} iconBg="#ede9fe" iconColor="#8b5cf6" label="Sleep" value={sleepEntry ? formatDuration(durationMinutes(sleepEntry)) : "Not logged"} detail="last night" onClick={() => onNavigate("sleep")} />
        <QuickCard icon={<NotebookPen />} iconBg="#fce7f3" iconColor="#ec4899" label="Journal" value={latestMood ? `${latestMood.emoji} ${latestMood.label}` : "Not logged"} detail={`${todayJournal.length} ${todayJournal.length === 1 ? "entry" : "entries"} today`} onClick={() => onNavigate("journal")} />
      </div>

      <div className="flex items-center justify-between mb-3 mt-1">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--on-surface-variant)]">Today's habits</h2>
        <button onClick={() => onNavigate("habits")} className="text-xs font-semibold flex items-center gap-0.5" style={{ color: "var(--primary)" }}>
          See all <ChevronRight size={13} />
        </button>
      </div>

      {scheduledToday.length === 0 ? (
        <EmptyState icon="🌤️" title="Nothing scheduled today" body="Add a habit to see it here." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {scheduledToday.slice(0, 4).map(h => {
            const hex = COLOR_HEX[h.color];
            const doneNow = !!h.history[tKey];
            return (
              <Card key={h.id} className="p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-base shrink-0" style={{ backgroundColor: hex + "22" }}>{h.emoji}</div>
                <p className="flex-1 min-w-0 truncate text-sm font-medium text-[var(--on-surface)]">{h.name}</p>
                <button onClick={() => toggleHabit(h.id)} aria-label={doneNow ? "Mark incomplete" : "Mark complete"}
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-transform active:scale-90 ${doneNow ? "text-white pop-check" : "text-transparent"}`}
                  style={doneNow ? { backgroundColor: hex, borderColor: hex } : { borderColor: "var(--outline)" }}>
                  <Check size={14} strokeWidth={3} />
                </button>
              </Card>
            );
          })}
        </div>
      )}
    </Screen>
  );
}
