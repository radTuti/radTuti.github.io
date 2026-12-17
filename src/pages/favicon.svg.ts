import { markSvg } from '../mark';

const PAPER = '#F4F0E6';
const DARK_TAB = `@media (prefers-color-scheme:dark){path.logo-ink{stroke:${PAPER}}circle.logo-ink{fill:${PAPER}}stop.logo-ink{stop-color:${PAPER}}}`;

export function GET() {
  return new Response(markSvg({ size: 100, css: DARK_TAB }), { headers: { 'Content-Type': 'image/svg+xml' } });
}
