import { getCollection, type CollectionEntry } from 'astro:content';

type Entry = CollectionEntry<'notes'>;

export interface Note {
  id: string;
  title: string;
  summary: string;
  date: Date;
  isoDate: string;
  month: string;
  url: string;
  entry: Entry;
}

export async function getNotes(entries?: Entry[]): Promise<Note[]> {
  const all = entries ?? (await getCollection('notes'));
  return all.map(toNote).sort((a, b) => b.date.getTime() - a.date.getTime());
}

function toNote(entry: Entry): Note {
  const { title, summary, date } = entry.data;
  return {
    id: entry.id,
    title,
    summary,
    date,
    isoDate: date.toISOString().slice(0, 10),
    month: date.toLocaleDateString('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' }).toLowerCase(),
    url: `/notes/${entry.id}/`,
    entry,
  };
}
