import { useCallback, useEffect, useRef, useState } from "react";
import storage from "../storage.js";

/**
 * useStore — generic offline-first persisted state, backed by the app's
 * localStorage-based storage.js. Every feature module (planner, workout,
 * study, nutrition, sleep, journal, templates...) uses this so data survives
 * reloads and works fully offline, with no network calls at all.
 *
 * @param {string} key - unique storage key, e.g. "habitflow:workout:v1"
 * @param {*} defaultValue - value used until load finishes / if nothing saved
 * @param {(raw:any)=>any} [sanitize] - optional function to validate/clean parsed data
 * @returns {[value, update, loaded, hadStoredValue]} hadStoredValue tells you
 * whether anything was ever actually saved under this key (as opposed to the
 * loaded value simply *looking* like the default) — the correct signal for
 * "is this truly a first run", since a user-triggered reset can legitimately
 * persist a value that's shaped just like the default.
 */
export function useStore(key, defaultValue, sanitize) {
  const [data, setData] = useState(defaultValue);
  const [loaded, setLoaded] = useState(false);
  const [hadStoredValue, setHadStoredValue] = useState(false);
  const sanitizeRef = useRef(sanitize);
  sanitizeRef.current = sanitize;

  useEffect(() => {
    let cancelled = false;
    storage.get(key).then((res) => {
      if (cancelled) return;
      if (res && typeof res.value === "string") {
        setHadStoredValue(true);
        try {
          const parsed = JSON.parse(res.value);
          setData(sanitizeRef.current ? sanitizeRef.current(parsed) : parsed);
        } catch (e) {
          console.error(`useStore: failed to parse "${key}", using default`, e);
          setData(defaultValue);
        }
      }
      setLoaded(true);
    }).catch((e) => {
      console.error(`useStore: failed to load "${key}"`, e);
      setLoaded(true);
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback((updater) => {
    setHadStoredValue(true);
    setData((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      storage.set(key, JSON.stringify(next)).catch((e) => {
        console.error(`useStore: failed to save "${key}"`, e);
      });
      return next;
    });
  }, [key]);

  return [data, update, loaded, hadStoredValue];
}

export default useStore;
