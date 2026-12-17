import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNotes, SITE_DESCRIPTION } from '../lib';

export async function GET(context: APIContext) {
  const notes = await getNotes();
  return rss({
    title: 'tuti: notes',
    description: SITE_DESCRIPTION,
    site: context.site!,
    items: notes.map((note) => ({
      title: note.data.title,
      description: note.data.summary,
      pubDate: note.data.date,
      link: `/notes/${note.id}/`,
    })),
  });
}
