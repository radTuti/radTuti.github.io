import type { CollectionEntry } from 'astro:content';
import { describe, expect, test } from 'vitest';
import { getNotes } from './notes';

function entry(id: string, date: string) {
  return { id, data: { title: `title ${id}`, summary: `summary ${id}`, date: new Date(date) } } as CollectionEntry<'notes'>;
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
