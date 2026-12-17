import type { APIContext } from 'astro';
import { getNotes, SITE_DESCRIPTION } from '../lib';

export async function GET({ site }: APIContext) {
  const notes = await getNotes();
  const lines = [
    '# tuti',
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    'a small personal home on the internet. she/they.',
    '',
    '## notes',
    '',
    ...notes.map((n) => `- [${n.data.title}](${new URL(`/notes/${n.id}/`, site)}): ${n.data.summary}`),
    '',
  ];
  return new Response(lines.join('\n'));
}
