import React, { useMemo, useState } from "react";
import { BookOpen, Check, Clock, Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { Screen, TopBar, Card, Button, FAB, Sheet, Field, TextInput, TextArea, ConfirmDialog, EmptyState, SectionHeader, DayNav } from "../../ui/primitives.jsx";
import { addDays, formatDayLabel, formatDuration, keyOf, todayKey } from "../../lib/date.js";
import { uid } from "../../lib/id.js";
import { useToast } from "../../context/ToastContext.jsx";
import { sortStudy, recentSubjects } from "./studyUtils.js";
import { templatesForDay } from "../templates/templateUtils.js";

function StudyForm({ initial, dateLabel, recentSubjectList, onCancel, onSave }) {
  const [subject, setSubject] = useState(initial?.subject || "");
  const [topic, setTopic] = useState(initial?.topic || "");
  const [time, setTime] = useState(initial?.time || "");
  const [durationMin, setDurationMin] = useState(initial?.durationMin || "");
  const [error, setError] = useState("");
  const listId = "study-recent-subjects";

  function handleSave() {
    if (!subject.trim()) { setError("Enter a subject."); return; }
    onSave({ id: initial?.id, subject: subject.trim(), topic, time, durationMin: durationMin === "" ? 0 : Number(durationMin) });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs -mt-1 text-[var(--on-surface-muted)]">{dateLabel}</p>
      <datalist id={listId}>{recentSubjectList.map(s => <option key={s} value={s} />)}</datalist>
      <Field label="Subject" error={error}>
        <TextInput list={listId} value={subject} onChange={e => { setSubject(e.target.value); setError(""); }} placeholder="e.g. Organic chemistry" maxLength={50} />
      </Field>
      <Field label="Topic / notes (optional)">
        <TextArea rows={2} value={topic} onChange={e => setTopic(e.target.value)} placeholder="What you're covering" />
      </Field>
      <Field label="Time (optional)">
        <TextInput type="time" value={time} onChange={e => setTime(e.target.value)} />
      </Field>
      <Field label="Planned duration in minutes">
        <TextInput type="number" min="0" inputMode="numeric" value={durationMin} onChange={e => setDurationMin(e.target.value)} placeholder="e.g. 60" />
      </Field>
      <div className="flex gap-2 mt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" className="flex-1" onClick={handleSave}>Save session</Button>
      </div>
    </div>
  );
}

export default function StudyScreen({ onBack, sessions, setSessions, templates }) {
  const [date, setDate] = useState(new Date());
  const [sheetMode, setSheetMode] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { addToast } = useToast();

  const dateKey = keyOf(date);
  const isTodaySel = dateKey === todayKey();
  const daySessions = useMemo(() => sortStudy(sessions.filter(s => s.date === dateKey)), [sessions, dateKey]);
  const recentSubjectList = useMemo(() => recentSubjects(sessions), [sessions]);
  const totalPlanned = daySessions.reduce((s, x) => s + (x.durationMin || 0), 0);

  const addedTemplateIds = new Set(daySessions.filter(s => s.fromTemplateId).map(s => s.fromTemplateId));
  const suggestions = useMemo(
    () => templatesForDay(templates, "study", date.getDay()).filter(t => !addedTemplateIds.has(t.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [templates, date, daySessions]
  );

  function save(data) {
    if (data.id) {
      setSessions(list => list.map(s => s.id === data.id ? { ...s, ...data } : s));
      addToast("Session updated");
    } else {
      setSessions(list => [...list, { ...data, id: uid("study"), date: dateKey, done: false, createdAt: Date.now() }]);
      addToast("Study session added");
    }
    setSheetMode(null); setEditing(null);
  }

  function toggleDone(id) {
    setSessions(list => list.map(s => s.id === id ? { ...s, done: !s.done } : s));
  }

  function remove(id) {
    setSessions(list => list.filter(s => s.id !== id));
    setConfirmDelete(null);
    addToast("Session removed");
  }

  function addFromTemplate(t) {
    setSessions(list => [...list, { id: uid("study"), date: dateKey, subject: t.title, topic: t.notes, time: t.time, durationMin: 0, done: false, fromTemplateId: t.id, createdAt: Date.now() }]);
    addToast("Added from template");
  }

  return (
    <Screen>
      <TopBar title="Study Planner" onBack={onBack} />
      <DayNav label={formatDayLabel(date)} isToday={isTodaySel}
        onPrev={() => setDate(d => addDays(d, -1))} onNext={() => setDate(d => addDays(d, 1))} onToday={() => setDate(new Date())} />

      {totalPlanned > 0 && (
        <Card className="p-3.5 mb-5 flex items-center gap-2.5">
          <BookOpen size={16} style={{ color: "var(--primary)" }} />
          <p className="text-sm text-[var(--on-surface-variant)]"><span className="font-semibold text-[var(--on-surface)]">{formatDuration(totalPlanned)}</span> planned today</p>
        </Card>
      )}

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
        <EmptyState icon="📖" title="No study sessions" body="Plan what you'll study today, or pull one in from your weekly template." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {daySessions.map(s => (
            <Card key={s.id} className="p-3.5 flex items-start gap-3">
              <button onClick={() => toggleDone(s.id)} aria-label={s.done ? "Mark incomplete" : "Mark complete"}
                className={`w-7 h-7 mt-0.5 rounded-full flex items-center justify-center shrink-0 border-2 transition-transform active:scale-90 ${s.done ? "text-white" : "text-transparent"}`}
                style={s.done ? { backgroundColor: "var(--primary)", borderColor: "var(--primary)" } : { borderColor: "var(--outline)" }}>
                <Check size={14} strokeWidth={3} />
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold truncate ${s.done ? "line-through text-[var(--on-surface-muted)]" : "text-[var(--on-surface)]"}`}>{s.subject}</p>
                {s.topic && <p className="text-xs mt-0.5 text-[var(--on-surface-variant)]">{s.topic}</p>}
                <div className="flex items-center gap-2.5 mt-1.5 flex-wrap">
                  {s.time && <span className="text-xs flex items-center gap-1 text-[var(--on-surface-muted)]"><Clock size={11} />{s.time}</span>}
                  {s.durationMin > 0 && <span className="text-xs text-[var(--on-surface-muted)]">{formatDuration(s.durationMin)}</span>}
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => { setEditing(s); setSheetMode("edit"); }} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--on-surface-muted)]"><Pencil size={12} /></button>
                <button onClick={() => setConfirmDelete(s.id)} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--danger)]"><Trash2 size={12} /></button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="h-16" />
      <FAB onClick={() => { setEditing(null); setSheetMode("add"); }} label="Add study session">
        <Plus size={18} /> Add session
      </FAB>

      <Sheet open={sheetMode !== null} onClose={() => setSheetMode(null)} title={sheetMode === "edit" ? "Edit session" : "New study session"}>
        <StudyForm initial={editing} dateLabel={formatDayLabel(date)} recentSubjectList={recentSubjectList} onCancel={() => setSheetMode(null)} onSave={save} />
      </Sheet>

      <ConfirmDialog open={!!confirmDelete} danger title="Delete this session?" body="This can't be undone."
        confirmLabel="Delete" onCancel={() => setConfirmDelete(null)} onConfirm={() => remove(confirmDelete)} />
    </Screen>
  );
}
