import { getCollection } from 'astro:content';

export const SITE_DESCRIPTION =
  'tuti: riding, snowboarding, writing software and reading, mostly in squamish.';

export async function getNotes() {
  const notes = await getCollection('notes');
  return notes.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export function monthYear(date: Date) {
  return date
    .toLocaleDateString('en-CA', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .toLowerCase();
}
