import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** "08:00-18:00", or null when closed that day. Times are Gambia time (GMT). */
const hours = z
  .string()
  .regex(/^\d{2}:\d{2}-\d{2}:\d{2}$/, 'Use the form 08:00-18:00')
  .nullable();

/**
 * Optional translations for the text fields of a JSON entry, by language code, e.g.
 * "i18n": { "wo": { "question": "…", "answer": "…" } }. Missing fields fall back to English.
 */
const i18n = z.record(z.string(), z.record(z.string(), z.string())).optional();

const settings = defineCollection({
  loader: file('src/content/settings.json'),
  schema: z.object({
    name: z.string(),
    tagline: z.string(),
    description: z.string(),
    phone: z.string(),
    phoneDisplay: z.string(),
    mobileDisplay: z.string(),
    whatsapp: z.string().describe('International format, digits only, e.g. 2207885046'),
    email: z.string(),
    address: z.string(),
    since: z.number(),
    regulator: z.string(),
    social: z.object({ facebook: z.string().optional(), instagram: z.string().optional(), linkedin: z.string().optional() }),
    i18n,
  }),
});

const regions = defineCollection({
  loader: file('src/content/regions.json'),
  schema: z.object({
    name: z.string(),
    order: z.number(),
    /** Position of the region's dot on the schematic map (viewBox 1180x200). */
    map: z.object({ x: z.number(), y: z.number() }),
    i18n,
  }),
});

const branches = defineCollection({
  loader: file('src/content/branches.json'),
  schema: z.object({
    name: z.string(),
    region: reference('regions'),
    town: z.string(),
    landmark: z.string(),
    phones: z.array(z.string()).min(1),
    whatsapp: z.string().optional(),
    hours: z.object({ mon: hours, tue: hours, wed: hours, thu: hours, fri: hours, sat: hours, sun: hours }),
    services: z.array(reference('services')).default([]),
    headOffice: z.boolean().default(false),
    /** Optional map pin. When set, "Directions" opens these exact coordinates. */
    location: z.object({ lat: z.number(), lng: z.number() }).optional(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/services' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Short label shown on branch cards, e.g. "YOBAL". */
      short: z.string(),
      summary: z.string(),
      tag: z.string(),
      tone: z.enum(['blue', 'amber', 'green']).default('blue'),
      image: image().optional(),
      imageAlt: z.string().default(''),
      order: z.number().default(100),
      featured: z.boolean().default(true),
    }),
});

const productCategories = defineCollection({
  loader: file('src/content/product-categories.json'),
  schema: z.object({ name: z.string(), order: z.number().default(100), i18n }),
});

const products = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/products' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      category: reference('productCategories'),
      summary: z.string(),
      price: z.number().optional().describe('In dalasi. Leave out to show "Ask at branch".'),
      image: image().optional(),
      imageAlt: z.string().default(''),
      featured: z.boolean().default(false),
      /** Branches that stock it. Leave empty to mean "all branches". */
      availableAt: z.array(reference('branches')).default([]),
      draft: z.boolean().default(false),
      order: z.number().default(100),
    }),
});

const rates = defineCollection({
  loader: file('src/content/rates.json'),
  schema: z.object({
    name: z.string(),
    buy: z.number().describe('Dalasi MSJ pays for 1 unit'),
    sell: z.number().describe('Dalasi MSJ charges for 1 unit'),
    /** Rates are quoted per this many units (e.g. 1000 for CFA). */
    per: z.number().default(1),
    updated: z.coerce.date(),
    sample: z.boolean().default(false),
    order: z.number().default(100),
    i18n,
  }),
});

const partners = defineCollection({
  loader: file('src/content/partners.json'),
  schema: z.object({ name: z.string(), summary: z.string(), own: z.boolean().default(false), url: z.url().optional(), i18n }),
});

const faqs = defineCollection({
  loader: file('src/content/faqs.json'),
  schema: z.object({
    question: z.string(),
    answer: z.string(),
    topic: z.enum(['general', 'collect', 'send', 'exchange', 'products', 'safety', 'business']),
    home: z.boolean().default(false),
    order: z.number().default(100),
    i18n,
  }),
});

const testimonials = defineCollection({
  loader: file('src/content/testimonials.json'),
  schema: z.object({ quote: z.string(), name: z.string(), detail: z.string(), published: z.boolean().default(true), i18n }),
});

const team = defineCollection({
  loader: file('src/content/team.json'),
  schema: ({ image }) =>
    z.object({ name: z.string(), role: z.string(), email: z.string().optional(), photo: image().optional(), order: z.number().default(100), i18n }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/news' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      date: z.coerce.date(),
      author: z.string().optional(),
      image: image().optional(),
      imageAlt: z.string().default(''),
      draft: z.boolean().default(false),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/pages' }),
  schema: z.object({ title: z.string(), eyebrow: z.string().optional(), summary: z.string() }),
});

const jobs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/jobs' }),
  schema: z.object({ title: z.string(), location: z.string(), closes: z.coerce.date().optional(), open: z.boolean().default(true) }),
});

/**
 * Translated text for Markdown entries: src/content/translations/<lang>/<collection>/<id>.md,
 * e.g. translations/wo/services/exchange.md. Only text fields go in the front matter;
 * everything else (images, order, prices) comes from the English file. The body replaces
 * the English body when it is not empty.
 */
const translations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: 'src/content/translations' }),
  schema: z
    .object({ title: z.string(), summary: z.string(), short: z.string(), tag: z.string(), eyebrow: z.string(), name: z.string(), imageAlt: z.string(), location: z.string() })
    .partial(),
});

export const collections = {
  translations,
  settings,
  regions,
  branches,
  services,
  productCategories,
  products,
  rates,
  partners,
  faqs,
  testimonials,
  team,
  news,
  pages,
  jobs,
};
