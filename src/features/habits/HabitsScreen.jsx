import React, { useState } from "react";
import { ArrowLeft, Calendar as CalendarIcon, Check, Flame, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { Screen, TopBar, Card, FAB, Sheet, ConfirmDialog, EmptyState, ProgressBar, StatTile, MonthNav, IconButton } from "../../ui/primitives.jsx";
import { COLOR_HEX, currentStreak, bestStreak, completionPct, totalCompletionsFor, isScheduled } from "../../lib/habitUtils.js";
import { MONTHS, todayKey } from "../../lib/date.js";
import HabitForm from "./HabitForm.jsx";
import CalendarMonth from "./CalendarMonth.jsx";

function HabitCard({ habit, onToggle, onOpen }) {
  const hex = COLOR_HEX[habit.color];
  const streak = currentStreak(habit);
  const pct = completionPct(habit);
  const doneToday = !!habit.history[todayKey()];

  return (
    <Card className="p-3.5 flex items-center gap-3">
      <button onClick={() => onOpen(habit.id)} className="flex items-center gap-3 flex-1 min-w-0 text-left">
        <div className="w-11 h-11 rounded-full flex items-center justify-center text-lg shrink-0" style={{ backgroundColor: hex + "22" }}>
          <span>{habit.emoji}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="font-semibold text-base truncate text-[var(--on-surface)]">{habit.name}</p>
            {streak > 0 && (
              <span className="flex items-center gap-0.5 text-xs font-semibold shrink-0" style={{ color: "var(--warning)" }}>
                <Flame size={12} strokeWidth={2.5} />{streak}
              </span>
            )}
          </div>
          <div className="mt-1.5"><ProgressBar pct={pct} color={hex} /></div>
        </div>
      </button>
      <button onClick={() => onToggle(habit.id)} aria-label={doneToday ? "Mark incomplete" : "Mark complete"}
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-transform active:scale-90 ${doneToday ? "text-white pop-check" : "text-transparent"}`}
        style={doneToday ? { backgroundColor: hex, borderColor: hex } : { borderColor: "var(--outline)" }}>
        <Check size={18} strokeWidth={3} />
      </button>
    </Card>
  );
}

function TodayList({ habits, onToggle, onOpen, onOpenCalendar }) {
  const today = new Date();
  const scheduledToday = habits.filter(h => isScheduled(h, today));
  const doneToday = scheduledToday.filter(h => h.history[todayKey()]).length;

  return (
    <Screen>
      <TopBar title="Habits" subtitle={`${doneToday}/${scheduledToday.length} today`}
        trailing={<IconButton onClick={onOpenCalendar} aria-label="Calendar"><CalendarIcon size={16} /></IconButton>} />

      {scheduledToday.length === 0 ? (
        <EmptyState icon="🌤️" title="Nothing scheduled today" body="Habits you add will show up here on the days they're due." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {scheduledToday.map(h => <HabitCard key={h.id} habit={h} onToggle={onToggle} onOpen={onOpen} />)}
        </div>
      )}

      {habits.length > scheduledToday.length && (
        <p className="text-xs text-center mt-4 text-[var(--on-surface-muted)]">{habits.length - scheduledToday.length} more habit{habits.length - scheduledToday.length !== 1 ? "s" : ""} not scheduled today</p>
      )}
      <div className="h-16" />
    </Screen>
  );
}

function HabitDetails({ habit, onBack, onEdit, onDelete, onToggle }) {
  const [monthDate, setMonthDate] = useState(new Date());
  const streak = currentStreak(habit);
  const best = bestStreak(habit);
  const pct = completionPct(habit);
  const total = totalCompletionsFor(habit);
  const hex = COLOR_HEX[habit.color];
  const doneToday = !!habit.history[todayKey()];

  const metrics = [
    { label: "Current streak", value: streak, suffix: "days", icon: <Flame size={12} /> },
    { label: "Best streak", value: best, suffix: "days" },
    { label: "Completion", value: pct, suffix: "%" },
    { label: "Total logged", value: total, suffix: "times" },
  ];

  return (
    <Screen>
      <div className="flex items-center gap-3 mb-5">
        <button onClick={onBack} className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)]"><ArrowLeft size={17} /></button>
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-base shrink-0" style={{ backgroundColor: hex + "22" }}>{habit.emoji}</div>
          <h1 className="text-lg font-bold truncate text-[var(--on-surface)]">{habit.name}</h1>
        </div>
        <button onClick={() => onEdit(habit.id)} className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)]"><Pencil size={15} /></button>
        <button onClick={() => onDelete(habit.id)} className="w-9 h-9 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--danger)]"><Trash2 size={15} /></button>
      </div>

      <button onClick={() => onToggle(habit.id)}
        className="w-full py-3.5 rounded-2xl font-semibold text-sm text-white mb-5 flex items-center justify-center gap-2 transition-transform active:scale-95"
        style={{ backgroundColor: hex }}>
        <Check size={17} strokeWidth={3} /> {doneToday ? "Completed today — tap to undo" : "Mark today complete"}
      </button>

      <div className="grid grid-cols-2 gap-2.5 mb-6">
        {metrics.map(m => <StatTile key={m.label} label={m.label} value={m.value} suffix={m.suffix} icon={m.icon} />)}
      </div>

      {habit.goal && (
        <Card className="p-3.5 mb-6 flex items-center gap-2.5">
          <Target size={16} style={{ color: hex }} />
          <p className="text-sm text-[var(--on-surface-variant)]">Goal: <span className="font-semibold text-[var(--on-surface)]">{habit.goal.target} {habit.goal.unit}</span> per session</p>
        </Card>
      )}

      <Card className="p-4">
        <MonthNav label={`${MONTHS[monthDate.getMonth()]} ${monthDate.getFullYear()}`}
          onPrev={() => setMonthDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
          onNext={() => setMonthDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))} />
        <CalendarMonth monthDate={monthDate} habits={[habit]} filterId="all" />
      </Card>
    </Screen>
  );
}

function HabitCalendar({ habits, onBack }) {
  const [monthDate, setMonthDate] = useState(new Date());
  const [filterId, setFilterId] = useState("all");

  return (
    <Screen>
      <TopBar title="Calendar" onBack={onBack} />
      <select value={filterId} onChange={e => setFilterId(e.target.value)}
        className="w-full mb-4 px-3.5 py-2.5 rounded-xl text-sm border outline-none bg-[var(--surface-container-high)] border-[var(--outline)] text-[var(--on-surface)]">
        <option value="all">All habits</option>
        {habits.map(h => <option key={h.id} value={h.id}>{h.emoji} {h.name}</option>)}
      </select>

      <Card className="p-4 mb-5">
        <MonthNav label={`${MONTHS[monthDate.getMonth()]} ${monthDate.getFullYear()}`}
          onPrev={() => setMonthDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
          onNext={() => setMonthDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))} />
        <CalendarMonth monthDate={monthDate} habits={habits} filterId={filterId} />
      </Card>

      <div className="flex items-center gap-4 justify-center text-xs">
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--primary)" }} /><span className="text-[var(--on-surface-muted)]">All done</span></span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--warning)" }} /><span className="text-[var(--on-surface-muted)]">Partial</span></span>
        <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--danger-container)" }} /><span className="text-[var(--on-surface-muted)]">Missed</span></span>
      </div>
    </Screen>
  );
}

export default function HabitsScreen({ onBack, habitsState, toggleHabit, saveHabit, deleteHabit }) {
  const [sub, setSub] = useState("list"); // "list" | "details" | "calendar"
  const [selectedId, setSelectedId] = useState(null);
  const [sheetMode, setSheetMode] = useState(null); // "add" | "edit" | null
  const [confirmDelete, setConfirmDelete] = useState(null);

  const habits = habitsState.habits;
  const selectedHabit = habits.find(h => h.id === selectedId) || null;
  const editingHabit = sheetMode === "edit" ? selectedHabit : null;

  function handleBack() {
    if (sub === "list") onBack();
    else { setSub("list"); setSelectedId(null); }
  }

  function handleSave(data) {
    const isNew = !data.id;
    saveHabit(data);
    setSheetMode(null);
    if (isNew) { setSub("list"); setSelectedId(null); }
  }

  function handleDelete(id) {
    deleteHabit(id);
    setConfirmDelete(null);
    if (selectedId === id) { setSub("list"); setSelectedId(null); }
  }

  return (
    <>
      {sub === "list" && (
        <TodayList habits={habits} onToggle={toggleHabit}
          onOpen={(id) => { setSelectedId(id); setSub("details"); }}
          onOpenCalendar={() => setSub("calendar")} />
      )}
      {sub === "details" && selectedHabit && (
        <HabitDetails habit={selectedHabit} onBack={handleBack}
          onEdit={() => setSheetMode("edit")}
          onDelete={(id) => setConfirmDelete(id)}
          onToggle={toggleHabit} />
      )}
      {sub === "calendar" && <HabitCalendar habits={habits} onBack={handleBack} />}

      {sub === "list" && (
        <FAB onClick={() => { setSelectedId(null); setSheetMode("add"); }} label="Add habit">
          <Plus size={18} /> Add habit
        </FAB>
      )}

      <Sheet open={sheetMode !== null} onClose={() => setSheetMode(null)} title={sheetMode === "edit" ? "Edit habit" : "New habit"}>
        <HabitForm initial={editingHabit} onCancel={() => setSheetMode(null)} onSave={handleSave} />
      </Sheet>

      <ConfirmDialog open={!!confirmDelete} danger title="Delete this habit?" body="Its history and streaks will be permanently removed."
        confirmLabel="Delete" onCancel={() => setConfirmDelete(null)} onConfirm={() => handleDelete(confirmDelete)} />
    </>
  );
}
