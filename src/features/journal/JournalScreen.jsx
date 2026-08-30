import React, { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Screen, TopBar, Card, Button, FAB, Sheet, Field, TextArea, ConfirmDialog, EmptyState, DayNav } from "../../ui/primitives.jsx";
import { addDays, formatDayLabel, keyOf, todayKey } from "../../lib/date.js";
import { uid } from "../../lib/id.js";
import { useToast } from "../../context/ToastContext.jsx";
import { MOODS, MOOD_MAP } from "./journalUtils.js";

function EntryForm({ initial, dateLabel, onCancel, onSave }) {
  const [mood, setMood] = useState(initial?.mood || "okay");
  const [text, setText] = useState(initial?.text || "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!text.trim()) { setError("Write something first."); return; }
    onSave({ id: initial?.id, mood, text: text.trim() });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs -mt-1 text-[var(--on-surface-muted)]">{dateLabel}</p>
      <Field label="How are you feeling?">
        <div className="flex gap-2">
          {MOODS.map(m => (
            <button key={m.value} onClick={() => setMood(m.value)} className="flex-1 aspect-square rounded-2xl flex items-center justify-center text-xl border-2"
              style={{ borderColor: mood === m.value ? "var(--primary)" : "var(--outline)", backgroundColor: mood === m.value ? "var(--primary-container)" : "transparent" }}>
              {m.emoji}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Journal entry" error={error}>
        <TextArea rows={7} value={text} onChange={e => { setText(e.target.value); setError(""); }} placeholder="What's on your mind today?" />
      </Field>
      <div className="flex gap-2 mt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" className="flex-1" onClick={handleSave}>Save entry</Button>
      </div>
    </div>
  );
}

export default function JournalScreen({ onBack, entries, setEntries }) {
  const [date, setDate] = useState(new Date());
  const [sheetMode, setSheetMode] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { addToast } = useToast();

  const dateKey = keyOf(date);
  const isTodaySel = dateKey === todayKey();
  const dayEntries = useMemo(() => entries.filter(e => e.date === dateKey).sort((a, b) => b.createdAt - a.createdAt), [entries, dateKey]);

  function save(data) {
    if (data.id) {
      setEntries(list => list.map(e => e.id === data.id ? { ...e, ...data } : e));
      addToast("Entry updated");
    } else {
      setEntries(list => [...list, { ...data, id: uid("journal"), date: dateKey, createdAt: Date.now() }]);
      addToast("Entry saved");
    }
    setSheetMode(null); setEditing(null);
  }

  function remove(id) {
    setEntries(list => list.filter(e => e.id !== id));
    setConfirmDelete(null);
    addToast("Entry removed");
  }

  return (
    <Screen>
      <TopBar title="Journal" onBack={onBack} />
      <DayNav label={formatDayLabel(date)} isToday={isTodaySel}
        onPrev={() => setDate(d => addDays(d, -1))} onNext={() => setDate(d => addDays(d, 1))} onToday={() => setDate(new Date())} />

      {dayEntries.length === 0 ? (
        <EmptyState icon="📝" title="No entries yet" body="Write down how today went — even a few lines counts." />
      ) : (
        <div className="flex flex-col gap-3">
          {dayEntries.map(e => (
            <Card key={e.id} className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-2xl leading-none">{MOOD_MAP[e.mood].emoji}</span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] text-[var(--on-surface-muted)] mr-1">{new Date(e.createdAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span>
                  <button onClick={() => { setEditing(e); setSheetMode("edit"); }} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--on-surface-muted)]"><Pencil size={12} /></button>
                  <button onClick={() => setConfirmDelete(e.id)} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--danger)]"><Trash2 size={12} /></button>
                </div>
              </div>
              <p className="text-sm whitespace-pre-wrap leading-relaxed text-[var(--on-surface)]">{e.text}</p>
            </Card>
          ))}
        </div>
      )}

      <div className="h-16" />
      <FAB onClick={() => { setEditing(null); setSheetMode("add"); }} label="New entry">
        <Plus size={18} /> New entry
      </FAB>

      <Sheet open={sheetMode !== null} onClose={() => setSheetMode(null)} title={sheetMode === "edit" ? "Edit entry" : "New journal entry"}>
        <EntryForm initial={editing} dateLabel={formatDayLabel(date)} onCancel={() => setSheetMode(null)} onSave={save} />
      </Sheet>

      <ConfirmDialog open={!!confirmDelete} danger title="Delete this entry?" body="This can't be undone."
        confirmLabel="Delete" onCancel={() => setConfirmDelete(null)} onConfirm={() => remove(confirmDelete)} />
    </Screen>
  );
}
