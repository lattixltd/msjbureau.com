/**
 * Site languages. English is the default and has no URL prefix (/branches/);
 * the others live under their code (/wo/branches/, /mnk/branches/).
 * To hide a language until it is translated, set `listed: false`; its pages are still built.
 */
export const LOCALES = ['en', 'wo', 'mnk'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const LANGUAGES: Record<Locale, { name: string; short: string; htmlLang: string; listed: boolean }> = {
  en: { name: 'English', short: 'EN', htmlLang: 'en', listed: true },
  wo: { name: 'Wolof', short: 'Wolof', htmlLang: 'wo', listed: true },
  mnk: { name: 'Mandinka', short: 'Mandinka', htmlLang: 'mnk', listed: true },
};

export const isLocale = (v: unknown): v is Locale => typeof v === 'string' && (LOCALES as readonly string[]).includes(v);

/** The page's language from the [...lang] route param (undefined = English). */
export const toLocale = (param?: string): Locale => (isLocale(param) ? param : DEFAULT_LOCALE);

/** Route param for a language: undefined for English so its URLs have no prefix. */
export const langParam = (l: Locale) => (l === DEFAULT_LOCALE ? undefined : l);

/** getStaticPaths helper: one path per language, optionally crossed with extra params/props. */
export function localePaths(): { params: { lang: string | undefined } }[];
export function localePaths<P extends Record<string, string>, Props>(items: { params: P; props?: Props }[]): { params: P & { lang: string | undefined }; props?: Props }[];
export function localePaths(items?: { params: Record<string, string>; props?: unknown }[]) {
  if (!items) return LOCALES.map((l) => ({ params: { lang: langParam(l) } }));
  return LOCALES.flatMap((l) => items.map((i) => ({ params: { ...i.params, lang: langParam(l) }, props: i.props })));
}

/** Prefix an internal path with the language: localize('wo', '/rates/') → '/wo/rates/'. */
export const localize = (lang: Locale, path: string) => {
  if (lang === DEFAULT_LOCALE || !path.startsWith('/') || path.startsWith('//')) return path;
  return `/${lang}${path}`;
};

/** Remove a language prefix: '/wo/rates/' → '/rates/'. */
export const stripLocale = (path: string) => {
  const m = path.match(/^\/([a-z]{2,3})(\/.*|$)/);
  return m && isLocale(m[1]) ? m[2] || '/' : path;
};
