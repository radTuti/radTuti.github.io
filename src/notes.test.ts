import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { CollectionEntry } from 'astro:content';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { getNotes, groupByTag } from './notes';

function entry(id: string, date: string, tags: string[] = [], cover?: string) {
  return {
    id,
    data: { title: `title ${id}`, summary: `summary ${id}`, date: new Date(date), tags, cover, coverAlt: '' },
  } as CollectionEntry<'notes'>;
}

describe('getNotes', () => {
  test('sorts newest first', async () => {
    const notes = await getNotes([entry('old', '2014-05-01'), entry('new', '2026-12-20'), entry('mid', '2020-01-15')]);
    expect(notes.map((n) => n.id)).toEqual(['new', 'mid', 'old']);
  });

  test('gives each note its page path', async () => {
    const [note] = await getNotes([entry('working-on-ideas', '2014-05-01')]);
    expect(note.url).toBe('/notes/working-on-ideas/');
  });

  test('dates a note by its UTC day, whatever the local time zone', async () => {
    const [note] = await getNotes([entry('first', '2014-05-01')]);
    expect(note).toMatchObject({ isoDate: '2014-05-01', month: 'may 2014' });
  });

  test('keeps title, summary and the entry to render', async () => {
    const e = entry('first', '2014-05-01');
    const [note] = await getNotes([e]);
    expect(note).toMatchObject({ title: 'title first', summary: 'summary first', entry: e });
  });
});

describe('covers', () => {
  let site: string;
  const withCover = (cover?: string) => getNotes([entry('first', '2014-05-01', [], cover)]);
  const draw = (svg: string) => writeFileSync(join(site, 'public/a.svg'), svg);

  beforeEach(() => {
    site = mkdtempSync(join(tmpdir(), 'tuti-covers-'));
    mkdirSync(join(site, 'public'));
    vi.spyOn(process, 'cwd').mockReturnValue(site);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    rmSync(site, { recursive: true });
  });

  test('leaves the cover out when a note has none', async () => {
    expect((await withCover())[0].cover).toBeUndefined();
  });

  test('keeps a still cover', async () => {
    draw('<svg><circle r="4"/></svg>');
    expect((await withCover('/a.svg'))[0].cover).toEqual({ src: '/a.svg', alt: '' });
  });

  test('keeps a moving cover that can stop', async () => {
    draw('<svg><style>@keyframes a{}#still:target *{animation:none}</style></svg>');
    expect((await withCover('/a.svg'))[0].cover).toEqual({ src: '/a.svg', alt: '' });
  });

  test('rejects a cover that is not in public', async () => {
    await expect(withCover('/typo.svg')).rejects.toThrow('notes: first: cover "/typo.svg" is not in public/');
  });

  test.each(['<style>@keyframes a{}</style>', '<animate attributeName="r"/>'])(
    'rejects a moving cover that cannot stop: %s',
    async (inner) => {
      draw(`<svg>${inner}</svg>`);
      await expect(withCover('/a.svg')).rejects.toThrow('notes: first: cover "/a.svg" moves');
    },
  );
});

describe('tags', () => {
  test('gives each tag a page path and one of the seven band colours', async () => {
    const [note] = await getNotes([entry('first', '2014-05-01', ['coming back', 'ideas'])]);
    expect(note.tags.map((t) => t.url)).toEqual(['/tags/coming-back/', '/tags/ideas/']);
    for (const tag of note.tags) expect(tag.colour).toMatch(/^var\(--band-[1-7]\)$/);
  });

  test('gives a tag the same colour on every note', async () => {
    const [a, b] = await getNotes([entry('a', '2020-01-01', ['outside']), entry('b', '2014-01-01', ['ideas', 'outside'])]);
    expect(a.tags[0].colour).toBe(b.tags[1].colour);
  });

  test('rejects a tag with no letters or numbers', async () => {
    await expect(getNotes([entry('first', '2014-05-01', ['!!'])])).rejects.toThrow(
      'notes: first: tag "!!" needs a letter or number',
    );
  });

  test('rejects a tag listed twice on one note', async () => {
    await expect(getNotes([entry('first', '2014-05-01', ['ideas', 'ideas'])])).rejects.toThrow(
      'notes: first: tag "ideas" is listed twice',
    );
  });

  test('groups notes by tag, newest first, in order of first use', async () => {
    const notes = await getNotes([
      entry('old', '2014-05-01', ['ideas', 'code']),
      entry('new', '2026-12-20', ['ideas']),
    ]);
    expect(groupByTag(notes).map((g) => [g.tag.name, g.notes.map((n) => n.id)])).toEqual([
      ['ideas', ['new', 'old']],
      ['code', ['old']],
    ]);
  });

  test('rejects two tags that share a page', async () => {
    const notes = await getNotes([entry('a', '2020-01-01', ['coming back']), entry('b', '2014-01-01', ['coming-back'])]);
    expect(() => groupByTag(notes)).toThrow('notes: tags "coming back" and "coming-back" share the url /tags/coming-back/');
  });
});
