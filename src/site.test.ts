import { describe, expect, test } from 'vitest';
import { resolveSite } from './site';

const valid = {
  name: 'tuti',
  title: 'tuti',
  heading: "hi, i'm tuti.",
  pronouns: 'she/they.',
  intro: 'i ride bikes.',
  description: 'tuti: riding.',
  location: 'Squamish, British Columbia',
  footer: 'made slowly in squamish',
};

describe('resolveSite', () => {
  test('returns valid site info as it is', () => {
    expect(resolveSite(valid)).toEqual(valid);
  });

  test('names a missing field', () => {
    const { pronouns: _, ...rest } = valid;
    expect(() => resolveSite(rest)).toThrow(/^site\.json: pronouns: /);
  });

  test('names an empty field', () => {
    expect(() => resolveSite({ ...valid, heading: '' })).toThrow(/^site\.json: heading: /);
  });
});
