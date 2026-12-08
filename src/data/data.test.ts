import type { Localized } from '../types/garage';
import { cars, tips } from './index';

// Drawings registered in src/components/CarIllustration.tsx (DRAWINGS). Keep in sync.
const SHAPES = ['estate', 'compact', 'hatchback'];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_MONTH = /^\d{4}-\d{2}$/;

const filled = (l: Localized): boolean => l.pl.trim() !== '' && l.en.trim() !== '';

describe('bundled garage data', () => {
  it('car ids are unique and shapes are registered', () => {
    const ids = cars.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of cars) expect(SHAPES).toContain(c.shape);
  });

  it('every date is a valid ISO date', () => {
    const dates = cars.flatMap((c) => [c.nextService?.date ?? null, ...c.items.map((i) => i.due.date)]);
    for (const d of dates) {
      if (d === null) continue;
      expect(d).toMatch(ISO_DATE);
      expect(Number.isNaN(Date.parse(d))).toBe(false);
    }
  });

  it('every month is YYYY-MM', () => {
    for (const c of cars) for (const m of c.monthlyKm) expect(m.month).toMatch(ISO_MONTH);
  });

  it('localized fields are non-empty in pl and en', () => {
    for (const c of cars) {
      if (c.nextService !== null) expect(filled(c.nextService.label)).toBe(true);
      for (const i of c.items) expect(filled(i.name)).toBe(true);
    }
  });

  it('every due has a km or a date', () => {
    for (const c of cars) {
      const dues = [...(c.nextService === null ? [] : [c.nextService]), ...c.items.map((i) => i.due)];
      for (const d of dues) expect(d.km !== null || d.date !== null).toBe(true);
    }
  });
});

describe('bundled tips', () => {
  it('ids are unique and text is non-empty', () => {
    const ids = tips.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of tips) expect(filled(t.text)).toBe(true);
  });
});
