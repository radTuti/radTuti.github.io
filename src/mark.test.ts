import { describe, expect, test } from 'vitest';
import { markSvg } from './mark';

describe('markSvg', () => {
  test('draws at the given size', () => {
    expect(markSvg({ size: 46 })).toMatch(/^<svg [^>]*width="46" height="46"/);
  });

  test('tags every ink part so css can recolour it', () => {
    const svg = markSvg({ size: 46 });
    const inkParts = svg.match(/<(path|circle|stop)[^>]*#15171A[^>]*>/g) ?? [];
    expect(inkParts).toHaveLength(4);
    for (const part of inkParts) expect(part).toContain('class="logo-ink"');
  });

  test('puts css inside the svg when given', () => {
    expect(markSvg({ size: 100, css: 'path{stroke:red}' })).toContain('<style>path{stroke:red}</style><g');
  });
});
