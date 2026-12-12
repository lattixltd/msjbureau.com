/** Opening-hours helpers shared by Astro pages and React islands. Gambia time is GMT all year. */

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type WeekHours = Record<DayKey, string | null>;

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
export const DAY_LABEL: Record<DayKey, string> = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
const JS_DAY: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

/** Current day and minute in The Gambia (UTC+0, no daylight saving). */
export function gambiaNow(now = new Date()) {
  return { day: JS_DAY[now.getUTCDay()], minutes: now.getUTCHours() * 60 + now.getUTCMinutes() };
}

export function openStatus(hours: WeekHours, now = new Date()): { open: boolean; label: string } {
  const { day, minutes } = gambiaNow(now);
  const today = hours[day];
  if (today) {
    const [o, c] = today.split('-');
    if (minutes >= toMinutes(o) && minutes < toMinutes(c)) return { open: true, label: `Open · until ${c}` };
    if (minutes < toMinutes(o)) return { open: false, label: `Closed · opens ${o}` };
  }
  // Find the next opening day.
  const idx = DAY_ORDER.indexOf(day);
  for (let i = 1; i <= 7; i++) {
    const d = DAY_ORDER[(idx + i) % 7];
    const h = hours[d];
    if (h) return { open: false, label: `Closed · opens ${i === 1 ? 'tomorrow' : DAY_LABEL[d]} ${h.split('-')[0]}` };
  }
  return { open: false, label: 'Closed' };
}

export const opensSunday = (h: WeekHours) => Boolean(h.sun);
export const opensLate = (h: WeekHours) => DAY_ORDER.some((d) => h[d] && toMinutes(h[d]!.split('-')[1]) >= 20 * 60);

/** Groups consecutive days with equal hours: "Mon–Sat 08:00–18:00 · Sun closed". */
export function summariseHours(h: WeekHours): string[] {
  const out: string[] = [];
  let start = 0;
  for (let i = 1; i <= DAY_ORDER.length; i++) {
    if (i === DAY_ORDER.length || h[DAY_ORDER[i]] !== h[DAY_ORDER[start]]) {
      const a = DAY_LABEL[DAY_ORDER[start]];
      const b = DAY_LABEL[DAY_ORDER[i - 1]];
      const days = start === i - 1 ? a : `${a}–${b}`;
      const v = h[DAY_ORDER[start]];
      out.push(`${days} ${v ? v.replace('-', '–') : 'closed'}`);
      start = i;
    }
  }
  return out;
}
