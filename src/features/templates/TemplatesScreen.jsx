import React, { useMemo, useState } from "react";
import { Clock, Pencil, Plus, Repeat, Trash2 } from "lucide-react";
import { Screen, TopBar, Card, Button, FAB, Sheet, Field, TextInput, TextArea, Select, WeekdayPicker, ConfirmDialog, EmptyState, SectionHeader } from "../../ui/primitives.jsx";
import { WEEKDAYS_SHORT, WEEK_MON_FIRST } from "../../lib/date.js";
import { uid } from "../../lib/id.js";
import { useToast } from "../../context/ToastContext.jsx";
import { TEMPLATE_MODULES } from "./templateUtils.js";

function DaysBadge({ days }) {
  return (
    <div className="flex gap-1 mt-1.5">
      {WEEK_MON_FIRST.map(d => (
        <span key={d} className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold"
          style={days.includes(d) ? { backgroundColor: "var(--primary)", color: "var(--on-primary)" } : { backgroundColor: "var(--surface-container-high)", color: "var(--on-surface-muted)" }}>
          {WEEKDAYS_SHORT[d][0]}
        </span>
      ))}
    </div>
  );
}

function TemplateForm({ initial, onCancel, onSave }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [module, setModule] = useState(initial?.module || "planner");
  const [days, setDays] = useState(initial?.days || [1, 2, 3, 4, 5]);
  const [time, setTime] = useState(initial?.time || "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!title.trim()) { setError("Give this item a title first."); return; }
    if (days.length === 0) { setError("Pick at least one day of the week."); return; }
    onSave({ id: initial?.id, title: title.trim(), module, days, time, notes });
  }

  return (
    <div className="flex flex-col gap-5">
      <Field label="Title" error={error}>
        <TextInput value={title} onChange={e => { setTitle(e.target.value); setError(""); }} placeholder="e.g. Leg day, Deep work block" maxLength={60} />
      </Field>
      <Field label="Applies to">
        <Select value={module} onChange={e => setModule(e.target.value)}>
          {TEMPLATE_MODULES.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
        </Select>
      </Field>
      <Field label="Repeats on">
        <WeekdayPicker value={days} onChange={setDays} />
      </Field>
      <Field label="Time (optional)">
        <TextInput type="time" value={time} onChange={e => setTime(e.target.value)} />
      </Field>
      <Field label="Notes (optional)">
        <TextArea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Details to remember" />
      </Field>
      <div className="flex gap-2 mt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" className="flex-1" onClick={handleSave}>Save template</Button>
      </div>
    </div>
  );
}

export default function TemplatesScreen({ onBack, templates, setTemplates }) {
  const [sheetMode, setSheetMode] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { addToast } = useToast();

  const grouped = useMemo(() => {
    const out = { planner: [], workout: [], study: [] };
    templates.forEach(t => { if (out[t.module]) out[t.module].push(t); });
    return out;
  }, [templates]);

  function save(data) {
    if (data.id) {
      setTemplates(list => list.map(t => t.id === data.id ? { ...t, ...data } : t));
      addToast("Template updated");
    } else {
      setTemplates(list => [...list, { ...data, id: uid("tpl"), createdAt: Date.now() }]);
      addToast("Template created");
    }
    setSheetMode(null); setEditing(null);
  }

  function remove(id) {
    setTemplates(list => list.filter(t => t.id !== id));
    setConfirmDelete(null);
    addToast("Template removed");
  }

  const isEmpty = templates.length === 0;

  return (
    <Screen>
      <TopBar title="Weekly Templates" subtitle="Recurring · Mon–Sun" onBack={onBack} />

      <Card className="p-3.5 mb-5 flex items-start gap-2.5">
        <Repeat size={16} className="mt-0.5 shrink-0" style={{ color: "var(--primary)" }} />
        <p className="text-sm text-[var(--on-surface-variant)]">
          Build once, reuse every week. Items you set here show up as one-tap suggestions on the matching weekday in Planner, Workout and Study.
        </p>
      </Card>

      {isEmpty ? (
        <EmptyState icon="🗓️" title="No templates yet" body="Create a recurring plan for your week — e.g. gym on Mon/Wed/Fri, or deep-work blocks every weekday." />
      ) : (
        TEMPLATE_MODULES.map(mod => grouped[mod.value].length > 0 && (
          <div key={mod.value} className="mb-5">
            <SectionHeader title={mod.label} />
            <div className="flex flex-col gap-2.5">
              {grouped[mod.value].map(t => (
                <Card key={t.id} className="p-3.5 flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm text-[var(--on-surface)] truncate">{t.title}</p>
                    {t.time && <p className="text-xs text-[var(--on-surface-muted)] flex items-center gap-1 mt-0.5"><Clock size={11} />{t.time}</p>}
                    {t.notes && <p className="text-xs text-[var(--on-surface-variant)] mt-1">{t.notes}</p>}
                    <DaysBadge days={t.days} />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button onClick={() => { setEditing(t); setSheetMode("edit"); }} className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--on-surface-variant)]"><Pencil size={13} /></button>
                    <button onClick={() => setConfirmDelete(t.id)} className="w-8 h-8 rounded-full flex items-center justify-center bg-[var(--surface-container-high)] text-[var(--danger)]"><Trash2 size={13} /></button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}

      <div className="h-16" />

      <FAB onClick={() => { setEditing(null); setSheetMode("add"); }} label="Add template">
        <Plus size={18} /> New template
      </FAB>

      <Sheet open={sheetMode !== null} onClose={() => setSheetMode(null)} title={sheetMode === "edit" ? "Edit template" : "New template"}>
        <TemplateForm initial={editing} onCancel={() => setSheetMode(null)} onSave={save} />
      </Sheet>

      <ConfirmDialog open={!!confirmDelete} danger title="Remove this template?" body="It will no longer suggest itself on its scheduled days."
        confirmLabel="Remove" onCancel={() => setConfirmDelete(null)} onConfirm={() => remove(confirmDelete)} />
    </Screen>
  );
}
