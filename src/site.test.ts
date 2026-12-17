import { describe, expect, test } from 'vitest';
import { resolveSite } from './site';

const valid = {
  name: 'tuti',
  title: 'tuti',
  heading: "hi, i'm tuti.",
  pronouns: 'she/they',
  intro: 'i ride bikes.',
  description: 'tuti: riding.',
  location: 'Squamish, British Columbia',
  footer: 'made slowly in squamish',
  acknowledgement: 'i live on the territory of the Sḵwx̱wú7mesh Úxwumixw.',
};

describe('resolveSite', () => {
  test('returns valid site info, with intro and acknowledgement as lines', () => {
    expect(resolveSite(valid)).toEqual({ ...valid, intro: [valid.intro], acknowledgement: [valid.acknowledgement] });
  });

  test('keeps a list of intro lines in order', () => {
    expect(resolveSite({ ...valid, intro: ['i ride bikes.', 'mostly in squamish.'] }).intro).toEqual([
      'i ride bikes.',
      'mostly in squamish.',
    ]);
  });

  test('rejects an empty intro list', () => {
    expect(() => resolveSite({ ...valid, intro: [] })).toThrow(/^site\.json: intro: /);
  });

  test('names a missing field', () => {
    const { pronouns: _, ...rest } = valid;
    expect(() => resolveSite(rest)).toThrow(/^site\.json: pronouns: /);
  });

  test('names an empty field', () => {
    expect(() => resolveSite({ ...valid, heading: '' })).toThrow(/^site\.json: heading: /);
  });
});
