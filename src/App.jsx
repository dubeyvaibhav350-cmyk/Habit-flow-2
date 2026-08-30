import React, { useState } from "react";
import { BarChart3, LayoutGrid, Home as HomeIcon, ListChecks } from "lucide-react";

import { ThemeProvider, useTheme } from "./context/ThemeContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import storage from "./storage.js";
import { HABITS_STORAGE_KEY } from "./lib/habitUtils.js";

import { useHabits } from "./features/habits/useHabits.js";
import { usePlanner } from "./features/planner/usePlanner.js";
import { useWorkout } from "./features/workout/useWorkout.js";
import { useStudy } from "./features/study/useStudy.js";
import { useNutrition } from "./features/nutrition/useNutrition.js";
import { useSleep } from "./features/sleep/useSleep.js";
import { useJournal } from "./features/journal/useJournal.js";
import { useTemplates } from "./features/templates/useTemplates.js";

import HomeDashboard from "./features/dashboard/HomeDashboard.jsx";
import PlannerScreen from "./features/planner/PlannerScreen.jsx";
import WorkoutScreen from "./features/workout/WorkoutScreen.jsx";
import StudyScreen from "./features/study/StudyScreen.jsx";
import NutritionScreen from "./features/nutrition/NutritionScreen.jsx";
import SleepScreen from "./features/sleep/SleepScreen.jsx";
import JournalScreen from "./features/journal/JournalScreen.jsx";
import TemplatesScreen from "./features/templates/TemplatesScreen.jsx";
import ProgressScreen from "./features/progress/ProgressScreen.jsx";
import SettingsScreen from "./features/settings/SettingsScreen.jsx";
import HabitsScreen from "./features/habits/HabitsScreen.jsx";
import MoreScreen from "./features/more/MoreScreen.jsx";

/* ============================== error boundary ============================== */

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(err) { console.error("HabitFlow render error:", err); }
  handleReset = () => {
    try { storage.delete(HABITS_STORAGE_KEY); } catch (e) { /* ignore */ }
    this.setState({ hasError: false });
    if (this.props.onReset) this.props.onReset();
  };
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center px-6" style={{ background: "var(--bg)" }}>
          <div className="max-w-xs text-center">
            <p className="text-3xl mb-3">🌱</p>
            <p className="font-semibold mb-1" style={{ color: "var(--on-surface)" }}>Something went wrong</p>
            <p className="text-sm mb-5" style={{ color: "var(--on-surface-muted)" }}>HabitFlow hit an unexpected error. Resetting will clear your habit tracker data and start fresh — your other sections are unaffected.</p>
            <button onClick={this.handleReset} className="w-full py-3 rounded-xl text-white text-sm font-semibold" style={{ backgroundColor: "var(--primary)" }}>Reset and reload</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/* ============================== bottom nav ============================== */

const NAV_ITEMS = [
  { key: "home", label: "Home", icon: HomeIcon },
  { key: "planner", label: "Planner", icon: ListChecks },
  { key: "progress", label: "Progress", icon: BarChart3 },
  { key: "more", label: "More", icon: LayoutGrid },
];

