import { getViteConfig } from 'astro/config';

// West of UTC, so a date that ignores UTC lands on the previous day and fails.
export default getViteConfig({ test: { env: { TZ: 'America/Vancouver' } } });
