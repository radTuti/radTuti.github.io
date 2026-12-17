import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tofunmi.ca',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'always' },
  redirects: {
    '/articles/working-on-ideas': '/notes/working-on-ideas/',
    '/articles': '/',
    '/about': '/#about',
  },
});
