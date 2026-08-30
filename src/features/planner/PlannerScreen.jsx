import React, { useMemo, useState } from "react";
import { Check, Clock, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { Screen, TopBar, Card, Button, FAB, Sheet, Field, TextInput, TextArea, ConfirmDialog, EmptyState, SectionHeader, DayNav, ProgressRing } from "../../ui/primitives.jsx";
import { addDays, formatDayLabel, keyOf, todayKey } from "../../lib/date.js";
import { uid } from "../../lib/id.js";
import { useToast } from "../../context/ToastContext.jsx";
import { PRIORITIES, PRIORITY_COLOR, sortTasks } from "./plannerUtils.js";
import { templatesForDay } from "../templates/templateUtils.js";

function TaskForm({ initial, dateLabel, onCancel, onSave }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [time, setTime] = useState(initial?.time || "");
  const [priority, setPriority] = useState(initial?.priority || "medium");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!title.trim()) { setError("Give this task a title first."); return; }
    onSave({ id: initial?.id, title: title.trim(), time, priority, notes });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs -mt-1 text-[var(--on-surface-muted)]">{dateLabel}</p>
      <Field label="Task" error={error}>
        <TextInput value={title} onChange={e => { setTitle(e.target.value); setError(""); }} placeholder="e.g. Finish project proposal" maxLength={80} />
      </Field>
      <Field label="Time (optional)">
        <TextInput type="time" value={time} onChange={e => setTime(e.target.value)} />
      </Field>
      <Field label="Priority">
        <div className="flex gap-2">
          {PRIORITIES.map(p => (
            <button key={p.value} onClick={() => setPriority(p.value)}
              className="flex-1 py-2 rounded-xl text-sm font-medium border transition-colors"
              style={priority === p.value ? { backgroundColor: p.color, color: "#fff", borderColor: "transparent" } : { borderColor: "var(--outline)", color: "var(--on-surface-variant)" }}>
              {p.label}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Notes (optional)">
        <TextArea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any details" />
      </Field>
      <div className="flex gap-2 mt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" className="flex-1" onClick={handleSave}>Save task</Button>
      </div>
    </div>
  );
}

export default function PlannerScreen({ onBack, tasks, setTasks, templates }) {
  const [date, setDate] = useState(new Date());
  const [sheetMode, setSheetMode] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { addToast } = useToast();

  const dateKey = keyOf(date);
  const isTodaySel = dateKey === todayKey();
  const dayTasks = useMemo(() => sortTasks(tasks.filter(t => t.date === dateKey)), [tasks, dateKey]);
  const doneCount = dayTasks.filter(t => t.done).length;
  const pct = dayTasks.length ? Math.round((doneCount / dayTasks.length) * 100) : 0;

  const addedTemplateIds = new Set(dayTasks.filter(t => t.fromTemplateId).map(t => t.fromTemplateId));
  const suggestions = useMemo(
    () => templatesForDay(templates, "planner", date.getDay()).filter(t => !addedTemplateIds.has(t.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [templates, date, dayTasks]
  );

  function save(data) {
    if (data.id) {
      setTasks(list => list.map(t => t.id === data.id ? { ...t, ...data } : t));
      addToast("Task updated");
    } else {
      setTasks(list => [...list, { ...data, id: uid("task"), date: dateKey, done: false, createdAt: Date.now() }]);
      addToast("Task added");
    }
    setSheetMode(null); setEditing(null);
  }

  function toggleDone(id) {
    setTasks(list => list.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }

  function remove(id) {
    setTasks(list => list.filter(t => t.id !== id));
    setConfirmDelete(null);
    addToast("Task removed");
  }

  function addFromTemplate(t) {
    setTasks(list => [...list, { id: uid("task"), date: dateKey, title: t.title, time: t.time, priority: "medium", notes: t.notes, done: false, fromTemplateId: t.id, createdAt: Date.now() }]);
    addToast("Added from template");
  }

  return (
    <Screen>
      <TopBar title="Daily Planner" onBack={onBack} trailing={
        <ProgressRing pct={pct} size={40} stroke={4}><span className="text-[10px] font-bold text-[var(--on-surface)]">{pct}%</span></ProgressRing>
      } />

      <DayNav label={formatDayLabel(date)} isToday={isTodaySel}
        onPrev={() => setDate(d => addDays(d, -1))} onNext={() => setDate(d => addDays(d, 1))} onToday={() => setDate(new Date())} />

      {suggestions.length > 0 && (
        <div className="mb-5">
          <SectionHeader title="From your weekly template" />
          <div className="flex flex-col gap-2">
            {suggestions.map(t => (
              <Card key={t.id} className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Sparkles size={14} style={{ color: "var(--primary)" }} className="shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate text-[var(--on-surface)]">{t.title}</p>
                    {t.time && <p className="text-xs text-[var(--on-surface-muted)]">{t.time}</p>}
                  </div>
                </div>
                <Button size="sm" variant="tonal" onClick={() => addFromTemplate(t)}>Add</Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      <SectionHeader title="Tasks" action={<span className="text-xs font-medium text-[var(--on-surface-muted)]">{doneCount}/{dayTasks.length}</span>} />

      {dayTasks.length === 0 ? (
        <EmptyState icon="🗒️" title="Nothing planned" body="Add a task for this day, or pull one in from your weekly template." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {dayTasks.map(t => (
            <Card key={t.id} className="p-3.5 flex items-start gap-3">
              <button onClick={() => toggleDone(t.id)} aria-label={t.done ? "Mark incomplete" : "Mark complete"}
                className={`w-7 h-7 mt-0.5 rounded-full flex items-center justify-center shrink-0 border-2 transition-transform active:scale-90 ${t.done ? "text-white" : "text-transparent"}`}
                style={t.done ? { backgroundColor: PRIORITY_COLOR[t.priority], borderColor: PRIORITY_COLOR[t.priority] } : { borderColor: "var(--outline)" }}>
                <Check size={14} strokeWidth={3} />
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold truncate ${t.done ? "line-through text-[var(--on-surface-muted)]" : "text-[var(--on-surface)]"}`}>{t.title}</p>
                <div className="flex items-center gap-2.5 mt-1 flex-wrap">
                  {t.time && <span className="text-xs flex items-center gap-1 text-[var(--on-surface-muted)]"><Clock size={11} />{t.time}</span>}
                  <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full" style={{ color: PRIORITY_COLOR[t.priority], backgroundColor: PRIORITY_COLOR[t.priority] + "22" }}>{t.priority}</span>
                </div>
                {t.notes && <p className="text-xs mt-1.5 text-[var(--on-surface-variant)]">{t.notes}</p>}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => { setEditing(t); setSheetMode("edit"); }} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--on-surface-muted)]"><Pencil size={12} /></button>
                <button onClick={() => setConfirmDelete(t.id)} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--danger)]"><Trash2 size={12} /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="h-16" />

      <FAB onClick={() => { setEditing(null); setSheetMode("add"); }} label="Add task">
        <Plus size={18} /> Add task
      </FAB>

      <Sheet open={sheetMode !== null} onClose={() => setSheetMode(null)} title={sheetMode === "edit" ? "Edit task" : "New task"}>
        <TaskForm initial={editing} dateLabel={formatDayLabel(date)} onCancel={() => setSheetMode(null)} onSave={save} />
      </Sheet>

      <ConfirmDialog open={!!confirmDelete} danger title="Delete this task?" body="This can't be undone."
        confirmLabel="Delete" onCancel={() => setConfirmDelete(null)} onConfirm={() => remove(confirmDelete)} />
    </Screen>
  );
}
