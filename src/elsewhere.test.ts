import { describe, expect, test } from 'vitest';
import { resolveElsewhere } from './elsewhere';

const github = { label: 'github', href: 'https://github.com/example' };
const email = { label: 'email', href: 'mailto:me@example.com' };

describe('resolveElsewhere', () => {
  test('keeps the links in order, and tells the email from the profiles', () => {
    expect(resolveElsewhere([email, github])).toEqual({
      links: [email, github],
      email: email.href,
      profiles: [github.href],
    });
  });

  test('works without an email', () => {
    expect(resolveElsewhere([github]).email).toBeUndefined();
  });

  test.each(['hhttps://example.com', 'example.com', 'javascript:alert(1)', 'mailto:', 'https://example.com ', ''])('rejects the link "%s"', (href) => {
    expect(() => resolveElsewhere([github, { label: 'site', href }])).toThrow(
      /^elsewhere\.json: item "site" href: must start with http:\/\/, https:\/\/ or mailto: and have no spaces$/,
    );
  });

  test('counts from one to find a link with no label', () => {
    expect(() => resolveElsewhere([github, { href: github.href }])).toThrow(/^elsewhere\.json: item 2 label: /);
    expect(() => resolveElsewhere([{ ...github, label: '' }])).toThrow(/^elsewhere\.json: item 1 label: /);
  });

  test('rejects an empty list', () => {
    expect(() => resolveElsewhere([])).toThrow(/^elsewhere\.json: file: /);
  });
});
