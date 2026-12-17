import { markSvg } from '../mark';

const DARK_TAB = '@media (prefers-color-scheme:dark){.logo-ink{fill:#F4F0E6}}';

export function GET() {
  return new Response(markSvg({ size: 100, css: DARK_TAB, weight: 'bold' }), { headers: { 'Content-Type': 'image/svg+xml' } });
}
