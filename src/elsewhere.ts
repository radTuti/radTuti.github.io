import { z } from 'astro/zod';
import { checkData } from './page-data.ts';

const linksSchema = z
  .array(
    z.object({
      label: z.string().min(1),
      href: z.string().regex(/^(https?:\/\/|mailto:)\S+$/, 'must start with http://, https:// or mailto: and have no spaces'),
    }),
  )
  .min(1);

export interface Elsewhere {
  links: z.infer<typeof linksSchema>;
  email?: string;
  profiles: string[];
}

export function resolveElsewhere(raw: unknown): Elsewhere {
  const links = checkData('elsewhere.json', linksSchema, raw);
  const hrefs = links.map((link) => link.href);
  return {
    links,
    email: hrefs.find((href) => href.startsWith('mailto:')),
    profiles: hrefs.filter((href) => !href.startsWith('mailto:')),
  };
}
