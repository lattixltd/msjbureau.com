/** Everything a page or component needs for its language: `const { lang, t, L } = useLang(Astro.params.lang);` */
import { localize, toLocale } from './config';
import { getT } from './t';

export function useLang(param?: string) {
  const lang = toLocale(param);
  return { lang, t: getT(lang), L: (path: string) => localize(lang, path) };
}
