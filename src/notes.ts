import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { bandColours } from './band';

type Entry = CollectionEntry<'notes'>;

export interface Tag {
  name: string;
  slug: string;
  url: string;
  colour: string;
}

export interface Note {
  id: string;
  title: string;
  summary: string;
  date: Date;
  isoDate: string;
  month: string;
  url: string;
  tags: Tag[];
  cover?: { src: string; alt: string };
  entry: Entry;
}

export interface Tagged {
  tag: Tag;
  notes: Note[];
}

export async function getNotes(entries?: Entry[]): Promise<Note[]> {
  const all = entries ?? (await getCollection('notes'));
  return all.map(toNote).sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function groupByTag(notes: Note[]): Tagged[] {
  const groups = new Map<string, Tagged>();
  for (const note of notes) {
    for (const tag of note.tags) {
      const group = groups.get(tag.slug) ?? { tag, notes: [] };
      if (group.tag.name !== tag.name) {
        throw new Error(`notes: tags "${group.tag.name}" and "${tag.name}" share the url ${tag.url}`);
      }
      group.notes.push(note);
      groups.set(tag.slug, group);
    }
  }
  return [...groups.values()];
}

function toNote(entry: Entry): Note {
  const { title, summary, date, cover, coverAlt } = entry.data;
  const tags = entry.data.tags.map((name) => toTag(entry.id, name));
  const repeat = tags.find((tag, i) => tags.findIndex((t) => t.slug === tag.slug) !== i);
  if (repeat) throw new Error(`notes: ${entry.id}: tag "${repeat.name}" is listed twice`);
  if (cover) checkCover(entry.id, cover);
  return {
    id: entry.id,
    title,
    summary,
    date,
    isoDate: date.toISOString().slice(0, 10),
    month: date.toLocaleDateString('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' }).toLowerCase(),
    url: `/notes/${entry.id}/`,
    tags,
    cover: cover ? { src: cover, alt: coverAlt } : undefined,
    entry,
  };
}

function checkCover(noteId: string, src: string) {
  const file = join(process.cwd(), 'public', src);
  if (!existsSync(file)) throw new Error(`notes: ${noteId}: cover "${src}" is not in public/`);
  if (!src.endsWith('.svg')) return;
  const svg = readFileSync(file, 'utf8');
  if (/@keyframes|<animate/.test(svg) && !svg.includes('#still:target')) {
    throw new Error(`notes: ${noteId}: cover "${src}" moves, so it needs a #still:target rule that stops it`);
  }
}

function toTag(noteId: string, name: string): Tag {
  const slug = name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '');
  if (!slug) throw new Error(`notes: ${noteId}: tag "${name}" needs a letter or number`);
  const sum = [...slug].reduce((total, c) => total + c.codePointAt(0)!, 0);
  return { name, slug, url: `/tags/${slug}/`, colour: `var(--band-${(sum % bandColours.length) + 1})` };
}
