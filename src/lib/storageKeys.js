// storageKeys.js — one place listing every persisted key so it's easy to see
// the full data footprint of the app and avoid collisions between modules.
export const KEYS = {
  HABITS: "habitflow:state",        // legacy key, owned by habitUtils.js — do not change
  THEME: "habitflow:theme",
  PLANNER: "habitflow:planner:v1",
  WORKOUT: "habitflow:workout:v1",
  STUDY: "habitflow:study:v1",
  NUTRITION: "habitflow:nutrition:v1",
  SLEEP: "habitflow:sleep:v1",
  JOURNAL: "habitflow:journal:v1",
  TEMPLATES: "habitflow:templates:v1",
};