function BottomNav({ active, onSelect }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto border-t px-2 pt-2 flex items-center justify-around safe-bottom"
      style={{ height: "var(--nav-height)", background: "var(--surface)", borderColor: "var(--outline-variant)", backdropFilter: "blur(10px)" }}>
      {NAV_ITEMS.map(item => {
        const Icon = item.icon;
        const isActive = active === item.key;
        return (
          <button key={item.key} onClick={() => onSelect(item.key)} className="flex flex-col items-center gap-1 px-3 py-1.5 flex-1">
            <Icon size={21} strokeWidth={isActive ? 2.4 : 2} color={isActive ? "var(--primary)" : "var(--on-surface-muted)"} />
            <span className="font-medium" style={{ fontSize: "10px", color: isActive ? "var(--primary)" : "var(--on-surface-muted)" }}>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

/* ============================== module screen registry ============================== */
// Every non-tab section (reached via the dashboard's quick cards or the More
// grid) is rendered here so both entry points share one back-stack slot.

function ModuleScreen({ moduleKey, onBack, data }) {
  switch (moduleKey) {
    case "habits":
      return <HabitsScreen onBack={onBack} habitsState={data.habits.state} toggleHabit={data.habits.toggleHabit} saveHabit={data.habits.saveHabit} deleteHabit={data.habits.deleteHabit} />;
    case "workout":
      return <WorkoutScreen onBack={onBack} sessions={data.workout.sessions} setSessions={data.workout.setSessions} templates={data.templates.templates} />;
    case "study":
      return <StudyScreen onBack={onBack} sessions={data.study.sessions} setSessions={data.study.setSessions} templates={data.templates.templates} />;
    case "nutrition":
      return <NutritionScreen onBack={onBack} state={data.nutrition.state} setState={data.nutrition.setState} />;
    case "sleep":
      return <SleepScreen onBack={onBack} entries={data.sleep.entries} setEntries={data.sleep.setEntries} />;
    case "journal":
      return <JournalScreen onBack={onBack} entries={data.journal.entries} setEntries={data.journal.setEntries} />;
    case "templates":
      return <TemplatesScreen onBack={onBack} templates={data.templates.templates} setTemplates={data.templates.setTemplates} />;
    case "settings":
      return <SettingsScreen onBack={onBack} habitsState={data.habits.state} updateHabitSettings={data.habits.updateSettings} resetHabitData={data.habits.resetHabitData} />;
    default:
      return null;
  }
}

/* ============================== root app ============================== */

function AppInner() {
  const { ready: themeReady } = useTheme();
  const [tab, setTab] = useState("home");
  const [openModule, setOpenModule] = useState(null); // string key or null

  const habits = useHabits();
  const planner = usePlanner();
  const workout = useWorkout();
  const study = useStudy();
  const nutrition = useNutrition();
  const sleep = useSleep();
  const journal = useJournal();
  const templates = useTemplates();

  const data = { habits, planner, workout, study, nutrition, sleep, journal, templates };

  const allLoaded = themeReady && habits.loaded && planner.loaded && workout.loaded && study.loaded && nutrition.loaded && sleep.loaded && journal.loaded && templates.loaded;

  function navigateToModule(key) {
    setOpenModule(key);
  }
  function closeModule() {
    setOpenModule(null);
  }
  function selectTab(key) {
    setOpenModule(null);
    setTab(key);
  }

  if (!allLoaded) {
    return <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }} />;
  }

  return (
    <div className="min-h-screen w-full" style={{ background: "var(--bg)" }}>
      <div className="max-w-md mx-auto min-h-screen flex flex-col relative">
        <div className="flex-1 pb-24">
          {openModule ? (
            <ModuleScreen moduleKey={openModule} onBack={closeModule} data={data} />
          ) : (
            <>
              {tab === "home" && (
                <HomeDashboard
                  habitsState={habits.state} toggleHabit={habits.toggleHabit}
                  plannerTasks={planner.tasks} workoutSessions={workout.sessions} studySessions={study.sessions}
                  nutritionState={nutrition.state} sleepEntries={sleep.entries} journalEntries={journal.entries}
                  onNavigate={navigateToModule}
                />
              )}
              {tab === "planner" && (
                <PlannerScreen tasks={planner.tasks} setTasks={planner.setTasks} templates={templates.templates} />
              )}
              {tab === "progress" && (
                <ProgressScreen habitsState={habits.state} plannerTasks={planner.tasks}
                  workoutSessions={workout.sessions} studySessions={study.sessions} sleepEntries={sleep.entries} journalEntries={journal.entries} />
              )}
              {tab === "more" && <MoreScreen onOpen={navigateToModule} />}
            </>
          )}
        </div>

        <BottomNav active={openModule ? null : tab} onSelect={selectTab} />
      </div>
    </div>
  );
}

export default function App() {
  const [resetKey, setResetKey] = useState(0);
  return (
    <ThemeProvider>
      <ToastProvider>
        <ErrorBoundary key={resetKey} onReset={() => setResetKey(k => k + 1)}>
          <AppInner />
        </ErrorBoundary>
      </ToastProvider>
    </ThemeProvider>
  );
}
