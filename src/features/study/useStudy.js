import { useStore } from "../../lib/useStore.js";
import { KEYS } from "../../lib/storageKeys.js";
import { sanitizeSessions } from "./studyUtils.js";

export function useStudy() {
  const [sessions, setSessions, loaded] = useStore(KEYS.STUDY, [], sanitizeSessions);
  return { sessions, setSessions, loaded };
}
