import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useColors } from '../theme';
import type { ServiceStatus } from '../types/garage';

interface StatusIconProps {
  status: ServiceStatus;
  size?: number;
}

const ICON = 20;

/** Shape differs per status (circle-check / clock / filled square "!") so color is never the only signal. */
export function StatusIcon({ status, size = ICON }: StatusIconProps) {
  const c = useColors();
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" accessibilityElementsHidden importantForAccessibility="no">
      {status === 'ok' && (
        <>
          <Circle cx={10} cy={10} r={8.5} stroke={c.success} strokeWidth={1.5} fill="none" />
          <Path d="M6 10.2l2.6 2.6L14 7.4" stroke={c.success} strokeWidth={1.8} fill="none" strokeLinecap="square" />
        </>
      )}
      {status === 'soon' && (
        <>
          <Circle cx={10} cy={10} r={8.5} stroke={c.warning} strokeWidth={1.5} fill="none" />
          <Path d="M10 5.5V10l3 2" stroke={c.warning} strokeWidth={1.8} fill="none" strokeLinecap="square" />
        </>
      )}
      {status === 'overdue' && (
        <>
          <Rect x={1.5} y={1.5} width={17} height={17} fill={c.danger} />
          <Path d="M10 5v6.2" stroke={c.onAccent} strokeWidth={2.2} />
          <Rect x={8.9} y={13.3} width={2.2} height={2.2} fill={c.onAccent} />
        </>
      )}
    </Svg>
  );
}
