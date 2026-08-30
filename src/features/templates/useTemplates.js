import { useStore } from "../../lib/useStore.js";
import { KEYS } from "../../lib/storageKeys.js";
import { sanitizeTemplates } from "./templateUtils.js";

export function useTemplates() {
  const [templates, setTemplates, loaded] = useStore(KEYS.TEMPLATES, [], sanitizeTemplates);
  return { templates, setTemplates, loaded };
}
