import type { z } from 'astro/zod';

export function checkData<T extends z.ZodType>(file: string, schema: T, raw: unknown): z.output<T> {
  const parsed = schema.safeParse(raw);
  if (parsed.success) return parsed.data;
  const { path, message } = parsed.error.issues[0];
  const end = path.findIndex((key) => typeof key === 'number') + 1;
  const item = path.slice(0, end).reduce<any>((value, key) => value?.[key], raw);
  // An item's label is easier to find in the file than its position.
  const name = typeof item?.label === 'string' && item.label ? `"${item.label}"` : Number(path[end - 1]) + 1;
  const where = [end && `item ${name}`, path.slice(end).join('.')].filter(Boolean).join(' ') || 'file';
  throw new Error(`${file}: ${where}: ${message}`);
}
