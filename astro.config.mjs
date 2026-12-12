// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://msjbureau.com',
  output: 'static', // plain HTML files only — hosts on GitHub Pages, DO App Platform or any web server
  integrations: [
    react(),
    sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', wo: 'wo', mnk: 'mnk' } } }),
  ],
});
