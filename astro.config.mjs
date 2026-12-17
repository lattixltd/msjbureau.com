// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// Production builds live at the domain root. A preview build (e.g. GitHub Pages project URL
// https://lattixltd.github.io/msjbureau.com/) sets SITE_URL and BASE_PATH — see .github/workflows/deploy.yml.
export default defineConfig({
  site: process.env.SITE_URL || 'https://msjbureau.com',
  base: process.env.BASE_PATH || '/',
  output: 'static', // plain HTML files only — hosts on GitHub Pages, DO App Platform or any web server
  integrations: [
    react(),
    sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', wo: 'wo', mnk: 'mnk' } } }),
  ],
});
