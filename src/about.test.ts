import { describe, expect, test } from 'vitest';
import { resolveAbout } from './about';

const valid = {
  intro: 'a few things about me.',
  cards: [{ label: 'outside', text: 'bikes in summer.' }],
};

describe('resolveAbout', () => {
  test('returns valid about info', () => {
    expect(resolveAbout(valid)).toEqual(valid);
  });

  test('rejects an empty card list', () => {
    expect(() => resolveAbout({ ...valid, cards: [] })).toThrow(/^about\.json: cards: /);
  });

  test('names the field of a card with empty text', () => {
    expect(() => resolveAbout({ ...valid, cards: [{ label: 'outside', text: '' }] })).toThrow(
      /^about\.json: item "outside" text: /,
    );
  });

  test('names a missing intro', () => {
    expect(() => resolveAbout({ cards: valid.cards })).toThrow(/^about\.json: intro: /);
  });
});
