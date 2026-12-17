import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { markSvg } from '../src/mark.ts';
import { site } from '../src/site.ts';

const root = resolve(import.meta.dirname, '..');
const fonts = join(root, 'node_modules/@fontsource-variable');
const band = ['#C8452E', '#E08A6E', '#E3B23C', '#6FA055', '#3E9AA0', '#4F7FC0', '#8064B0']
  .map((colour) => `<i style="flex:1;background:${colour}"></i>`)
  .join('');

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const icon = `<body style="margin:0;background:#F4F0E6;display:grid;place-items:center;height:180px">${markSvg({ size: 162 })}</body>`;

const email = `<body style="margin:0;background:transparent;display:grid;place-items:center;height:192px">${markSvg({ size: 192 })}</body>`;

const og = `<style>
@font-face{font-family:B;src:url(${pathToFileURL(join(fonts, 'bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2'))});font-weight:200 800}
@font-face{font-family:N;src:url(${pathToFileURL(join(fonts, 'newsreader/files/newsreader-latin-opsz-normal.woff2'))});font-weight:200 800}
body{margin:0;background:#F4F0E6;color:#15171A;width:1200px;height:630px;display:flex;flex-direction:column}
</style>
<div style="display:flex;height:16px">${band}</div>
<div style="flex:1;display:flex;align-items:center;gap:48px;padding:0 96px">${markSvg({ size: 260 })}
<div><div style="font-family:B;font-weight:800;font-size:112px;line-height:.95;letter-spacing:-.035em">${escape(site.heading)}</div>
<div style="font-family:N;font-size:36px;line-height:1.4;margin-top:28px;max-width:640px">${site.intro.map(escape).join('<br>')}</div></div></div>
<div style="display:flex;height:16px;opacity:.45">${band}</div>`;

// Local fonts only load into a page opened from a file:// URL, not one set from about:blank.
const pageDir = mkdtempSync(join(tmpdir(), 'tuti-images-'));
const files = { icon: join(pageDir, 'icon.html'), email: join(pageDir, 'email.html'), og: join(pageDir, 'og.html') };
writeFileSync(files.icon, icon);
writeFileSync(files.email, email);
writeFileSync(files.og, og);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();

await page.setViewportSize({ width: 180, height: 180 });
await page.goto(pathToFileURL(files.icon).href);
await page.screenshot({ path: join(root, 'public/apple-touch-icon.png') });

await page.setViewportSize({ width: 192, height: 192 });
await page.goto(pathToFileURL(files.email).href);
await page.screenshot({ path: join(root, 'public/logo-email.png'), omitBackground: true });

await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(pathToFileURL(files.og).href);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: join(root, 'public/og.png') });

await browser.close();
