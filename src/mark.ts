const INK = '#15171A';

const DASHES: [colour: string, d: string][] = [
  ["#C8452E", "M31.36 39.43 L31.61 39.48 L31.87 39.52 L32.13 39.57 L32.39 39.62 L32.64 39.67 L32.90 39.72 L33.16 39.77 L33.42 39.83 L33.68 39.89 L33.94 39.95 L34.20 40.00 L34.46 40.06 L34.73 40.13 L34.99 40.19 L35.25 40.25 L35.51 40.31 L35.78 40.38 L36.04 40.44 L36.30 40.50 L36.57 40.56 L36.83 40.63 L37.10 40.69 L37.36 40.75 L37.63 40.81 L37.90 40.87 L38.16 40.93 L38.43 40.99 L38.70 41.05 L38.97 41.11 L39.24 41.16 L39.51 41.21 L39.78 41.26 L40.05 41.31 L40.32 41.36 L40.59 41.41 L40.87 41.45 L41.14 41.49 L41.41 41.53 L41.69 41.57 L41.96 41.60 L42.24 41.63 L42.51 41.66 L42.79 41.68 L43.07 41.70 L43.34 41.72 L43.62 41.73 L43.90 41.74 L44.18 41.75 L44.46 41.75"],
  ["#E08A6E", "M50.51 40.66 L50.81 40.54 L51.10 40.42 L51.40 40.29 L51.70 40.15 L52.00 40.00 L52.30 39.85 L52.59 39.69 L52.88 39.52 L53.17 39.35 L53.45 39.17 L53.72 38.98 L54.00 38.79 L54.27 38.60 L54.53 38.40 L54.79 38.19 L55.04 37.98 L55.30 37.76 L55.54 37.53 L55.79 37.31 L56.02 37.07 L56.26 36.84 L56.49 36.59 L56.71 36.35 L56.93 36.10 L57.15 35.84 L57.36 35.58 L57.57 35.32 L57.77 35.05 L57.97 34.78 L58.16 34.51 L58.35 34.23 L58.54 33.95 L58.72 33.67 L58.89 33.38 L59.06 33.09 L59.23 32.80 L59.39 32.51 L59.55 32.21 L59.70 31.91 L59.85 31.61"],
  ["#E3B23C", "M61.76 25.64 L61.81 25.33 L61.86 25.01 L61.90 24.69 L61.94 24.38 L61.97 24.06 L62.00 23.75 L62.02 23.44 L62.04 23.13 L62.05 22.82 L62.06 22.51 L62.06 22.21 L62.06 21.90 L62.05 21.60 L62.04 21.30 L62.02 21.00 L62.00 20.71 L61.97 20.42 L61.94 20.13 L61.90 19.84 L61.85 19.56 L61.80 19.28 L61.75 19.00 L61.69 18.73 L61.63 18.46 L61.56 18.19 L61.48 17.93 L61.40 17.67 L61.32 17.41 L61.22 17.16 L61.13 16.91 L61.03 16.67 L60.92 16.43 L60.81 16.20 L60.69 15.97 L60.57 15.75 L60.44 15.53 L60.30 15.32 L60.16 15.11 L60.02 14.91 L59.87 14.71 L59.71 14.52 L59.55 14.34 L59.39 14.16 L59.21 13.98 L59.04 13.82 L58.85 13.66 L58.66 13.50"],
  ["#6FA055", "M52.80 12.06 L52.57 12.09 L52.35 12.12 L52.13 12.16 L51.91 12.20 L51.70 12.24 L51.50 12.29 L51.29 12.35 L51.09 12.40 L50.89 12.47 L50.70 12.54 L50.51 12.61 L50.33 12.68 L50.14 12.76 L49.97 12.85 L49.79 12.94 L49.62 13.03 L49.45 13.12 L49.29 13.22 L49.13 13.33 L48.97 13.44 L48.82 13.55 L48.67 13.66 L48.52 13.78 L48.38 13.90 L48.23 14.03 L48.10 14.16 L47.96 14.29 L47.83 14.43 L47.70 14.57 L47.58 14.72 L47.46 14.86 L47.34 15.01 L47.22 15.17 L47.11 15.32 L47.00 15.48 L46.89 15.64 L46.79 15.81 L46.69 15.98 L46.59 16.15 L46.49 16.32 L46.40 16.50 L46.31 16.68 L46.22 16.86 L46.14 17.05 L46.06 17.24 L45.98 17.43 L45.90 17.62 L45.83 17.82 L45.75 18.01 L45.69 18.21 L45.62 18.42 L45.55 18.62 L45.49 18.83 L45.43 19.04 L45.38 19.25 L45.32 19.46 L45.27 19.68 L45.22 19.90 L45.17 20.12 L45.12 20.34 L45.08 20.56 L45.04 20.79 L45.00 21.01 L44.96 21.24 L44.92 21.47"],
  ["#3E9AA0", "M44.59 27.62 L44.59 27.87 L44.60 28.13 L44.61 28.38 L44.62 28.64 L44.62 28.90 L44.64 29.16 L44.65 29.41 L44.66 29.67 L44.67 29.93 L44.69 30.18 L44.71 30.44 L44.72 30.70 L44.74 30.95 L44.76 31.21 L44.78 31.47 L44.80 31.72 L44.82 31.98 L44.84 32.23 L44.86 32.49 L44.88 32.74 L44.90 32.99 L44.93 33.25 L44.95 33.50 L44.98 33.75 L45.00 34.00 L44.95 34.75 L44.90 35.50 L44.85 36.25 L44.80 37.00 L44.75 37.75 L44.70 38.50 L44.65 39.25 L44.60 40.00 L44.55 40.75"],
  ["#4F7FC0", "M44.10 47.50 L44.05 48.25 L44.00 49.00 L43.95 49.75 L43.90 50.50 L43.85 51.25 L43.80 52.00 L43.75 52.75 L43.70 53.50 L43.65 54.25 L43.60 55.00 L43.55 55.75 L43.50 56.50 L43.45 57.25 L43.40 58.00 L43.35 58.75 L43.30 59.50 L43.25 60.25"],
  ["#8064B0", "M42.92 66.36 L42.92 66.68 L42.92 67.00 L42.93 67.31 L42.95 67.62 L42.96 67.93 L42.98 68.23 L43.00 68.53 L43.03 68.82 L43.06 69.12 L43.09 69.40 L43.13 69.69 L43.17 69.97 L43.21 70.24 L43.26 70.51 L43.31 70.78 L43.36 71.04 L43.42 71.30 L43.47 71.56 L43.54 71.81 L43.60 72.06 L43.67 72.30 L43.74 72.54 L43.81 72.78 L43.89 73.01 L43.97 73.24 L44.05 73.47 L44.14 73.69 L44.22 73.90 L44.31 74.12 L44.41 74.32 L44.50 74.53 L44.60 74.73 L44.70 74.93 L44.81 75.12 L44.91 75.31 L45.02 75.49 L45.14 75.67 L45.25 75.85 L45.37 76.02 L45.49 76.19 L45.61 76.35 L45.73 76.51 L45.86 76.67 L45.99 76.82 L46.12 76.97 L46.25 77.11 L46.39 77.25 L46.53 77.39 L46.67 77.52 L46.81 77.64 L46.95 77.77 L47.10 77.89 L47.25 78.00 L47.40 78.11 L47.55 78.22 L47.71 78.32"],
];

