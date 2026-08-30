import React, { useMemo, useState } from "react";
import { Dumbbell, Pencil, Plus, Sparkles, Trash2, X } from "lucide-react";
import { Screen, TopBar, Card, Button, FAB, Sheet, Field, TextInput, TextArea, ConfirmDialog, EmptyState, SectionHeader, DayNav } from "../../ui/primitives.jsx";
import { addDays, formatDayLabel, keyOf, todayKey } from "../../lib/date.js";
import { uid } from "../../lib/id.js";
import { useToast } from "../../context/ToastContext.jsx";
import { recentExerciseNames } from "./workoutUtils.js";
import { templatesForDay } from "../templates/templateUtils.js";

function ExerciseRow({ exercise, onChange, onRemove, listId }) {
  return (
    <div className="rounded-2xl p-3 bg-[var(--surface-container-high)] mb-2.5">
      <div className="flex items-center gap-2 mb-2">
        <TextInput list={listId} value={exercise.name} onChange={e => onChange({ ...exercise, name: e.target.value })}
          placeholder="Exercise name — type your own" className="flex-1" maxLength={50} />
        <button onClick={onRemove} aria-label="Remove exercise" className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-[var(--danger)]"><X size={15} /></button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-[10px] font-medium uppercase text-[var(--on-surface-muted)]">Sets</label>
          <TextInput type="number" min="0" inputMode="numeric" value={exercise.sets} onChange={e => onChange({ ...exercise, sets: e.target.value })} />
        </div>
        <div>
          <label className="text-[10px] font-medium uppercase text-[var(--on-surface-muted)]">Reps</label>
          <TextInput type="number" min="0" inputMode="numeric" value={exercise.reps} onChange={e => onChange({ ...exercise, reps: e.target.value })} />
        </div>
        <div>
          <label className="text-[10px] font-medium uppercase text-[var(--on-surface-muted)]">Weight</label>
          <TextInput type="number" min="0" inputMode="decimal" value={exercise.weight} onChange={e => onChange({ ...exercise, weight: e.target.value })} placeholder="kg/lb" />
        </div>
      </div>
    </div>
  );
}

