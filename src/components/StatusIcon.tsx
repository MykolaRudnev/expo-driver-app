import type { ReactElement } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { size as sizes, useColors, type ColorTokens } from '../theme';
import type { ServiceStatus } from '../types/garage';

interface StatusIconProps {
  status: ServiceStatus;
  size?: number;
}

/** Shape differs per status (circle-check / clock / filled square "!") so color is never the only signal. */
function glyph(status: ServiceStatus, c: ColorTokens): ReactElement {
  switch (status) {
    case 'ok':
      return (
        <>
          <Circle cx={10} cy={10} r={8.5} stroke={c.success} strokeWidth={1.5} fill="none" />
          <Path d="M6 10.2l2.6 2.6L14 7.4" stroke={c.success} strokeWidth={1.8} fill="none" strokeLinecap="square" />
        </>
      );
    case 'soon':
      return (
        <>
          <Circle cx={10} cy={10} r={8.5} stroke={c.warning} strokeWidth={1.5} fill="none" />
          <Path d="M10 5.5V10l3 2" stroke={c.warning} strokeWidth={1.8} fill="none" strokeLinecap="square" />
        </>
      );
    case 'overdue':
      return (
        <>
          <Rect x={1.5} y={1.5} width={17} height={17} fill={c.danger} />
          <Path d="M10 5v6.2" stroke={c.onAccent} strokeWidth={2.2} />
          <Rect x={8.9} y={13.3} width={2.2} height={2.2} fill={c.onAccent} />
        </>
      );
  }
}

export function StatusIcon({ status, size = sizes.icon }: StatusIconProps) {
  const c = useColors();
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" aria-hidden>
      {glyph(status, c)}
    </Svg>
  );
}
