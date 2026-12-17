import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://tofunmi.ca',
  integrations: [
    sitemap({
      filter: (page) => {
        const html = new URL(`./dist${new URL(page).pathname}index.html`, import.meta.url);
        return !readFileSync(html, 'utf8').includes('<meta name="robots" content="noindex"');
      },
    }),
  ],
  build: { inlineStylesheets: 'always' },
  redirects: {
    '/articles/working-on-ideas': '/notes/working-on-ideas/',
    '/articles': '/',
    '/about': '/#about',
  },
});
