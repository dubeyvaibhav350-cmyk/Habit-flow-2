import React, { useMemo, useState } from "react";
import { Droplet, Minus, Pencil, Plus, Trash2 } from "lucide-react";
import { Screen, TopBar, Card, Button, FAB, Sheet, Field, TextInput, TextArea, Select, ConfirmDialog, EmptyState, SectionHeader, DayNav } from "../../ui/primitives.jsx";
import { addDays, formatDayLabel, keyOf, todayKey } from "../../lib/date.js";
import { uid } from "../../lib/id.js";
import { useToast } from "../../context/ToastContext.jsx";
import { MEAL_TYPES, WATER_GOAL_GLASSES } from "./nutritionUtils.js";

function MealForm({ initial, dateLabel, onCancel, onSave }) {
  const [mealType, setMealType] = useState(initial?.mealType || "breakfast");
  const [name, setName] = useState(initial?.name || "");
  const [calories, setCalories] = useState(initial?.calories ?? "");
  const [notes, setNotes] = useState(initial?.notes || "");
  const [error, setError] = useState("");

  function handleSave() {
    if (!name.trim()) { setError("Name this food or meal."); return; }
    onSave({ id: initial?.id, mealType, name: name.trim(), calories, notes });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs -mt-1 text-[var(--on-surface-muted)]">{dateLabel}</p>
      <Field label="Meal">
        <Select value={mealType} onChange={e => setMealType(e.target.value)}>
          {MEAL_TYPES.map(t => <option key={t.value} value={t.value}>{t.icon} {t.label}</option>)}
        </Select>
      </Field>
      <Field label="Food / description" error={error}>
        <TextInput value={name} onChange={e => { setName(e.target.value); setError(""); }} placeholder="e.g. Grilled chicken salad" maxLength={70} />
      </Field>
      <Field label="Calories (optional)">
        <TextInput type="number" min="0" inputMode="numeric" value={calories} onChange={e => setCalories(e.target.value)} placeholder="e.g. 450" />
      </Field>
      <Field label="Notes (optional)">
        <TextArea rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ingredients, how it felt, etc." />
      </Field>
      <div className="flex gap-2 mt-1">
        <Button variant="outline" className="flex-1" onClick={onCancel}>Cancel</Button>
        <Button variant="primary" className="flex-1" onClick={handleSave}>Save meal</Button>
      </div>
    </div>
  );
}

export default function NutritionScreen({ onBack, state, setState }) {
  const [date, setDate] = useState(new Date());
  const [sheetMode, setSheetMode] = useState(null);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const { addToast } = useToast();

  const dateKey = keyOf(date);
  const isTodaySel = dateKey === todayKey();
  const dayMeals = useMemo(() => state.meals.filter(m => m.date === dateKey), [state.meals, dateKey]);
  const totalCalories = dayMeals.reduce((s, m) => s + (Number(m.calories) || 0), 0);
  const waterCount = state.water[dateKey] || 0;

  function setWater(n) {
    const clamped = Math.max(0, n);
    setState(s => ({ ...s, water: { ...s.water, [dateKey]: clamped } }));
  }

  function save(data) {
    if (data.id) {
      setState(s => ({ ...s, meals: s.meals.map(m => m.id === data.id ? { ...m, ...data } : m) }));
      addToast("Meal updated");
    } else {
      setState(s => ({ ...s, meals: [...s.meals, { ...data, id: uid("meal"), date: dateKey, createdAt: Date.now() }] }));
      addToast("Meal logged");
    }
    setSheetMode(null); setEditing(null);
  }

  function remove(id) {
    setState(s => ({ ...s, meals: s.meals.filter(m => m.id !== id) }));
    setConfirmDelete(null);
    addToast("Meal removed");
  }

  return (
    <Screen>
      <TopBar title="Nutrition" onBack={onBack} />
      <DayNav label={formatDayLabel(date)} isToday={isTodaySel}
        onPrev={() => setDate(d => addDays(d, -1))} onNext={() => setDate(d => addDays(d, 1))} onToday={() => setDate(new Date())} />

      <Card className="p-4 mb-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Droplet size={16} style={{ color: "#0ea5e9" }} />
            <p className="text-sm font-semibold text-[var(--on-surface)]">Water intake</p>
          </div>
          <p className="text-xs font-medium text-[var(--on-surface-muted)]">{waterCount}/{WATER_GOAL_GLASSES} glasses</p>
        </div>
        <div className="flex items-center gap-2 mb-3">
          {Array.from({ length: WATER_GOAL_GLASSES }).map((_, i) => (
            <button key={i} onClick={() => setWater(i < waterCount ? i : i + 1)} className="flex-1 aspect-square rounded-lg flex items-center justify-center transition-colors"
              style={{ backgroundColor: i < waterCount ? "#0ea5e9" : "var(--surface-container-high)" }}>
              <Droplet size={13} color={i < waterCount ? "#fff" : "var(--on-surface-muted)"} fill={i < waterCount ? "#fff" : "none"} />
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setWater(waterCount - 1)}><Minus size={14} /></Button>
          <Button size="sm" variant="tonal" className="flex-1" onClick={() => setWater(waterCount + 1)}><Plus size={14} /> Add glass</Button>
        </div>
      </Card>

      <SectionHeader title="Meals" action={totalCalories > 0 && <span className="text-xs font-medium text-[var(--on-surface-muted)]">{totalCalories} kcal today</span>} />

      {dayMeals.length === 0 ? (
        <EmptyState icon="🥗" title="No meals logged" body="Log what you eat throughout the day to keep track of your nutrition." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {MEAL_TYPES.map(type => {
            const items = dayMeals.filter(m => m.mealType === type.value);
            if (items.length === 0) return null;
            return (
              <div key={type.value}>
                <p className="text-xs font-semibold uppercase tracking-wide mb-1.5 mt-1 text-[var(--on-surface-muted)]">{type.icon} {type.label}</p>
                <div className="flex flex-col gap-2">
                  {items.map(m => (
                    <Card key={m.id} className="p-3.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate text-[var(--on-surface)]">{m.name}</p>
                        {(m.calories !== "" || m.notes) && (
                          <p className="text-xs text-[var(--on-surface-muted)] mt-0.5">{m.calories !== "" ? `${m.calories} kcal` : ""}{m.calories !== "" && m.notes ? " · " : ""}{m.notes}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => { setEditing(m); setSheetMode("edit"); }} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--on-surface-muted)]"><Pencil size={12} /></button>
                        <button onClick={() => setConfirmDelete(m.id)} className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--danger)]"><Trash2 size={12} /></button>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="h-16" />
      <FAB onClick={() => { setEditing(null); setSheetMode("add"); }} label="Log meal">
        <Plus size={18} /> Log meal
      </FAB>

      <Sheet open={sheetMode !== null} onClose={() => setSheetMode(null)} title={sheetMode === "edit" ? "Edit meal" : "New meal"}>
        <MealForm initial={editing} dateLabel={formatDayLabel(date)} onCancel={() => setSheetMode(null)} onSave={save} />
      </Sheet>

      <ConfirmDialog open={!!confirmDelete} danger title="Delete this meal?" body="This can't be undone."
        confirmLabel="Delete" onCancel={() => setConfirmDelete(null)} onConfirm={() => remove(confirmDelete)} />
    </Screen>
  );
}
