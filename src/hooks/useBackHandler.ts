import { useEffect } from 'react';
import { BackHandler } from 'react-native';

/** While `active`, Android back runs `onBack` instead of leaving the app (sheets don't do this themselves). */
export function useBackHandler(active: boolean, onBack: () => void): void {
  useEffect(() => {
    if (!active) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [active, onBack]);
}
