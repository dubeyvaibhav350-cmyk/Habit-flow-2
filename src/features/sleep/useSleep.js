import { useStore } from "../../lib/useStore.js";
import { KEYS } from "../../lib/storageKeys.js";
import { sanitizeEntries } from "./sleepUtils.js";

export function useSleep() {
  const [entries, setEntries, loaded] = useStore(KEYS.SLEEP, [], sanitizeEntries);
  return { entries, setEntries, loaded };
}
