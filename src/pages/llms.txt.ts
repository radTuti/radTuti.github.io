import type { APIContext } from 'astro';
import { site } from '../site';
import { getNotes } from '../notes';

export async function GET({ site: siteUrl }: APIContext) {
  const notes = await getNotes();
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `a small personal home on the internet. ${site.pronouns}.`,
    '',
    '## notes',
    '',
    ...notes.map((n) => `- [${n.title}](${new URL(n.url, siteUrl)}): ${n.summary}`),
    '',
  ];
  return new Response(lines.join('\n'));
}
