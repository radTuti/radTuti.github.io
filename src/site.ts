import { z } from 'astro/zod';
import { checkData } from './page-data.ts';
import data from './data/site.json' with { type: 'json' };

const lines = z
  .union([z.string().min(1), z.array(z.string().min(1)).min(1)])
  .transform((value) => (Array.isArray(value) ? value : [value]));

const siteSchema = z.object({
  name: z.string().min(1),
  title: z.string().min(1),
  heading: z.string().min(1),
  pronouns: z.string().min(1),
  intro: lines,
  description: z.string().min(1),
  location: z.string().min(1),
  footer: z.string().min(1),
  acknowledgement: lines,
});

export type Site = z.infer<typeof siteSchema>;

export function resolveSite(raw: unknown): Site {
  return checkData('site.json', siteSchema, raw);
}

export const site = resolveSite(data);
