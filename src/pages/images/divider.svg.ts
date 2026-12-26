import { bandColours } from '../../band';

const DASHES = [
  'M12 10 Q21 7.5 31 8',
  'M40 9 Q49 11.5 59 11.5',
  'M68 11.5 Q77 11 86 9',
  'M95 11 C106 12 116 9.5 115 5 C114.2 1.3 108.8 1.3 108 5 C107 9.5 117 12 128 11',
  'M137 9.5 Q146 7.5 155 8',
  'M164 9 Q173 11.5 183 11.5',
  'M192 10.5 Q201 8 211 8.5',
];

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 14" width="224" height="14" fill="none" stroke-width="2" stroke-linecap="round">
  <style>circle{fill:#15171a}@media (prefers-color-scheme:dark){circle{fill:#f4f0e6}}</style>
  <circle cx="3" cy="11" r="2.2"/>
  ${DASHES.map((d, i) => `<path stroke="${bandColours[i]}" d="${d}"/>`).join('\n  ')}
  <circle cx="220" cy="10" r="2.2"/>
</svg>`;

export function GET() {
  return new Response(SVG, { headers: { 'Content-Type': 'image/svg+xml' } });
}