function SessionForm({ initial, dateLabel, recentNames, onCancel, onSave }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [durationMin, setDurationMin] = useState(initial?.durationMin || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [exercises, setExercises] = useState(initial?.exercises?.length ? initial.exercises : [{ id: uid("ex"), name: "", sets: "", reps: "", weight: "" }]);
  const [error, setError] = useState("");
  const listId = "workout-recent-names";

  function updateExercise(i, next) {
    setExercises(rows => rows.map((r, idx) => idx === i ? next : r));
  }
  function addRow() {
    setExercises(rows => [...rows, { id: uid("ex"), name: "", sets: "", reps: "", weight: "" }]);
  }
  function removeRow(i) {
    setExercises(rows => rows.length === 1 ? rows : rows.filter((_, idx) => idx !== i));
  }

  function handleSave() {
    const cleanExercises = exercises
      .filter(e => e.name.trim())
      .map(e => ({
        id: e.id,
        name: e.name.trim(),
        sets: e.sets === "" ? 0 : Number(e.sets) || 0,
        reps: e.reps === "" ? 0 : Number(e.reps) || 0,
        weight: e.weight === "" ? "" : (Number(e.weight) || 0),
      }));
    if (!title.trim()) { setError("Give this session a name."); return; }
    if (cleanExercises.length === 0) { setError("Add at least one exercise."); return; }
    onSave({ id: initial?.id, title: title.trim(), durationMin: durationMin === "" ? 0 : Number(durationMin), notes, exercises: cleanExercises });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs -mt-1 text-[var(--on-surface-muted)]">{dateLabel}</p>
      <datalist id={listId}>
        {recentNames.map(n => <option key={n} value={n} />)}
      </datalist>
      <Field label="Session name" error={error}>
        <TextInput value={title} onChange={e => { setTitle(e.target.value); setError(""); }} placeholder="e.g. Push day, Morning run" maxLength={50} />
      </Field>
      <Field label="Exercises">
        {exercises.map((ex, i) => (
          <ExerciseRow key={ex.id} exercise={ex} listId={listId} onChange={n => updateExercise(i, n)} onRemove={() => removeRow(i)} />
        ))}
        <button onClick={addRow} className="w-full py-2.5 rounded-xl border-2 border-dashed text-sm font-medium flex items-center justify-center gap-1.5 border-[var(--outline)] text-[var(--on-surface-muted)]">
          <Plus size={14} /> Add exercise
        </button>
      </Field>
      <Field label="Total duration in minutes (optional)">
        <TextInput type="number" min="0" inputMode="numeric" value={durationMin} onChange={e => setDurationMin(e.target.value)} placeholder="e.g. 45" />
      </Field>
      <Field label="Notes (optional)">
        <TextArea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="How it felt, PRs, etc." />
      </Field>
      <div className="flex gap-2 mt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" className="flex-1" onClick={handleSave}>Save session</Button>
      </div>
    </div>
  );
}

export default function WorkoutScreen({ onBack, sessions, setSessions, templates }) {
  const [date, setDate] = useState(new Date());
  const [sheetMode, setSheetMode] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { addToast } = useToast();

  const dateKey = keyOf(date);
  const isTodaySel = dateKey === todayKey();
  const daySessions = useMemo(() => sessions.filter(s => s.date === dateKey), [sessions, dateKey]);
  const recentNames = useMemo(() => recentExerciseNames(sessions), [sessions]);

  const addedTemplateIds = new Set(daySessions.filter(s => s.fromTemplateId).map(s => s.fromTemplateId));
  const suggestions = useMemo(
    () => templatesForDay(templates, "workout", date.getDay()).filter(t => !addedTemplateIds.has(t.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [templates, date, daySessions]
  );

  function save(data) {
    if (data.id) {
      setSessions(list => list.map(s => s.id === data.id ? { ...s, ...data } : s));
      addToast("Session updated");
    } else {
      setSessions(list => [...list, { ...data, id: uid("wo"), date: dateKey, createdAt: Date.now() }]);
      addToast("Workout logged");
    }
    setSheetMode(null); setEditing(null);
  }

  function remove(id) {
    setSessions(list => list.filter(s => s.id !== id));
    setConfirmDelete(null);
    addToast("Session removed");
  }

  function addFromTemplate(t) {
    setSessions(list => [...list, { id: uid("wo"), date: dateKey, title: t.title, exercises: [], durationMin: 0, notes: t.notes, fromTemplateId: t.id, createdAt: Date.now() }]);
    addToast("Added — tap it to fill in your exercises");
  }

  return (
    <Screen>
      <TopBar title="Workout" onBack={onBack} />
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
                  <p className="text-sm font-medium truncate text-[var(--on-surface)]">{t.title}</p>
                </div>
                <Button size="sm" variant="tonal" onClick={() => addFromTemplate(t)}>Add</Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      <SectionHeader title="Sessions" />
      {daySessions.length === 0 ? (
        <EmptyState icon="🏋️" title="No workouts logged" body="Log a session with your own exercises — sets, reps, and weight." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {daySessions.map(s => (
            <Card key={s.id} className="p-3.5">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: "var(--primary-container)" }}>
                    <Dumbbell size={16} style={{ color: "var(--on-primary-container)" }} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate text-[var(--on-surface)]">{s.title}</p>
                    <p className="text-xs text-[var(--on-surface-muted)]">{s.exercises.length} exercise{s.exercises.length !== 1 ? "s" : ""}{s.durationMin ? ` · ${s.durationMin} min` : ""}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => { setEditing(s); setSheetMode("edit"); }} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--on-surface-muted)]"><Pencil size={12} /></button>
                  <button onClick={() => setConfirmDelete(s.id)} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--danger)]"><Trash2 size={12} /></button>
                </div>
              </div>
              {s.exercises.length > 0 && (
                <div className="flex flex-col gap-1 mt-1">
                  {s.exercises.map(e => (
                    <div key={e.id} className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-[var(--surface-container-high)]">
                      <span className="font-medium text-[var(--on-surface)] truncate">{e.name}</span>
                      <span className="text-[var(--on-surface-muted)] shrink-0 ml-2">{e.sets || 0}×{e.reps || 0}{e.weight !== "" && e.weight !== 0 ? ` @ ${e.weight}` : ""}</span>
                    </div>
                  ))}
                </div>
              )}
              {s.notes && <p className="text-xs mt-2 text-[var(--on-surface-variant)]">{s.notes}</p>}
            </Card>
          ))}
        </div>
      )}

      <div className="h-16" />
      <FAB onClick={() => { setEditing(null); setSheetMode("add"); }} label="Log workout">
        <Plus size={18} /> Log workout
      </FAB>

      <Sheet open={sheetMode !== null} onClose={() => setSheetMode(null)} title={sheetMode === "edit" ? "Edit session" : "New session"}>
        <SessionForm initial={editing} dateLabel={formatDayLabel(date)} recentNames={recentNames} onCancel={() => setSheetMode(null)} onSave={save} />
      </Sheet>

      <ConfirmDialog open={!!confirmDelete} danger title="Delete this session?" body="This can't be undone."
        confirmLabel="Delete" onCancel={() => setConfirmDelete(null)} onConfirm={() => remove(confirmDelete)} />
    </Screen>
  );
}
