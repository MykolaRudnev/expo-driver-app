import { strings } from './strings';

const KM = (n: string): string => n.replace(' ', ' ');

describe('strings', () => {
  it('pl and en have the same keys', () => {
    expect(Object.keys(strings.pl).sort()).toEqual(Object.keys(strings.en).sort());
    expect(Object.keys(strings.pl.statusWord).sort()).toEqual(Object.keys(strings.en.statusWord).sort());
  });

  it('date', () => {
    expect(strings.pl.date('2027-02-14')).toBe('14 lut 2027');
    expect(strings.en.date('2027-02-14')).toBe('14 Feb 2027');
  });

  it('date returns malformed input unchanged', () => {
    expect(strings.pl.date('nope')).toBe('nope');
    expect(strings.en.date('2027-13-01')).toBe('2027-13-01');
  });

  it('serviceIn', () => {
    expect(strings.pl.serviceIn({ kind: 'overdue' })).toBe('Serwis jest już po terminie');
    expect(strings.en.serviceIn({ kind: 'overdue' })).toBe('Service is already overdue');
    expect(strings.pl.serviceIn({ kind: 'inMonths', months: 2.4 })).toBe('→ serwis za ~2 mies.');
    expect(strings.en.serviceIn({ kind: 'inMonths', months: 2.4 })).toBe('→ next service in ~2 mo.');
    expect(strings.pl.serviceIn({ kind: 'inMonths', months: 0.3 })).toBe('→ serwis za ~1 mies.');
    expect(strings.en.serviceIn({ kind: 'inMonths', months: 0.3 })).toBe('→ next service in ~1 mo.');
    expect(strings.en.serviceIn({ kind: 'none' })).toBe('');
  });

  it('chartSummary lists every month and the average', () => {
    const bars = [{ month: '2026-10', km: 1000 }, { month: '2026-11', km: 1400 }, { month: '2026-12', km: 1600 }];
    const pl = strings.pl.chartSummary(1333, bars);
    const en = strings.en.chartSummary(1333, bars);
    expect(pl).toContain(KM('1 333'));
    expect(en).toContain(KM('1 333'));
    for (const b of bars) {
      expect(pl).toContain(`${strings.pl.month(b.month)} ${KM(b.km === 1000 ? '1 000' : b.km === 1400 ? '1 400' : '1 600')} km`);
      expect(en).toContain(`${strings.en.month(b.month)} `);
    }
  });

  it('month', () => {
    expect(strings.pl.month('2026-11')).toBe('lis');
    expect(strings.en.month('2026-11')).toBe('Nov');
    expect(strings.pl.month('2026-10')).toBe('paź');
  });

  it('when for each kind', () => {
    const cases = [
      [{ kind: 'inKm', km: 1400 }, `za ${KM('1 400')} km`, `in ${KM('1 400')} km`],
      [{ kind: 'overKm', km: 580 }, '580 km po terminie', '580 km over'],
      [{ kind: 'by', date: '2027-03-20' }, 'do 20 mar 2027', 'by 20 Mar 2027'],
      [{ kind: 'since', date: '2026-12-01' }, 'od 1 gru 2026', 'since 1 Dec 2026'],
      [{ kind: 'none' }, '', ''],
    ] as const;
    for (const [w, pl, en] of cases) {
      expect(strings.pl.when(w)).toBe(pl);
      expect(strings.en.when(w)).toBe(en);
    }
  });

  it('orBy / orAt', () => {
    expect(strings.pl.orBy('2027-02-14')).toBe('lub do 14 lut 2027');
    expect(strings.en.orAt(125660)).toBe(`or at ${KM('125 660')} km`);
  });

  it('headline', () => {
    expect(strings.pl.headline(null, null)).toBe('Brak historii serwisowej');
    expect(strings.en.headline(null, null)).toBe('No service history yet');
    expect(strings.pl.headline('Olej', 'ok')).toBe('Wszystko w porządku');
    expect(strings.en.headline('Oil', 'ok')).toBe('All good for now');
    expect(strings.pl.headline('Olej', 'soon')).toBe('Olej — wkrótce');
    expect(strings.en.headline('Oil', 'soon')).toBe('Oil due soon');
    expect(strings.pl.headline('Olej', 'overdue')).toBe('Olej — po terminie');
    expect(strings.en.headline('Oil', 'overdue')).toBe('Oil is overdue');
  });
});
