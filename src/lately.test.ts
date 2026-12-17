import { describe, expect, test } from 'vitest';
import { resolveLately } from './lately';

const book = { text: 'Tranquility by Tuesday', href: 'https://example.com/book' };

function data(item: object) {
  return { updated: 'december 2026', items: [{ label: 'reading', text: 'reading Tranquility by Tuesday.', ...item }] };
}

describe('resolveLately', () => {
  test('keeps plain text as one segment', () => {
    expect(resolveLately(data({ text: 'going slow.' }))).toEqual({
      updated: 'december 2026',
      items: [{ label: 'reading', segments: ['going slow.'] }],
    });
  });

  test('turns link text into a link segment', () => {
    expect(resolveLately(data({ links: [book] })).items[0].segments).toEqual(['reading ', book, '.']);
  });

  test('matches link text whatever its capitals, keeping the capitals of the line', () => {
    const segments = resolveLately(data({ links: [{ ...book, text: 'tranquility BY tuesday' }] })).items[0].segments;
    expect(segments).toEqual(['reading ', book, '.']);
  });

  test('links two phrases in one line', () => {
    const money = { text: 'Everything But Money', href: 'https://example.com/money' };
    const segments = resolveLately(
      data({ text: 'Tranquility by Tuesday and Everything But Money.', links: [money, book] }),
    ).items[0].segments;
    expect(segments).toEqual([book, ' and ', money, '.']);
  });

  test('names the item when link text is not in its line', () => {
    expect(() => resolveLately(data({ links: [{ ...book, text: 'Atomic Habits' }] }))).toThrow(
      'lately.json: item "reading": "Atomic Habits" is not in its text',
    );
  });

  test.each(['hhttps://example.com', 'example.com', 'mailto:me@example.com'])('rejects the link %s', (href) => {
    expect(() => resolveLately(data({ links: [{ ...book, href }] }))).toThrow(
      /lately\.json: item "reading" links\.0\.href: .*http:\/\/ or https:\/\//,
    );
  });

  test('accepts an http link', () => {
    expect(() => resolveLately(data({ links: [{ ...book, href: 'http://example.com' }] }))).not.toThrow();
  });

  test('rejects a missing updated label', () => {
    expect(() => resolveLately({ items: [] })).toThrow(/lately\.json: updated/);
  });
});
