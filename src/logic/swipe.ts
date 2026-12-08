/** Horizontal distance (pt) or fling speed (pt/s) that counts as "go to the next car". */
export const SWIPE_DISTANCE = 64;
export const SWIPE_VELOCITY = 600;
/** How much the content follows the finger: normal vs past the first/last car. */
export const DRAG_FOLLOW = 0.35;
export const EDGE_FOLLOW = 0.12;

/**
 * Index the user lands on after a horizontal swipe. Swipe left (negative x) → next car,
 * swipe right → previous. Stays put if the gesture was too small or there is no neighbour.
 * Runs on the UI thread inside the gesture, so it's a worklet.
 */
export function swipeTarget(index: number, count: number, translationX: number, velocityX: number): number {
  'worklet';
  const far = Math.abs(translationX) >= SWIPE_DISTANCE;
  const fast = Math.abs(velocityX) >= SWIPE_VELOCITY && Math.sign(velocityX) === Math.sign(translationX);
  if (!far && !fast) return index;
  const next = translationX < 0 ? index + 1 : index - 1;
  return next < 0 || next >= count ? index : next;
}

/** Android's system back gesture lives at the screen edges; the swipe ignores touches starting there. */
export const EDGE_GUARD = 24;

/**
 * How far (−1…1) the tab indicator has travelled toward the neighbour while dragging.
 * Full travel at SWIPE_DISTANCE; no travel past the first/last car.
 */
export function dragProgress(index: number, count: number, translationX: number): number {
  'worklet';
  const p = Math.max(-1, Math.min(1, -translationX / SWIPE_DISTANCE));
  if ((p < 0 && index === 0) || (p > 0 && index === count - 1)) return 0;
  return p;
}

/** Content offset while dragging: follows the finger, resists past the ends. */
export function dragOffset(index: number, count: number, translationX: number): number {
  'worklet';
  const atEdge = (index === 0 && translationX > 0) || (index === count - 1 && translationX < 0);
  return translationX * (atEdge ? EDGE_FOLLOW : DRAG_FOLLOW);
}
