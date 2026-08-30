import { useStore } from "../../lib/useStore.js";
import { KEYS } from "../../lib/storageKeys.js";
import { sanitizeEntries } from "./journalUtils.js";

export function useJournal() {
  const [entries, setEntries, loaded] = useStore(KEYS.JOURNAL, [], sanitizeEntries);
  return { entries, setEntries, loaded };
}
