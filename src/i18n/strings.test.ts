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
