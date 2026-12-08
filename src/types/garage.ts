/** Raw data as stored in src/data/*.json. Status is never stored — see logic/service.ts. */

export type Lang = 'pl' | 'en';

/** User-facing text from data, in every supported language. */
export type Localized = Record<Lang, string>;

export interface Due {
  km: number | null;
  /** ISO date, e.g. "2027-02-14" */
  date: string | null;
}

export interface ServiceItem {
  id: string;
  name: Localized;
  due: Due;
}

export interface NextService extends Due {
  label: Localized;
}

export interface MonthlyKm {
  /** "2026-07" */
  month: string;
  km: number;
}

export interface Car {
  id: string;
  name: string;
  model: string;
  /** body style for the illustration, e.g. "estate"; unknown shapes fall back to a generic car */
  shape: string;
  odometerKm: number;
  /** null = no service on record (empty state) */
  nextService: NextService | null;
  items: ServiceItem[];
  /** oldest → newest */
  monthlyKm: MonthlyKm[];
}

export interface Tip {
  id: string;
  text: Localized;
}

// ---- Derived view models (built by logic/service.ts) ----

export type ServiceStatus = 'ok' | 'soon' | 'overdue';

interface ScheduledBase {
  kind: 'scheduled';
  label: Localized;
  status: ServiceStatus;
  /** the absolute odometer target, if the service has one */
  atKm: number | null;
}

/** Big number = whichever limit comes first; the other one (if any) is the secondary line. */
export type StickerView =
  | (ScheduledBase & { lead: 'km'; kmLeft: number; dueDate: string | null })
  | (ScheduledBase & { lead: 'date'; dueDate: string })
  | { kind: 'empty' };

/** Language-agnostic description of a deadline; views turn it into text. */
export type When =
  | { kind: 'inKm'; km: number }
  | { kind: 'overKm'; km: number }
  | { kind: 'by'; date: string }
  | { kind: 'since'; date: string }
  | { kind: 'none' };

export interface ItemView {
  id: string;
  name: Localized;
  status: ServiceStatus;
  when: When;
}

/** Chart conclusion: when the next service falls, by whichever limit (km at this pace, or date) comes first. */
export type ServiceForecast = { kind: 'none' } | { kind: 'overdue' } | { kind: 'inMonths'; months: number };

export type ChartView =
  | {
      kind: 'data';
      bars: MonthlyKm[];
      avgKm: number;
      forecast: ServiceForecast;
    }
  | { kind: 'empty' };

export interface CarView {
  sticker: StickerView;
  items: ItemView[];
  worst: ServiceStatus | null;
  /** the single most urgent thing (service or item) — drives the status line */
  attention: { name: Localized; status: ServiceStatus } | null;
  chart: ChartView;
}
