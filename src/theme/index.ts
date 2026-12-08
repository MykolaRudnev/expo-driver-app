import { useColorScheme } from 'react-native';
import { dark, light, type ColorTokens } from './semantic';

export { space, fontSize, fontFamily, tracking, stroke, duration, carSwitch, spring, size, drawerPeek, drawerStops, scrimOpacity } from './primitives';
export type { ColorTokens } from './semantic';

export function useColors(): ColorTokens {
  return useColorScheme() === 'dark' ? dark : light;
}
