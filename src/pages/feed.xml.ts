import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../site';
import { getNotes } from '../notes';

export async function GET(context: APIContext) {
  const notes = await getNotes();
  return rss({
    title: `${site.name}: notes`,
    description: site.description,
    site: context.site!,
    items: notes.map((note) => ({
      title: note.title,
      description: note.summary,
      pubDate: note.date,
      link: note.url,
      categories: note.tags.map((tag) => tag.name),
    })),
  });
}
