/** Language-aware access to content collections. English is always the fallback. */
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { DEFAULT_LOCALE, type Locale } from './config';

/** Markdown collections that can have translations in src/content/translations/<lang>/<collection>/. */
export type MdCollection = 'services' | 'pages' | 'news' | 'products' | 'jobs';

type Extra = {
  /** False when this language has no translation for the entry (English is shown). */
  translated: boolean;
  /** Pass to render(): the translated body when there is one, otherwise the English entry. */
  bodyEntry: CollectionEntry<MdCollection> | CollectionEntry<'translations'>;
};
export type Localized<C extends MdCollection> = CollectionEntry<C> & Extra;

export async function localizeEntry<E extends CollectionEntry<MdCollection>>(entry: E, lang: Locale): Promise<E & Extra> {
  if (lang === DEFAULT_LOCALE) return { ...entry, translated: true, bodyEntry: entry };
  const tr = await getEntry('translations', `${lang}/${entry.collection}/${entry.id}`);
  if (!tr) return { ...entry, translated: false, bodyEntry: entry };
  const trBody = Boolean(tr.body?.trim());
  // Translations only carry text fields, so the merged data keeps the English entry's shape.
  return {
    ...entry,
    data: { ...entry.data, ...tr.data },
    translated: trBody || !entry.body?.trim(),
    bodyEntry: trBody ? tr : entry,
  } as unknown as E & Extra;
}

export async function getLocalizedCollection<C extends MdCollection>(
  collection: C,
  lang: Locale,
  filter?: (entry: CollectionEntry<C>) => boolean,
): Promise<Localized<C>[]> {
  const entries = (await getCollection(collection)) as CollectionEntry<C>[];
  return Promise.all(entries.filter((e) => (filter ? filter(e) : true)).map((e) => localizeEntry(e, lang)));
}

type WithI18n = { i18n?: Record<string, Record<string, string>> };

/** JSON entries: overlay `i18n.<lang>` text fields on the English data. */
export function loc<T extends WithI18n>(data: T, lang: Locale): T {
  const tr = lang === DEFAULT_LOCALE ? undefined : data.i18n?.[lang];
  return tr ? { ...data, ...tr } : data;
}

/** Whether a JSON entry has a translation for this language. */
export const hasLoc = (data: WithI18n, lang: Locale) => lang === DEFAULT_LOCALE || Boolean(data.i18n?.[lang]);
