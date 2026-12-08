import { cars } from '../data';
import type { Car, Due, Localized, MonthlyKm } from '../types/garage';
import { averageKmPerMonth, buildCarView, formatKm, remaining } from './service';

const now = new Date('2026-12-08T12:00:00Z');
const loc = (text: string): Localized => ({ pl: `${text} pl`, en: text });
const twoMonths: MonthlyKm[] = [
  { month: '2026-10', km: 1000 },
  { month: '2026-11', km: 1000 },
];

function car(overrides: Partial<Car>): Car {
  return { id: 'c', name: 'C', model: 'M', shape: 'hatch', odometerKm: 10_000, nextService: null, items: [], monthlyKm: twoMonths, ...overrides };
}

describe('formatters', () => {
  it('formatKm groups thousands', () => {
    expect(formatKm(125660)).toBe('125\u202F660');
    expect(formatKm(999)).toBe('999');
    expect(formatKm(1000.4)).toBe('1\u202F000');
  });
});

describe('averageKmPerMonth', () => {
  it('is null below 2 months', () => {
    expect(averageKmPerMonth(car({ monthlyKm: [] }))).toBeNull();
    expect(averageKmPerMonth(car({ monthlyKm: [{ month: '2026-11', km: 900 }] }))).toBeNull();
  });
  it('averages', () => {
    expect(averageKmPerMonth(car({ monthlyKm: [{ month: '2026-10', km: 800 }, { month: '2026-11', km: 1200 }] }))).toBe(1000);
  });
});

describe('remaining', () => {
  const kmDue = (km: number): Due => ({ km, date: null });
  const dateDue = (date: string): Due => ({ km: null, date });

  it('km thresholds', () => {
    expect(remaining(kmDue(11_001), 10_000, null, now).status).toBe('ok');
    expect(remaining(kmDue(11_000), 10_000, null, now).status).toBe('soon');
    expect(remaining(kmDue(10_001), 10_000, null, now).status).toBe('soon');
    expect(remaining(kmDue(10_000), 10_000, null, now).status).toBe('overdue');
    expect(remaining(kmDue(9_000), 10_000, null, now).status).toBe('overdue');
    expect(remaining(kmDue(11_001), 10_000, null, now).kmLeft).toBe(1001);
  });

  it('date thresholds', () => {
    expect(remaining(dateDue('2027-01-08'), 0, null, now).status).toBe('ok'); // 31 days
    expect(remaining(dateDue('2027-01-07'), 0, null, now).status).toBe('soon'); // 30 days
    expect(remaining(dateDue('2026-12-08'), 0, null, now).status).toBe('soon'); // due today
    expect(remaining(dateDue('2026-12-07'), 0, null, now).status).toBe('overdue');
    expect(remaining(dateDue('2027-01-07'), 0, null, now).daysLeft).toBe(30);
  });

  it('the worse of km and date wins', () => {
    expect(remaining({ km: 50_000, date: '2026-12-01' }, 10_000, null, now).status).toBe('overdue');
    expect(remaining({ km: 10_500, date: '2028-01-01' }, 10_000, null, now).status).toBe('soon');
  });

  it('malformed date with no km gives no daysLeft and stays ok', () => {
    for (const date of ['2027-2-31x', 'nope']) {
      const r = remaining({ km: null, date }, 10_000, null, now);
      expect(r.daysLeft).toBeNull();
      expect(r.status).toBe('ok');
    }
  });

  it('malformed date with km: status comes from km only', () => {
    expect(remaining({ km: 9_000, date: 'nope' }, 10_000, null, now)).toMatchObject({ daysLeft: null, lead: 'km', status: 'overdue' });
    expect(remaining({ km: 10_500, date: 'nope' }, 10_000, null, now)).toMatchObject({ daysLeft: null, status: 'soon' });
    expect(remaining({ km: 20_000, date: '2027-2-31x' }, 10_000, 1000, now)).toMatchObject({ daysLeft: null, lead: 'km', status: 'ok' });
  });

  it('lead: km-only is km, date-only is date', () => {
    expect(remaining(kmDue(20_000), 10_000, 1000, now).lead).toBe('km');
    expect(remaining(dateDue('2027-06-01'), 10_000, 1000, now).lead).toBe('date');
  });

  it('lead: km without pace data falls back to km', () => {
    expect(remaining({ km: 20_000, date: '2027-06-01' }, 10_000, null, now).lead).toBe('km');
  });

  it('lead: whichever comes first at the average pace', () => {
    // 3000 km at 1000 km/month ≈ 91 days
    expect(remaining({ km: 13_000, date: '2027-06-01' }, 10_000, 1000, now).lead).toBe('km');
    expect(remaining({ km: 13_000, date: '2027-01-20' }, 10_000, 1000, now).lead).toBe('date');
  });
});