const WEIGHTS = {
  regular: { stroke: 3.6, dot: 4.2 },
  // Thicker so the mark still reads at 16 to 32px.
  bold: { stroke: 4.5, dot: 5 },
};

interface MarkOptions {
  size: number;
  css?: string;
  weight?: keyof typeof WEIGHTS;
}

export function markSvg({ size, css, weight = 'regular' }: MarkOptions): string {
  const { stroke, dot } = WEIGHTS[weight];
  const style = css ? `<style>${css}</style>` : '';
  const dashes = DASHES.map(([colour, d]) => `<path d="${d}" stroke="${colour}" stroke-width="${stroke}"></path>`);
  return frame('logo', size, dot, style, dashes);
}

// Each dash has a line, the puff it turns into, and a wide clear path that catches the pointer.
export function vapourSvg(size: number): string {
  const { stroke, dot } = WEIGHTS.regular;
  // A box-relative region would clip the near-vertical dashes, whose boxes have almost no width.
  const puff =
    '<filter id="tv-puff" filterUnits="userSpaceOnUse" x="-20" y="-20" width="140" height="140">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="2"></feTurbulence>' +
    '<feDisplacementMap in="SourceGraphic" scale="12"></feDisplacementMap>' +
    '<feGaussianBlur stdDeviation="3"></feGaussianBlur></filter>';
  const dashes = DASHES.map(([colour, d], i) => {
    const delay = (0.3 + i * 0.16).toFixed(2);
    return (
      `<g class="d"><path class="s" pathLength="1" style="animation-delay:${delay}s" stroke="${colour}" stroke-width="${stroke}" d="${d}"></path>` +
      `<path class="p" filter="url(#tv-puff)" stroke="${colour}" d="${d}"></path><path class="h" d="${d}"></path></g>`
    );
  });
  return frame('tv', size, dot, `<defs>${puff}</defs>`, dashes);
}

function frame(className: string, size: number, dot: number, head: string, dashes: string[]): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="${className}" aria-hidden="true" viewBox="0 0 100 100" width="${size}" height="${size}">${head}` +
    `<g transform="translate(10 5)" fill="none" stroke-linecap="round" stroke-linejoin="round">` +
    `<circle class="logo-ink" cx="20" cy="42" r="${dot}" fill="${INK}"></circle>` +
    dashes.join('') +
    `<circle class="logo-ink" cx="59" cy="77" r="${dot}" fill="${INK}"></circle>` +
    `</g></svg>`
  );
}
