import { describe, expect, test } from 'vitest';
import { markSvg, vapourSvg } from './mark';

describe('markSvg', () => {
  test('draws at the given size', () => {
    expect(markSvg({ size: 46 })).toMatch(/^<svg [^>]*width="46" height="46"/);
  });

  test('draws seven dashes between two dots', () => {
    const svg = markSvg({ size: 46 });
    expect(svg.match(/<path /g)).toHaveLength(7);
    expect(svg.match(/<circle /g)).toHaveLength(2);
  });

  test('tags every ink part so css can recolour it', () => {
    const inkParts = markSvg({ size: 46 }).match(/<[a-z]+ [^>]*#15171A[^>]*>/g) ?? [];
    expect(inkParts).toHaveLength(2);
    for (const part of inkParts) expect(part).toContain('class="logo-ink"');
  });

  test('bold weight thickens strokes and dots', () => {
    const svg = markSvg({ size: 32, weight: 'bold' });
    expect(svg).toContain('stroke-width="4.5"');
    expect(svg).toContain('r="5"');
  });

  test('uses no ids, so the mark can appear twice on a page', () => {
    expect(markSvg({ size: 52 })).not.toMatch(/\sid=/);
  });

  test('puts css inside the svg when given', () => {
    expect(markSvg({ size: 100, css: 'path{stroke:red}' })).toContain('<style>path{stroke:red}</style><g');
  });
});

describe('vapourSvg', () => {
  test('draws the same dots and dashes as the still mark', () => {
    const still = markSvg({ size: 52 });
    const vapour = vapourSvg(52);
    expect(vapour.match(/<circle [^>]*>/g)).toEqual(still.match(/<circle [^>]*>/g));
    const lines = vapour.match(/<path class="s"[^>]*>/g) ?? [];
    expect(lines.map((line) => line.match(/ d="[^"]+"/)![0])).toEqual(still.match(/ d="[^"]+"/g));
    for (const line of lines) expect(line).toContain('stroke-width="3.6"');
  });
});
