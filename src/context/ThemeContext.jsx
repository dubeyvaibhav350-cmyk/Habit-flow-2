import React, { createContext, useContext, useEffect, useState } from "react";
import storage from "../storage.js";
import { HABITS_STORAGE_KEY } from "../lib/habitUtils.js";

const THEME_KEY = "habitflow:theme";

const ThemeContext = createContext({ theme: "light", isDark: false, toggleTheme: () => {}, ready: false });

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const own = await storage.get(THEME_KEY);
        if (!cancelled && own && own.value) {
          setTheme(own.value === "dark" ? "dark" : "light");
          setReady(true);
          return;
        }
        // Migrate from the legacy single-file app's theme field, if present,
        // so upgrading doesn't reset an existing user's dark/light choice.
        const legacy = await storage.get(HABITS_STORAGE_KEY);
        let migrated = "light";
        if (!cancelled && legacy && legacy.value) {
          try {
            const parsed = JSON.parse(legacy.value);
            if (parsed && parsed.theme === "dark") migrated = "dark";
          } catch (e) { /* ignore */ }
        }
        if (!cancelled) {
          setTheme(migrated);
          storage.set(THEME_KEY, migrated).catch(() => {});
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark"); else root.classList.remove("dark");
  }, [theme]);

  function toggleTheme() {
    setTheme(prev => {
      const next = prev === "dark" ? "light" : "dark";
      storage.set(THEME_KEY, next).catch(() => {});
      return next;
    });
  }

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === "dark", toggleTheme, ready }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
