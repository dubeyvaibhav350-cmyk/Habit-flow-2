import { useStore } from "../../lib/useStore.js";
import { KEYS } from "../../lib/storageKeys.js";
import { sanitizeTasks } from "./plannerUtils.js";

export function usePlanner() {
  const [tasks, setTasks, loaded] = useStore(KEYS.PLANNER, [], sanitizeTasks);
  return { tasks, setTasks, loaded };
}
