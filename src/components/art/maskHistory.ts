// Pure snapshot boundary: no DOM, provider or persistence dependencies.
export const MASK_HISTORY_LIMIT = 15;
export function pushMaskSnapshot(history: readonly Uint8ClampedArray[], mask: Uint8ClampedArray): Uint8ClampedArray[] {
  return [...history.slice(-(MASK_HISTORY_LIMIT - 1)), new Uint8ClampedArray(mask)];
}
export function popMaskSnapshot(history: readonly Uint8ClampedArray[]): {history: Uint8ClampedArray[]; mask: Uint8ClampedArray} | null {
  if (!history.length) return null;
  return {history: history.slice(0,-1), mask: new Uint8ClampedArray(history[history.length-1])};
}
