import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_DESCRIPTION } from '../lib';
import { getNotes } from '../notes';

export async function GET(context: APIContext) {
  const notes = await getNotes();
  return rss({
    title: 'tuti: notes',
    description: SITE_DESCRIPTION,
    site: context.site!,
    items: notes.map((note) => ({
      title: note.title,
      description: note.summary,
      pubDate: note.date,
      link: note.url,
    })),
  });
}
