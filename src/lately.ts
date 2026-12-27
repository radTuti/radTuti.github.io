import { z } from 'astro/zod';
import { checkData } from './page-data.ts';

const linkSchema = z.object({
  text: z.string().min(1),
  href: z.string().regex(/^https?:\/\/\S+$/, 'must start with http:// or https:// and have no spaces'),
});

const latelySchema = z.object({
  updated: z.string().min(1),
  items: z.array(
    z.object({
      label: z.string().min(1),
      text: z.string().min(1),
      links: z.array(linkSchema).default([]),
    }),
  ),
});

type Link = z.infer<typeof linkSchema>;
export type Segment = string | Link;

export interface Lately {
  updated: string;
  items: { label: string; segments: Segment[] }[];
}

export function resolveLately(raw: unknown): Lately {
  const { updated, items } = checkData('lately.json', latelySchema, raw);
  return {
    updated,
    items: items.map(({ label, text, links }) => ({ label, segments: linkSegments(label, text, links) })),
  };
}

function linkSegments(label: string, text: string, links: Link[]): Segment[] {
  const segments: Segment[] = [text];
  for (const link of links) {
    const needle = link.text.toLowerCase();
    const i = segments.findIndex((s) => typeof s === 'string' && s.toLowerCase().includes(needle));
    if (i === -1) throw new Error(`lately.json: item "${label}": "${link.text}" is not in its text`);
    const s = segments[i] as string;
    const start = s.toLowerCase().indexOf(needle);
    const end = start + needle.length;
    segments.splice(i, 1, s.slice(0, start), { text: s.slice(start, end), href: link.href }, s.slice(end));
  }
  return segments.filter((s) => s !== '');
}
