import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { WeekHours } from './hours';
import { DEFAULT_LOCALE, localize, type Locale } from '@/i18n/config';
import { getLocalizedCollection, loc } from '@/i18n/content';
import { getT } from '@/i18n/t';

export async function getSettings(lang: Locale = DEFAULT_LOCALE) {
  const entry = await getEntry('settings', 'site');
  if (!entry) throw new Error('src/content/settings.json must contain an entry with id "site"');
  return loc(entry.data, lang);
}

export const telHref = (phone: string) => `tel:${phone.startsWith('+') ? phone : `+220${phone.replace(/\D/g, '')}`}`;
export const waHref = (number: string, text?: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const formatPhone = (p: string) => {
  const d = p.replace(/\D/g, '');
  return d.length === 7 ? `${d.slice(0, 3)} ${d.slice(3)}` : p;
};

export const byOrder = <T extends { data: { order?: number } }>(a: T, b: T) => (a.data.order ?? 100) - (b.data.order ?? 100);

/** Plain branch objects for React islands (no Astro-only types). */
export type BranchView = {
  id: string;
  name: string;
  regionId: string;
  regionName: string;
  town: string;
  landmark: string;
  phones: string[];
  whatsapp?: string;
  hours: WeekHours;
  services: string[];
  headOffice: boolean;
  directions: string;
  url: string;
};

export const directionsHref = (b: CollectionEntry<'branches'>['data']) =>
  b.location
    ? `https://www.google.com/maps/dir/?api=1&destination=${b.location.lat},${b.location.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`MSJ Bureau De Change ${b.name} ${b.landmark} ${b.town} The Gambia`)}`;

export async function getBranchViews(lang: Locale = DEFAULT_LOCALE): Promise<{ branches: BranchView[]; regions: { id: string; name: string; x: number; y: number; count: number }[] }> {
  const [branches, regions, services] = await Promise.all([getCollection('branches'), getCollection('regions'), getLocalizedCollection('services', lang)]);
  const serviceName = new Map(services.map((s) => [s.id, s.data.short]));
  const regionName = new Map(regions.map((r) => [r.id, loc(r.data, lang).name]));
  const views = branches.map<BranchView>((b) => ({
    id: b.id,
    name: b.data.name,
    regionId: b.data.region.id,
    regionName: regionName.get(b.data.region.id) ?? b.data.region.id,
    town: b.data.town,
    landmark: b.data.landmark,
    phones: b.data.phones,
    whatsapp: b.data.whatsapp,
    hours: b.data.hours,
    services: b.data.services.map((s) => serviceName.get(s.id) ?? s.id),
    headOffice: b.data.headOffice,
    directions: directionsHref(b.data),
    url: localize(lang, `/branches/${b.id}/`),
  }));
  views.sort((a, b) => Number(b.headOffice) - Number(a.headOffice) || a.name.localeCompare(b.name));
  return {
    branches: views,
    regions: regions
      .sort(byOrder)
      .map((r) => ({ id: r.id, name: loc(r.data, lang).name, x: r.data.map.x, y: r.data.map.y, count: views.filter((v) => v.regionId === r.id).length })),
  };
}

/** Props for the RatesCard island. Rates count as published once every rate is above zero and none is marked sample. */
export async function getRatesProps(lang: Locale = DEFAULT_LOCALE) {
  const t = getT(lang);
  const rates = (await getCollection('rates')).sort(byOrder);
  const published = rates.length > 0 && rates.every((r) => r.data.buy > 0 && r.data.sell > 0 && !r.data.sample);
  const latest = new Date(Math.max(...rates.map((r) => r.data.updated.getTime())));
  const updatedLabel = t('rates.updated', {
    date: latest.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
    time: latest.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
  });
  return {
    rates: rates.map((r) => ({ code: r.id, name: loc(r.data, lang).name, buy: r.data.buy, sell: r.data.sell, per: r.data.per })),
    published,
    updatedLabel,
  };
}

export const formatDalasi = (n?: number, lang: Locale = DEFAULT_LOCALE) => (n === undefined ? getT(lang)('common.askAtBranch') : `D ${n.toLocaleString('en-GB')}`);
