import { useRef, useState } from 'react';
import { tips } from '../data';
import { haptic } from '../logic/haptics';
import { pickTip } from '../logic/pickTip';
import type { Tip } from '../types/garage';

export type NoteState = { kind: 'closed' } | { kind: 'open'; tip: Tip };

interface MechanicNote {
  note: NoteState;
  open: () => void;
  /** Call once the sheet has actually closed (button, backdrop or swipe). */
  onClosed: () => void;
}

export function useMechanicNote(): MechanicNote {
  const [note, setNote] = useState<NoteState>({ kind: 'closed' });
  const previousId = useRef<string | null>(null);

  const open = (): void => {
    if (note.kind === 'open') return;
    const tip = pickTip(tips, previousId.current);
    previousId.current = tip.id;
    setNote({ kind: 'open', tip });
    haptic('noteOpen');
  };

  const onClosed = (): void => {
    if (note.kind === 'closed') return;
    setNote({ kind: 'closed' });
    haptic('noteClose');
  };

  return { note, open, onClosed };
}
