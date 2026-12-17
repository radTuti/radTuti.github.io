import { z } from 'astro/zod';

const aboutSchema = z.object({
  intro: z.string().min(1),
  cards: z.array(z.object({ label: z.string().min(1), text: z.string().min(1) })).min(1),
});

export type About = z.infer<typeof aboutSchema>;

export function resolveAbout(raw: unknown): About {
  const parsed = aboutSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`about.json: ${issue.path.join('.') || 'file'}: ${issue.message}`);
  }
  return parsed.data;
}
