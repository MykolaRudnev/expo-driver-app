import { formatKm } from '../logic/service';
import type { Lang, ServiceForecast, ServiceStatus, When } from '../types/garage';

export interface Strings {
  headline: (name: string | null, status: ServiceStatus | null) => string;
  statusWord: Record<ServiceStatus, string>;
  nextService: string;
  serviceOverdue: string;
  orBy: (date: string) => string;
  orAt: (km: number) => string;
  emptySticker: string;
  comingUp: string;
  when: (w: When) => string;
  odometer: (km: number) => string;
  noteButton: string;
  noteTitle: string;
  avgPerMonth: (km: number) => string;
  notEnoughData: string;
  chartLabel: string;
  /** conclusion under the chart; '' when there is no service to forecast */
  serviceIn: (f: ServiceForecast) => string;
  average: string;
  /** screen-reader summary of the bars */
  chartSummary: (avg: number, bars: readonly { month: string; km: number }[]) => string;
  settings: string;
  language: string;
  close: string;
  date: (iso: string) => string;
  month: (yyyyMm: string) => string;
}

const MONTHS: Record<Lang, readonly string[]> = {
  pl: ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** "2027-02-14" → "14 lut 2027" / "14 Feb 2027" (manual, so it doesn't depend on Intl support). */
function formatDate(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split('-').map(Number);
  const month = m === undefined ? undefined : MONTHS[lang][m - 1];
  // never render "undefined NaN": show the raw value if the date is malformed
  if (y === undefined || d === undefined || Number.isNaN(y) || Number.isNaN(d) || month === undefined) return iso;
  return `${d} ${month} ${y}`;
}

function formatMonth(yyyyMm: string, lang: Lang): string {
  return MONTHS[lang][Number(yyyyMm.slice(5, 7)) - 1] ?? yyyyMm;
}

const pl: Strings = {
  headline: (name, status) => {
    if (name === null || status === null) return 'Brak historii serwisowej';
    if (status === 'overdue') return `${name} — po terminie`;
    if (status === 'soon') return `${name} — wkrótce`;
    return 'Wszystko w porządku';
  },
  statusWord: { ok: 'OK', soon: 'Wkrótce', overdue: 'Po terminie' },
  nextService: 'NASTĘPNY SERWIS',
  serviceOverdue: 'SERWIS PO TERMINIE',
  orBy: (date) => `lub do ${formatDate(date, 'pl')}`,
  orAt: (km) => `lub przy ${formatKm(km)} km`,
  emptySticker: 'Brak serwisu w historii. Pierwsza wizyta ustawi przypomnienie.',
  comingUp: 'NADCHODZĄCE',
  when: (w) => {
    switch (w.kind) {
      case 'inKm':
        return `za ${formatKm(w.km)} km`;
      case 'overKm':
        return `${formatKm(w.km)} km po terminie`;
      case 'by':
        return `do ${formatDate(w.date, 'pl')}`;
      case 'since':
        return `od ${formatDate(w.date, 'pl')}`;
      case 'none':
        return '';
    }
  },
  odometer: (km) => `Przebieg ${formatKm(km)} km`,
  noteButton: 'Notatka mechanika',
  noteTitle: 'NOTATKA MECHANIKA',
  avgPerMonth: (km) => `Jeździsz ~${formatKm(km)} km / mies.`,
  notEnoughData: 'Za mało danych o jeździe.',
  chartLabel: 'Kilometry przejechane w kolejnych miesiącach',
  serviceIn: (f) => {
    if (f.kind === 'none') return '';
    if (f.kind === 'overdue') return 'Serwis jest już po terminie';
    return `→ serwis za ~${Math.max(1, Math.round(f.months))} mies.`;
  },
  average: 'średnio',
  chartSummary: (avg, bars) =>
    `Średnio ${formatKm(avg)} km miesięcznie. ` + bars.map((b) => `${formatMonth(b.month, 'pl')} ${formatKm(b.km)} km`).join(', '),
  settings: 'Ustawienia',
  language: 'JĘZYK',
  close: 'Zamknij',
  date: (iso) => formatDate(iso, 'pl'),
  month: (m) => formatMonth(m, 'pl'),
};

const en: Strings = {
  headline: (name, status) => {
    if (name === null || status === null) return 'No service history yet';
    if (status === 'overdue') return `${name} is overdue`;
    if (status === 'soon') return `${name} due soon`;
    return 'All good for now';
  },
  statusWord: { ok: 'OK', soon: 'Soon', overdue: 'Overdue' },
  nextService: 'NEXT SERVICE',
  serviceOverdue: 'SERVICE OVERDUE',
  orBy: (date) => `or by ${formatDate(date, 'en')}`,
  orAt: (km) => `or at ${formatKm(km)} km`,
  emptySticker: 'No service on record yet. Your first visit sets the reminder.',
  comingUp: 'COMING UP',
  when: (w) => {
    switch (w.kind) {
      case 'inKm':
        return `in ${formatKm(w.km)} km`;
      case 'overKm':
        return `${formatKm(w.km)} km over`;
      case 'by':
        return `by ${formatDate(w.date, 'en')}`;
      case 'since':
        return `since ${formatDate(w.date, 'en')}`;
      case 'none':
        return '';
    }
  },
  odometer: (km) => `Odometer ${formatKm(km)} km`,
  noteButton: "Mechanic's note",
  noteTitle: "MECHANIC'S NOTE",
  avgPerMonth: (km) => `You drive ~${formatKm(km)} km / month`,
  notEnoughData: 'Not enough driving data yet.',
  chartLabel: 'Kilometres driven per month',
  serviceIn: (f) => {
    if (f.kind === 'none') return '';
    if (f.kind === 'overdue') return 'Service is already overdue';
    return `→ next service in ~${Math.max(1, Math.round(f.months))} mo.`;
  },
  average: 'average',
  chartSummary: (avg, bars) =>
    `Average ${formatKm(avg)} km a month. ` + bars.map((b) => `${formatMonth(b.month, 'en')} ${formatKm(b.km)} km`).join(', '),
  settings: 'Settings',
  language: 'LANGUAGE',
  close: 'Close',
  date: (iso) => formatDate(iso, 'en'),
  month: (m) => formatMonth(m, 'en'),
};

export const strings: Record<Lang, Strings> = { pl, en };

/** Shown in the language picker in its own language. */
export const languageNames: Record<Lang, string> = { pl: 'Polski', en: 'English' };
