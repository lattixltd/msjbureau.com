/** Replace {placeholders}: fill('Call {phone}', { phone: '439 6666' }). Safe to use in React islands. */
export const fill = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