describe('buildCarView', () => {
  it('sorts overdue, soon, ok, then nearest first', () => {
    const view = buildCarView(
      car({
        items: [
          { id: 'ok-far', name: loc('ok far'), due: { km: null, date: '2028-01-01' } },
          { id: 'ok-near', name: loc('ok near'), due: { km: null, date: '2027-03-01' } },
          { id: 'soon', name: loc('soon'), due: { km: 10_500, date: null } },
          { id: 'over-less', name: loc('over less'), due: { km: 9_900, date: null } },
          { id: 'over-more', name: loc('over more'), due: { km: 5_000, date: null } },
        ],
      }),
      now,
    );
    expect(view.items.map((i) => i.id)).toEqual(['over-more', 'over-less', 'soon', 'ok-near', 'ok-far']);
    expect(view.items.map((i) => i.status)).toEqual(['overdue', 'overdue', 'soon', 'ok', 'ok']);
  });

  it('when descriptors', () => {
    const view = buildCarView(
      car({
        items: [
          { id: 'km-ahead', name: loc('a'), due: { km: 10_400, date: null } },
          { id: 'km-over', name: loc('b'), due: { km: 9_420, date: null } },
          { id: 'date-ahead', name: loc('c'), due: { km: null, date: '2027-03-20' } },
          { id: 'date-over', name: loc('d'), due: { km: null, date: '2026-12-01' } },
        ],
      }),
      now,
    );
    const when = Object.fromEntries(view.items.map((i) => [i.id, i.when]));
    expect(when).toEqual({
      'km-ahead': { kind: 'inKm', km: 400 },
      'km-over': { kind: 'overKm', km: 580 },
      'date-ahead': { kind: 'by', date: '2027-03-20' },
      'date-over': { kind: 'since', date: '2026-12-01' },
    });
  });

  it('sticker, worst and chart for a scheduled service', () => {
    const view = buildCarView(car({ nextService: { label: loc('Oil'), km: 12_000, date: null } }), now);
    expect(view.sticker).toEqual({ kind: 'scheduled', label: loc('Oil'), lead: 'km', kmLeft: 2000, dueDate: null, atKm: 12_000, status: 'ok' });
    expect(view.worst).toBe('ok');
    expect(view.chart).toEqual({ kind: 'data', bars: twoMonths, avgKm: 1000, forecast: { kind: 'inMonths', months: 2000 / (1000 / 30.44) / 30.44 } });
  });

  it('worst includes the next service', () => {
    const view = buildCarView(
      car({ nextService: { label: loc('Oil'), km: 9_000, date: null }, items: [{ id: 'a', name: loc('a'), due: { km: null, date: '2028-01-01' } }] }),
      now,
    );
    expect(view.worst).toBe('overdue');
  });

  it('forecast is overdue when the service is overdue by km', () => {
    const view = buildCarView(car({ nextService: { label: loc('Oil'), km: 9_000, date: null } }), now);
    expect(view.chart).toMatchObject({ kind: 'data', forecast: { kind: 'overdue' } });
  });

  it('forecast is overdue when the date has passed, even with km left (sticker and chart agree)', () => {
    const view = buildCarView(car({ nextService: { label: loc('Oil'), km: 12_000, date: '2026-11-20' } }), now);
    expect(view.sticker).toMatchObject({ status: 'overdue' });
    expect(view.chart).toMatchObject({ kind: 'data', forecast: { kind: 'overdue' } });
  });

  it('forecast uses the date when it comes before the km limit', () => {
    // 2000 km at 1000 km/month ≈ 2 months, but the date is 31 days away
    const view = buildCarView(car({ nextService: { label: loc('Oil'), km: 12_000, date: '2027-01-08' } }), now);
    if (view.chart.kind !== 'data' || view.chart.forecast.kind !== 'inMonths') throw new Error('expected a months forecast');
    expect(view.chart.forecast.months).toBeCloseTo(31 / 30.44, 5);
  });

  it('forecast works for a date-only service', () => {
    const view = buildCarView(car({ nextService: { label: loc('Oil'), km: null, date: '2027-02-06' } }), now);
    expect(view.chart).toMatchObject({ kind: 'data', forecast: { kind: 'inMonths' } });
  });

  it('forecast is none when the car has no service on record', () => {
    const view = buildCarView(car({}), now);
    expect(view.chart).toMatchObject({ kind: 'data', forecast: { kind: 'none' } });
  });

  it('chart is empty with fewer than 2 months', () => {
    const view = buildCarView(car({ monthlyKm: [{ month: '2026-11', km: 900 }] }), now);
    expect(view.chart).toEqual({ kind: 'empty' });
  });

  it('chart is empty when every month is 0 km', () => {
    const view = buildCarView(car({ monthlyKm: [{ month: '2026-10', km: 0 }, { month: '2026-11', km: 0 }] }), now);
    expect(view.chart).toEqual({ kind: 'empty' });
  });

  it('empty car has no sticker and no worst', () => {
    const view = buildCarView(car({}), now);
    expect(view.sticker).toEqual({ kind: 'empty' });
    expect(view.worst).toBeNull();
    expect(view.attention).toBeNull();
  });

  it('real data', () => {
    const byId = (id: string): Car => {
      const found = cars.find((c) => c.id === id);
      if (found === undefined) throw new Error(`missing car ${id}`);
      return found;
    };
    const octavia = buildCarView(byId('octavia'), now);
    expect(octavia.worst).toBe('soon');
    expect(octavia.attention?.name.en).toBe('Front brake pads');
    expect(octavia.attention?.status).toBe('soon');
    const yaris = buildCarView(byId('yaris'), now);
    expect(yaris.worst).toBe('overdue');
    expect(yaris.attention?.name.en).toBe('Annual service');
    expect(yaris.attention?.status).toBe('overdue');
    const os = octavia.sticker;
    if (os.kind !== 'scheduled' || os.lead !== 'km') throw new Error('octavia sticker should be scheduled/km');
    expect(os.kmLeft).toBe(2340);
    expect(os.dueDate).toBe('2027-02-14');
    const ys = yaris.sticker;
    if (ys.kind !== 'scheduled' || ys.lead !== 'date') throw new Error('yaris sticker should be scheduled/date');
    expect(ys.dueDate).toBe('2026-11-20');
    expect(ys.atKm).toBe(90000);
    // date passed with km still left: the chart must not promise a future service
    expect(yaris.chart).toMatchObject({ kind: 'data', forecast: { kind: 'overdue' } });
    const fabia = buildCarView(byId('fabia'), now);
    expect(fabia.sticker.kind).toBe('empty');
    expect(fabia.worst).toBeNull();
    expect(fabia.chart.kind).toBe('empty');
    expect(fabia.attention).toBeNull();
  });
});
