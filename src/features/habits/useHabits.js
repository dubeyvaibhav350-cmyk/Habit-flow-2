import { useCallback, useEffect, useRef } from "react";
import { useStore } from "../../lib/useStore.js";
import { useToast } from "../../context/ToastContext.jsx";
import {
  HABITS_STORAGE_KEY, ACHIEVEMENTS, sanitizeHabitState, sanitizeHabit,
  computeGlobalStats, isScheduled, seedHabits,
} from "../../lib/habitUtils.js";
import { todayKey, pad } from "../../lib/date.js";

const DEFAULT_STATE = { habits: [], xp: 0, achievements: [], settings: { remindersEnabled: false } };

function seededDefault() {
  return { habits: seedHabits(), xp: 35, achievements: [], settings: { remindersEnabled: false } };
}

export function useHabits() {
  const [state, setState, loaded, hadStoredValue] = useStore(HABITS_STORAGE_KEY, DEFAULT_STATE, (parsed) => {
    const clean = sanitizeHabitState(parsed);
    const { theme, ...rest } = clean;
    return rest;
  });
  const { addToast } = useToast();
  const seededRef = useRef(false);

  // First-run seeding only: seed demo habits solely when nothing was ever
  // saved under this key (hadStoredValue is false). This intentionally does
  // NOT key off the loaded data being empty — a user who resets their data,
  // or who legitimately has zero habits, has an explicit stored value and
  // must never see demo habits reappear on their next visit.
  useEffect(() => {
    if (loaded && !hadStoredValue && !seededRef.current) {
      seededRef.current = true;
      setState(seededDefault());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, hadStoredValue]);

  const toggleHabit = useCallback((id) => {
    const dateKey = todayKey();
    setState(prev => {
      const habit = prev.habits.find(h => h.id === id);
      if (!habit) return prev;
      const wasDone = !!habit.history[dateKey];
      const hist = { ...habit.history };
      if (wasDone) delete hist[dateKey]; else hist[dateKey] = true;
      const habits = prev.habits.map(h => h.id === id ? { ...h, history: hist } : h);
      let xp = Math.max(0, prev.xp + (wasDone ? -10 : 10));

      const stats = computeGlobalStats(habits, xp);
      let achievements = prev.achievements;
      const newly = ACHIEVEMENTS.filter(a => !achievements.includes(a.id) && a.check(stats));
      if (newly.length) {
        achievements = [...achievements, ...newly.map(a => a.id)];
        xp += newly.length * 25;
      }
      if (newly.length) newly.forEach(a => addToast(`Achievement unlocked · ${a.name}`));
      else addToast(wasDone ? "Marked incomplete" : "+10 XP · nice work");

      return { ...prev, habits, xp, achievements };
    });
  }, [setState, addToast]);

  const saveHabit = useCallback((data) => {
    setState(prev => {
      let habits;
      const isNew = !data.id;
      if (isNew) {
        const habit = sanitizeHabit({ ...data, id: "h_" + Date.now() + "_" + Math.floor(Math.random() * 9999), history: {}, createdAt: Date.now() });
        habits = [...prev.habits, habit];
      } else {
        habits = prev.habits.map(h => h.id === data.id ? sanitizeHabit({ ...h, ...data, history: h.history, createdAt: h.createdAt }) : h);
      }
      return { ...prev, habits };
    });
    addToast(data.id ? "Habit updated" : "Habit added");
  }, [setState, addToast]);

  const deleteHabit = useCallback((id) => {
    setState(prev => ({ ...prev, habits: prev.habits.filter(h => h.id !== id) }));
    addToast("Habit removed");
  }, [setState, addToast]);

  const updateSettings = useCallback((patch) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, [setState]);

  const resetHabitData = useCallback(() => {
    setState({ habits: [], xp: 0, achievements: [], settings: { remindersEnabled: false } });
    addToast("Habit data reset");
  }, [setState, addToast]);

  // reminder polling — same behavior as the original app
  useEffect(() => {
    const interval = setInterval(() => {
      if (!state.settings.remindersEnabled) return;
      const now = new Date();
      const hhmm = pad(now.getHours()) + ":" + pad(now.getMinutes());
      state.habits.forEach(h => {
        if (h.reminderTime === hhmm && isScheduled(h, now) && !h.history[todayKey()]) {
          addToast(`Time for "${h.name}"`);
          try {
            if (window.Notification && Notification.permission === "granted") {
              new Notification("HabitFlow", { body: `Time for ${h.name}` });
            }
          } catch (e) { /* ignore */ }
        }
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [state.habits, state.settings.remindersEnabled, addToast]);

  return { state, loaded, toggleHabit, saveHabit, deleteHabit, updateSettings, resetHabitData };
}
