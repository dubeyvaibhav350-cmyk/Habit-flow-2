import React, { useMemo, useState } from "react";
import { Moon, Pencil, Star, Sun, Trash2 } from "lucide-react";
import { Screen, TopBar, Card, Button, Sheet, Field, TextInput, TextArea, ConfirmDialog, EmptyState, DayNav } from "../../ui/primitives.jsx";
import { addDays, formatDayLabel, formatDuration, keyOf, todayKey } from "../../lib/date.js";
import { useToast } from "../../context/ToastContext.jsx";
import { durationMinutes } from "./sleepUtils.js";

function SleepForm({ initial, dateLabel, onCancel, onSave }) {
  const [bedTime, setBedTime] = useState(initial?.bedTime || "22:30");
  const [wakeTime, setWakeTime] = useState(initial?.wakeTime || "07:00");
  const [quality, setQuality] = useState(initial?.quality || 3);
  const [notes, setNotes] = useState(initial?.notes || "");

  function handleSave() {
    onSave({ bedTime, wakeTime, quality, notes });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs -mt-1 text-[var(--on-surface-muted)]">Night of {dateLabel}</p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Bedtime">
          <TextInput type="time" value={bedTime} onChange={e => setBedTime(e.target.value)} />
        </Field>
        <Field label="Wake time">
          <TextInput type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)} />
        </Field>
      </div>
      <Field label="Sleep quality">
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} onClick={() => setQuality(n)} className="flex-1 aspect-square rounded-xl flex items-center justify-center"
              style={{ backgroundColor: n <= quality ? "#8b5cf6" : "var(--surface-container-high)" }}>
              <Star size={16} color={n <= quality ? "#fff" : "var(--on-surface-muted)"} fill={n <= quality ? "#fff" : "none"} />
            </button>
          ))}
        </div>
      </Field>
      <Field label="Notes (optional)">
        <TextArea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Dreams, disturbances, how you felt" />
      </Field>
      <div className="flex gap-2 mt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" className="flex-1" onClick={handleSave}>Save sleep log</Button>
      </div>
    </div>
  );
}

export default function SleepScreen({ onBack, entries, setEntries }) {
  const [date, setDate] = useState(new Date());
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { addToast } = useToast();

  const dateKey = keyOf(date);
  const isTodaySel = dateKey === todayKey();
  const entry = useMemo(() => entries.find(e => e.date === dateKey) || null, [entries, dateKey]);
  const mins = entry ? durationMinutes(entry) : 0;

  const weekAvg = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => keyOf(addDays(date, -i)));
    const relevant = entries.filter(e => days.includes(e.date));
    if (relevant.length === 0) return null;
    const avg = relevant.reduce((s, e) => s + durationMinutes(e), 0) / relevant.length;
    return Math.round(avg);
  }, [entries, date]);

  function save(data) {
    setEntries(list => {
      const others = list.filter(e => e.date !== dateKey);
      return [...others, { ...data, id: entry?.id, date: dateKey, createdAt: entry?.createdAt || Date.now() }];
    });
    addToast(entry ? "Sleep log updated" : "Sleep logged");
    setSheetOpen(false);
  }

  function remove() {
    setEntries(list => list.filter(e => e.date !== dateKey));
    setConfirmDelete(false);
    addToast("Sleep log removed");
  }

  return (
    <Screen>
      <TopBar title="Sleep" onBack={onBack} />
      <DayNav label={formatDayLabel(date)} isToday={isTodaySel}
        onPrev={() => setDate(d => addDays(d, -1))} onNext={() => setDate(d => addDays(d, 1))} onToday={() => setDate(new Date())} />

      {weekAvg !== null && (
        <Card className="p-3.5 mb-5 flex items-center gap-2.5">
          <Moon size={16} style={{ color: "#8b5cf6" }} />
          <p className="text-sm text-[var(--on-surface-variant)]">7-day average: <span className="font-semibold text-[var(--on-surface)]">{formatDuration(weekAvg)}</span></p>
        </Card>
      )}

      {!entry ? (
        <EmptyState icon="🌙" title="No sleep logged" body="Log your bedtime and wake time to track your sleep." action={<Button onClick={() => setSheetOpen(true)}>Log sleep</Button>} />
      ) : (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-center flex-1">
              <Moon size={18} className="mx-auto mb-1" style={{ color: "#8b5cf6" }} />
              <p className="text-xs text-[var(--on-surface-muted)]">Bedtime</p>
              <p className="text-lg font-bold text-[var(--on-surface)]">{entry.bedTime}</p>
            </div>
            <div className="text-center px-3">
              <p className="text-2xl font-extrabold text-[var(--on-surface)]">{formatDuration(mins)}</p>
              <p className="text-[10px] uppercase tracking-wide text-[var(--on-surface-muted)]">asleep</p>
            </div>
            <div className="text-center flex-1">
              <Sun size={18} className="mx-auto mb-1" style={{ color: "#f59e0b" }} />
              <p className="text-xs text-[var(--on-surface-muted)]">Wake</p>
              <p className="text-lg font-bold text-[var(--on-surface)]">{entry.wakeTime}</p>
            </div>
          </div>
          <div className="flex items-center justify-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map(n => <Star key={n} size={14} color={n <= entry.quality ? "#8b5cf6" : "var(--outline)"} fill={n <= entry.quality ? "#8b5cf6" : "none"} />)}
          </div>
          {entry.notes && <p className="text-sm text-center text-[var(--on-surface-variant)] mb-3">{entry.notes}</p>}
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setSheetOpen(true)}><Pencil size={13} /> Edit</Button>
            <Button variant="dangerTonal" className="flex-1" onClick={() => setConfirmDelete(true)}><Trash2 size={13} /> Remove</Button>
          </div>
        </Card>
      )}

      <Sheet open={sheetOpen} onClose={() => setSheetOpen(false)} title={entry ? "Edit sleep log" : "Log sleep"}>
        <SleepForm initial={entry} dateLabel={formatDayLabel(date)} onCancel={() => setSheetOpen(false)} onSave={save} />
      </Sheet>

      <ConfirmDialog open={confirmDelete} danger title="Remove this sleep log?" body="This can't be undone."
        confirmLabel="Remove" onCancel={() => setConfirmDelete(false)} onConfirm={remove} />
    </Screen>
  );
}
