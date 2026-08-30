import React, { useState } from "react";
import { Field, TextInput, TextArea, WeekdayPicker, SegmentedControl, Toggle, Button } from "../../ui/primitives.jsx";
import { EMOJIS, COLORS, COLOR_HEX } from "../../lib/habitUtils.js";

export default function HabitForm({ initial, onCancel, onSave }) {
  const [name, setName] = useState(initial?.name || "");
  const [emoji, setEmoji] = useState(initial?.emoji || EMOJIS[0]);
  const [color, setColor] = useState(initial?.color || COLORS[0]);
  const [freqType, setFreqType] = useState(initial?.frequency?.type || "daily");
  const [days, setDays] = useState(initial?.frequency?.days || [1, 3, 5]);
  const [hasReminder, setHasReminder] = useState(!!initial?.reminderTime);
  const [reminderTime, setReminderTime] = useState(initial?.reminderTime || "08:00");
  const [hasGoal, setHasGoal] = useState(!!initial?.goal);
  const [goalTarget, setGoalTarget] = useState(initial?.goal?.target || "");
  const [goalUnit, setGoalUnit] = useState(initial?.goal?.unit || "");
  const [error, setError] = useState("");

  const hex = COLOR_HEX[color];

  function handleSave() {
    if (!name.trim()) { setError("Give your habit a name first."); return; }
    if (freqType === "weekly" && days.length === 0) { setError("Pick at least one day."); return; }
    onSave({
      id: initial?.id,
      name: name.trim(),
      emoji, color,
      frequency: { type: freqType, days: freqType === "weekly" ? days : [] },
      reminderTime: hasReminder ? reminderTime : "",
      goal: hasGoal && goalTarget ? { target: goalTarget, unit: goalUnit || "times" } : null,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <Field label="Habit name" error={error}>
        <TextInput value={name} onChange={e => { setName(e.target.value); setError(""); }} placeholder="e.g. Drink water" maxLength={40} />
      </Field>

      <Field label="Icon">
        <div className="grid grid-cols-8 gap-2">
          {EMOJIS.map(em => (
            <button key={em} type="button" onClick={() => setEmoji(em)}
              className="aspect-square rounded-xl flex items-center justify-center text-base border-2"
              style={emoji === em ? { borderColor: hex, backgroundColor: hex + "1f" } : { borderColor: "var(--outline-variant)", backgroundColor: "var(--surface-container-high)" }}>
              {em}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Color">
        <div className="flex flex-wrap gap-2.5">
          {COLORS.map(c => (
            <button key={c} type="button" onClick={() => setColor(c)} aria-label={c}
              className="w-8 h-8 rounded-full flex items-center justify-center"
              style={{ backgroundColor: COLOR_HEX[c], boxShadow: color === c ? `0 0 0 3px var(--surface), 0 0 0 5px ${COLOR_HEX[c]}` : "none" }} />
          ))}
        </div>
      </Field>

      <Field label="Frequency">
        <SegmentedControl color={hex} value={freqType} onChange={setFreqType}
          options={[{ value: "daily", label: "Daily" }, { value: "weekly", label: "Weekly" }]} />
        {freqType === "weekly" && <div className="mt-3"><WeekdayPicker value={days} onChange={setDays} color={hex} /></div>}
      </Field>

      <Toggle checked={hasReminder} onChange={setHasReminder} label="Set a reminder" />
      {hasReminder && <TextInput type="time" value={reminderTime} onChange={e => setReminderTime(e.target.value)} />}

      <Toggle checked={hasGoal} onChange={setHasGoal} label="Add a goal" />
      {hasGoal && (
        <div className="grid grid-cols-2 gap-2.5">
          <TextInput type="number" min="0" inputMode="numeric" value={goalTarget} onChange={e => setGoalTarget(e.target.value)} placeholder="Target" />
          <TextInput value={goalUnit} onChange={e => setGoalUnit(e.target.value)} placeholder="Unit (e.g. minutes)" maxLength={20} />
        </div>
      )}

      <div className="flex gap-2 mt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" className="flex-1" style={{ backgroundColor: hex }} onClick={handleSave}>Save habit</Button>
      </div>
    </div>
  );
}
