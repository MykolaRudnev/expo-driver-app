import type {
  Car,
  CarView,
  ChartView,
  Due,
  ItemView,
  Localized,
  ServiceForecast,
  ServiceStatus,
  StickerView,
  When,
} from '../types/garage';

const DAY_MS = 86_400_000;
const DAYS_PER_MONTH = 30.44;
const SOON_KM = 1000;
const SOON_DAYS = 30;
const STATUS_RANK: Record<ServiceStatus, number> = { overdue: 0, soon: 1, ok: 2 };

/** "125660" → "125 660" (narrow no-break space keeps the number on one line). */
export function formatKm(km: number): string {
  return Math.round(km).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function averageKmPerMonth(car: Car): number | null {
  if (car.monthlyKm.length < 2) return null;
  return car.monthlyKm.reduce((sum, m) => sum + m.km, 0) / car.monthlyKm.length;
}

interface Remaining {
  kmLeft: number | null;
  daysLeft: number | null;
  lead: 'km' | 'date';
  /** days until due, using whichever limit comes first — for sorting */
  effectiveDays: number;
  status: ServiceStatus;
}

export function remaining(due: Due, odometerKm: number, avgKmPerMonth: number | null, now: Date): Remaining {
  const kmLeft = due.km === null ? null : due.km - odometerKm;
  const parsed = due.date === null ? NaN : Date.parse(due.date);
  // a malformed date must not turn into NaN, which every comparison treats as "ok"
  const daysLeft = Number.isNaN(parsed) ? null : Math.ceil((parsed - now.getTime()) / DAY_MS);

  const kmPerDay = avgKmPerMonth === null ? null : avgKmPerMonth / DAYS_PER_MONTH;
  const daysByKm = kmLeft === null || kmPerDay === null || kmPerDay === 0 ? null : kmLeft / kmPerDay;

  let lead: 'km' | 'date';
  if (kmLeft === null) lead = 'date';
  else if (daysLeft === null || daysByKm === null) lead = 'km';
  else lead = daysByKm < daysLeft ? 'km' : 'date';

  const candidates = [daysLeft, daysByKm].filter((d): d is number => d !== null);
  const effectiveDays = candidates.length > 0 ? Math.min(...candidates) : Number.POSITIVE_INFINITY;

  let status: ServiceStatus = 'ok';
  if ((kmLeft !== null && kmLeft <= 0) || (daysLeft !== null && daysLeft < 0)) status = 'overdue';
  else if ((kmLeft !== null && kmLeft <= SOON_KM) || (daysLeft !== null && daysLeft <= SOON_DAYS)) status = 'soon';

  return { kmLeft, daysLeft, lead, effectiveDays, status };
}

function describeWhen(due: Due, r: Remaining): When {
  if (r.lead === 'km' && r.kmLeft !== null) {
    return r.kmLeft > 0 ? { kind: 'inKm', km: r.kmLeft } : { kind: 'overKm', km: -r.kmLeft };
  }
  if (due.date !== null) {
    return r.status === 'overdue' ? { kind: 'since', date: due.date } : { kind: 'by', date: due.date };
  }
  return { kind: 'none' };
}

export function buildCarView(car: Car, now: Date): CarView {
  const avg = averageKmPerMonth(car);

  const byUrgency = (a: Remaining, b: Remaining): number =>
    STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.effectiveDays - b.effectiveDays;

  const ranked = car.items
    .map((item) => ({ item, r: remaining(item.due, car.odometerKm, avg, now) }))
    .sort((a, b) => byUrgency(a.r, b.r));
  const items = ranked.map(
    ({ item, r }): ItemView => ({ id: item.id, name: item.name, status: r.status, when: describeWhen(item.due, r) }),
  );

  let sticker: StickerView = { kind: 'empty' };
  let forecast: ServiceForecast = { kind: 'none' };
  let serviceStatus: ServiceStatus | null = null;
  const contenders: { name: Localized; r: Remaining }[] = ranked.map(({ item, r }) => ({ name: item.name, r }));
  if (car.nextService !== null) {
    const r = remaining(car.nextService, car.odometerKm, avg, now);
    serviceStatus = r.status;
    if (r.status === 'overdue') forecast = { kind: 'overdue' };
    else if (Number.isFinite(r.effectiveDays)) forecast = { kind: 'inMonths', months: r.effectiveDays / DAYS_PER_MONTH };
    contenders.push({ name: car.nextService.label, r });
    const base = { kind: 'scheduled', label: car.nextService.label, status: r.status, atKm: car.nextService.km } as const;
    if (r.lead === 'km' && r.kmLeft !== null) {
      sticker = { ...base, lead: 'km', kmLeft: r.kmLeft, dueDate: car.nextService.date };
    } else if (car.nextService.date !== null) {
      sticker = { ...base, lead: 'date', dueDate: car.nextService.date };
    }
  }

  const statuses = [...items.map((i) => i.status), ...(serviceStatus === null ? [] : [serviceStatus])];
  const worst = statuses.length === 0 ? null : statuses.reduce((a, b) => (STATUS_RANK[b] < STATUS_RANK[a] ? b : a));

  const chart: ChartView =
    avg === null || avg === 0
      ? { kind: 'empty' }
      : {
          kind: 'data',
          bars: car.monthlyKm,
          avgKm: avg,
          forecast,
        };

  const [top] = contenders.sort((a, b) => byUrgency(a.r, b.r));
  const attention = top === undefined ? null : { name: top.name, status: top.r.status };

  return { sticker, items, worst, attention, chart };
}
