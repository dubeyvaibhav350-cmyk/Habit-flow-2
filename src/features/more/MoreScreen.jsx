import React from "react";
import { BookOpen, ChevronRight, Dumbbell, ListChecks, Moon, NotebookPen, Repeat, Salad, Settings as SettingsIcon, Target } from "lucide-react";
import { Screen, TopBar, Card } from "../../ui/primitives.jsx";

const ITEMS = [
  { key: "habits", label: "Habits", desc: "Streaks, calendar & details", icon: Target, bg: "var(--primary-container)", color: "var(--on-primary-container)" },
  { key: "workout", label: "Workout", desc: "Log your own exercises", icon: Dumbbell, bg: "#fef3c7", color: "#b45309" },
  { key: "study", label: "Study Planner", desc: "Subjects & study time", icon: BookOpen, bg: "#ede9fe", color: "#7c3aed" },
  { key: "nutrition", label: "Nutrition", desc: "Meals & water intake", icon: Salad, bg: "#dcfce7", color: "#16a34a" },
  { key: "sleep", label: "Sleep", desc: "Bedtime, wake time & quality", icon: Moon, bg: "#e0e7ff", color: "#4f46e5" },
  { key: "journal", label: "Journal", desc: "Mood & daily reflections", icon: NotebookPen, bg: "#fce7f3", color: "#db2777" },
  { key: "templates", label: "Weekly Templates", desc: "Recurring Mon–Sun plans", icon: Repeat, bg: "#dbeafe", color: "#2563eb" },
  { key: "settings", label: "Settings", desc: "Appearance, reminders & data", icon: SettingsIcon, bg: "var(--surface-container-high)", color: "var(--on-surface-variant)" },
];

export default function MoreScreen({ onOpen }) {
  return (
    <Screen>
      <TopBar title="More" subtitle="Every section" />
      <div className="flex flex-col gap-2.5">
        {ITEMS.map(item => {
          const Icon = item.icon;
          return (
            <Card key={item.key} onClick={() => onOpen(item.key)} className="p-3.5 flex items-center gap-3">
              <div className="w-11 h-11 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: item.bg }}>
                <Icon size={19} color={item.color} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--on-surface)]">{item.label}</p>
                <p className="text-xs text-[var(--on-surface-muted)] truncate">{item.desc}</p>
              </div>
              <ChevronRight size={17} className="text-[var(--on-surface-muted)] shrink-0" />
            </Card>
          );
        })}
      </div>
    </Screen>
  );
}
