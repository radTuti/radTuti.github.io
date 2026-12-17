import { describe, expect, test } from 'vitest';
import { markSvg } from './mark';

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
    for (const animated of [false, true]) {
      const svg = markSvg({ size: 46, animated });
      const inkParts = svg.match(/<[a-z]+ [^>]*#15171A[^>]*>/g) ?? [];
      expect(inkParts).toHaveLength(animated ? 3 : 2);
      for (const part of inkParts) expect(part).toMatch(/class="logo-ink[ "]/);
    }
  });

  test('bold weight thickens strokes and dots', () => {
    const svg = markSvg({ size: 32, weight: 'bold' });
    expect(svg).toContain('stroke-width="4.5"');
    expect(svg).toContain('r="5"');
  });

  test('adds draw-in hooks and the walker only when animated', () => {
    expect(markSvg({ size: 52 })).not.toMatch(/logo-dash|logo-walker|animateMotion/);
    const svg = markSvg({ size: 52, animated: true });
    expect(svg.match(/class="logo-dash" pathLength="1"/g)).toHaveLength(7);
    expect(svg).toContain('style="animation-delay:1.26s"');
    expect(svg).toContain('<animateMotion');
  });

  test('uses no ids, so the mark can appear twice on a page', () => {
    expect(markSvg({ size: 52, animated: true })).not.toMatch(/\sid=/);
  });

  test('puts css inside the svg when given', () => {
    expect(markSvg({ size: 100, css: 'path{stroke:red}' })).toContain('<style>path{stroke:red}</style><g');
  });
});
