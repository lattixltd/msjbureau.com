/**
 * Interface text (buttons, headings, labels) for each language.
 * English in src/content/translations/en.json is the source; wo.json and mnk.json
 * hold translations and may be partial — any missing key falls back to English.
 */
import en from '@/content/translations/en.json';
import wo from '@/content/translations/wo.json';
import mnk from '@/content/translations/mnk.json';
import { LANGUAGES, type Locale } from './config';
import { fill } from './fill';
import type { HoursLabels } from '@/lib/hours';

export type TKey = keyof typeof en;
type Vars = Record<string, string | number>;

const dict: Record<Locale, Partial<Record<TKey, string>>> = { en, wo, mnk };

export function getT(lang: Locale) {
  return (key: TKey, vars?: Vars) => fill(dict[lang][key]?.trim() || en[key], vars);
}

/** Keys still showing English for this language. */
export const missingKeys = (lang: Locale) => (Object.keys(en) as TKey[]).filter((k) => !dict[lang][k]?.trim());

/** True when every interface string has a translation. */
export const isFullyTranslated = (lang: Locale) => lang === 'en' || missingKeys(lang).length === 0;

export const languageName = (lang: Locale) => LANGUAGES[lang].name;

/** A subset of strings to hand to a React island, which can't import the dictionary per language. */
export function pickT<K extends TKey>(lang: Locale, keys: readonly K[]): Record<K, string> {
  const t = getT(lang);
  return Object.fromEntries(keys.map((k) => [k, t(k)])) as Record<K, string>;
}

/** Opening-hours words for openStatus/summariseHours in this language. */
export function hoursLabels(lang: Locale): HoursLabels {
  const t = getT(lang);
  return {
    days: { mon: t('hours.mon'), tue: t('hours.tue'), wed: t('hours.wed'), thu: t('hours.thu'), fri: t('hours.fri'), sat: t('hours.sat'), sun: t('hours.sun') },
    openUntil: t('hours.openUntil'),
    closedOpens: t('hours.closedOpens'),
    closedOpensDay: t('hours.closedOpensDay'),
    tomorrow: t('hours.tomorrow'),
    closed: t('common.closed'),
    closedLower: t('hours.closedLower'),
  };
}
