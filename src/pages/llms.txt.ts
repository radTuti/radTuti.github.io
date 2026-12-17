import type { APIContext } from 'astro';
import { SITE_DESCRIPTION } from '../lib';
import { getNotes } from '../notes';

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
    ...notes.map((n) => `- [${n.title}](${new URL(n.url, site)}): ${n.summary}`),
    '',
  ];
  return new Response(lines.join('\n'));
}
