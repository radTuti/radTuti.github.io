import { z } from 'astro/zod';
import { checkData } from './page-data.ts';

const aboutSchema = z.object({
  intro: z.string().min(1),
  cards: z.array(z.object({ label: z.string().min(1), text: z.string().min(1) })).min(1),
});

export type About = z.infer<typeof aboutSchema>;

export function resolveAbout(raw: unknown): About {
  return checkData('about.json', aboutSchema, raw);
}
