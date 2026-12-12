/** Opening-hours helpers shared by Astro pages and React islands. Gambia time is GMT all year. */

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type WeekHours = Record<DayKey, string | null>;

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const DAY_LABEL: Record<DayKey, string> = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
const JS_DAY: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

/** Words used in status and summaries; pass translated ones from the page. */
export type HoursLabels = {
  days: Record<DayKey, string>;
  openUntil: string; // "Open · until {time}"
  closedOpens: string; // "Closed · opens {time}"
  closedOpensDay: string; // "Closed · opens {day} {time}"
  tomorrow: string;
  closed: string;
  closedLower: string;
};
export const EN_HOURS: HoursLabels = {
  days: DAY_LABEL,
  openUntil: 'Open · until {time}',
  closedOpens: 'Closed · opens {time}',
  closedOpensDay: 'Closed · opens {day} {time}',
  tomorrow: 'tomorrow',
  closed: 'Closed',
  closedLower: 'closed',
};
const sub = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m);

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/** Current day and minute in The Gambia (UTC+0, no daylight saving). */
export function gambiaNow(now = new Date()) {
  return { day: JS_DAY[now.getUTCDay()], minutes: now.getUTCHours() * 60 + now.getUTCMinutes() };
}

export function openStatus(hours: WeekHours, now = new Date(), L: HoursLabels = EN_HOURS): { open: boolean; label: string } {
  const { day, minutes } = gambiaNow(now);
  const today = hours[day];
  if (today) {
    const [o, c] = today.split('-');
    if (minutes >= toMinutes(o) && minutes < toMinutes(c)) return { open: true, label: sub(L.openUntil, { time: c }) };
    if (minutes < toMinutes(o)) return { open: false, label: sub(L.closedOpens, { time: o }) };
  }
  // Find the next opening day.
  const idx = DAY_ORDER.indexOf(day);
  for (let i = 1; i <= 7; i++) {
    const d = DAY_ORDER[(idx + i) % 7];
    const h = hours[d];
    if (h) return { open: false, label: sub(L.closedOpensDay, { day: i === 1 ? L.tomorrow : L.days[d], time: h.split('-')[0] }) };
  }
  return { open: false, label: L.closed };
}

export const opensSunday = (h: WeekHours) => Boolean(h.sun);
export const opensLate = (h: WeekHours) => DAY_ORDER.some((d) => h[d] && toMinutes(h[d]!.split('-')[1]) >= 20 * 60);

/** Groups consecutive days with equal hours: "Mon–Sat 08:00–18:00 · Sun closed". */
export function summariseHours(h: WeekHours, L: HoursLabels = EN_HOURS): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 1; i <= DAY_ORDER.length; i++) {
    if (i === DAY_ORDER.length || h[DAY_ORDER[i]] !== h[DAY_ORDER[start]]) {
      const a = L.days[DAY_ORDER[start]];
      const b = L.days[DAY_ORDER[i - 1]];
      const days = start === i - 1 ? a : `${a}–${b}`;
      const v = h[DAY_ORDER[start]];
      out.push(`${days} ${v ? v.replace('-', '–') : L.closedLower}`);
      start = i;
    }
  }
  return out;
}
