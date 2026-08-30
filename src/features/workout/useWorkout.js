import { useStore } from "../../lib/useStore.js";
import { KEYS } from "../../lib/storageKeys.js";
import { sanitizeSessions } from "./workoutUtils.js";

export function useWorkout() {
  const [sessions, setSessions, loaded] = useStore(KEYS.WORKOUT, [], sanitizeSessions);
  return { sessions, setSessions, loaded };
}
