import type { Tip } from '../types/garage';

/** Random tip that is never the previous one (unless the pool has a single tip). */
export function pickTip(tips: readonly Tip[], previousId: string | null, rng: () => number = Math.random): Tip {
  const pool = tips.length > 1 ? tips.filter((t) => t.id !== previousId) : tips;
  const tip = pool[Math.floor(rng() * pool.length)];
  if (tip === undefined) throw new Error('pickTip: empty tip pool');
  return tip;
}
