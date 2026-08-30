import { useStore } from "../../lib/useStore.js";
import { KEYS } from "../../lib/storageKeys.js";
import { sanitizeNutritionState } from "./nutritionUtils.js";

export function useNutrition() {
  const [state, setState, loaded] = useStore(KEYS.NUTRITION, { meals: [], water: {} }, sanitizeNutritionState);
  return { state, setState, loaded };
}
