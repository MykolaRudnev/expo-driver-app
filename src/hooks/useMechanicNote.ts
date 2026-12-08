import { useCallback, useRef, useState } from 'react';
import { tips } from '../data';
import { haptic } from '../logic/haptics';
import { pickTip } from '../logic/pickTip';
import type { Tip } from '../types/garage';

/**
 * The drawer is always on screen: resting = peek bar only, raised = half or full.
 * Resting keeps the last tip so content doesn't vanish while the sheet slides down.
 */
export type NoteState = { kind: 'resting'; lastTip: Tip | null } | { kind: 'raised'; tip: Tip };

interface MechanicNote {
  note: NoteState;
  /** The sheet starts leaving the peek stop: new tip (never the previous one) + light haptic. */
  onRise: () => void;
  /** The sheet starts returning to the peek stop: soft haptic, once. */
  onRest: () => void;
}

export function useMechanicNote(): MechanicNote {
  const [note, setNote] = useState<NoteState>({ kind: 'resting', lastTip: null });
  // Mirror of `note` read by the handlers: sheet animations can fire twice before React re-renders
  // (fast taps), and a stale closure would then raise/rest twice or reuse the old tip.
  const current = useRef<NoteState>(note);
  const previousId = useRef<string | null>(null);

  const update = (next: NoteState): void => {
    current.current = next;
    setNote(next);
  };

  const onRise = useCallback((): void => {
    if (current.current.kind === 'raised') return;
    const tip = pickTip(tips, previousId.current);
    previousId.current = tip.id;
    update({ kind: 'raised', tip });
    haptic('noteOpen');
  }, []);

  const onRest = useCallback((): void => {
    const now = current.current;
    if (now.kind === 'resting') return;
    update({ kind: 'resting', lastTip: now.tip });
    haptic('noteClose');
  }, []);

  return { note, onRise, onRest };
}
