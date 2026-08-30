import React, { useState } from "react";
import { Bell, Moon, RotateCcw, Sun, Trash2 } from "lucide-react";
import { Screen, TopBar, Card, Toggle, Button, ConfirmDialog } from "../../ui/primitives.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import storage from "../../storage.js";
import { KEYS } from "../../lib/storageKeys.js";

export default function SettingsScreen({ onBack, habitsState, updateHabitSettings, resetHabitData }) {
  const { isDark, toggleTheme } = useTheme();
  const { addToast } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmEraseAll, setConfirmEraseAll] = useState(false);
  const [permNote, setPermNote] = useState("");

  function handleReminderToggle(next) {
    updateHabitSettings({ remindersEnabled: next });
    if (next) {
      try {
        if (window.Notification && Notification.permission === "default") {
          Notification.requestPermission().then(p => {
            setPermNote(p === "granted" ? "Browser alerts enabled." : "In-app reminders only — browser permission was declined.");
          });
        } else if (window.Notification && Notification.permission === "denied") {
          setPermNote("Browser alerts are blocked — you'll still get in-app reminders while the app is open.");
        }
      } catch (e) {
        setPermNote("Browser alerts aren't available here — you'll still get in-app reminders.");
      }
    }
  }

  async function eraseAllData() {
    const keys = Object.values(KEYS);
    await Promise.all(keys.map(k => storage.delete(k).catch(() => {})));
    setConfirmEraseAll(false);
    addToast("All HabitFlow data erased");
    setTimeout(() => window.location.reload(), 400);
  }

  return (
    <Screen>
      <TopBar title="Settings" onBack={onBack} />

      <p className="text-xs font-semibold uppercase tracking-wide mb-2 text-[var(--on-surface-muted)]">Appearance</p>
      <Card className="p-3.5 mb-5">
        <div className="flex items-center gap-2.5 mb-0">
          {isDark ? <Moon size={17} className="text-[var(--on-surface-variant)]" /> : <Sun size={17} style={{ color: "var(--warning)" }} />}
          <div className="flex-1"><Toggle checked={isDark} onChange={toggleTheme} label="Dark mode" /></div>
        </div>
      </Card>

      <p className="text-xs font-semibold uppercase tracking-wide mb-2 text-[var(--on-surface-muted)]">Notifications</p>
      <Card className="p-3.5 mb-2">
        <div className="flex items-center gap-2.5">
          <Bell size={17} className="text-[var(--on-surface-variant)]" />
          <div className="flex-1"><Toggle checked={habitsState.settings.remindersEnabled} onChange={handleReminderToggle} label="Habit reminders" /></div>
        </div>
      </Card>
      {permNote && <p className="text-xs px-1 mb-3 text-[var(--on-surface-muted)]">{permNote}</p>}
      <p className="text-xs leading-relaxed mb-6 px-1 text-[var(--on-surface-muted)]">
        Reminders check every 30 seconds while HabitFlow is open and show an in-app alert; browser push notifications require permission and may not be available in every environment.
      </p>

      <p className="text-xs font-semibold uppercase tracking-wide mb-2 text-[var(--on-surface-muted)]">Data</p>
      <div className="flex flex-col gap-2.5 mb-6">
        <Button variant="dangerTonal" onClick={() => setConfirmReset(true)}><RotateCcw size={15} /> Reset habit tracker data</Button>
        <Button variant="danger" onClick={() => setConfirmEraseAll(true)}><Trash2 size={15} /> Erase all HabitFlow data</Button>
      </div>

      <p className="text-xs text-center mt-4 text-[var(--on-surface-muted)]">HabitFlow · everything is stored on this device only, fully offline</p>

      <ConfirmDialog open={confirmReset} danger title="Reset habit tracker data?" body="This deletes every habit, streak, and achievement. Your planner, workout, study, nutrition, sleep and journal data are not affected."
        confirmLabel="Reset" onCancel={() => setConfirmReset(false)} onConfirm={() => { setConfirmReset(false); resetHabitData(); }} />

      <ConfirmDialog open={confirmEraseAll} danger title="Erase everything?" body="This permanently deletes all data across every section of HabitFlow — habits, planner, workout, study, nutrition, sleep, journal and templates. This can't be undone."
        confirmLabel="Erase everything" onCancel={() => setConfirmEraseAll(false)} onConfirm={eraseAllData} />
    </Screen>
  );
}
