import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { useEffect, useState, type RefObject } from 'react';
import { BackHandler } from 'react-native';

/**
 * Android back button closes an open sheet instead of leaving the app (gorhom doesn't do this).
 * Returns the sheet's onChange handler.
 */
export function useBackToDismiss(ref: RefObject<BottomSheetModal | null>): (index: number) => void {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      ref.current?.dismiss();
      return true;
    });
    return () => sub.remove();
  }, [open, ref]);

  return (index: number) => setOpen(index >= 0);
}
