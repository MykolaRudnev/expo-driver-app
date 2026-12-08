import { SvgXml } from 'react-native-svg';
import { compactSvg } from '../assets/cars/compact';
import { estateSvg } from '../assets/cars/estate';
import { hatchbackSvg } from '../assets/cars/hatchback';
import { useColors } from '../theme';

/** Body style (from data) → CC0 side-view drawing. Register a new SVG here to support custom cars. */
const DRAWINGS: Record<string, string> = {
  estate: estateSvg,
  compact: compactSvg,
  hatchback: hatchbackSvg,
};

// Recoloured XML per (drawing, ink) — survives remounts, so the 69 KB estate isn't re-processed
// on every car switch or drawer rise. Tiny: 3 shapes × 2 themes.
const recoloured = new Map<string, string>();

function inked(shape: string, source: string, ink: string): string {
  const key = `${shape}|${ink}`;
  let xml = recoloured.get(key);
  if (xml === undefined) {
    xml = source.replace(/#000000|#000\b|black/gi, ink);
    recoloured.set(key, xml);
  }
  return xml;
}

// Drawings are ~2.5:1 side views; a fixed box keeps the layout from jumping between cars.
const ASPECT = 0.4;

interface CarIllustrationProps {
  shape: string;
  width: number;
}

export function CarIllustration({ shape, width }: CarIllustrationProps) {
  const c = useColors();
  // Unknown (future/custom) shapes fall back to the generic car.
  const source = DRAWINGS[shape] ?? hatchbackSvg;
  // Pure-black ink becomes the brand navy, so the drawings sit in the palette (and flip in dark mode).
  const xml = inked(shape in DRAWINGS ? shape : 'hatchback', source, c.textPrimary);
  return (
    <SvgXml
      xml={xml}
      width={width}
      height={width * ASPECT}
      aria-hidden
    />
  );
}
