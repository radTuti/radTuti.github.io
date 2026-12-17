const INK = '#15171A';

interface MarkOptions {
  size: number;
  css?: string;
}

export function markSvg({ size, css }: MarkOptions): string {
  const style = css ? `<style>${css}</style>` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="logo" aria-hidden="true" viewBox="0 0 100 100" width="${size}" height="${size}">${style}` +
    `<g transform="translate(4 5)">` +
    `<defs><linearGradient id="logo-tail" gradientUnits="userSpaceOnUse" x1="43" y1="72" x2="59" y2="77">` +
    `<stop class="logo-ink" offset="0" stop-color="${INK}"></stop>` +
    `<stop class="logo-ink" offset="0.38" stop-color="${INK}"></stop>` +
    `<stop offset="0.530" stop-color="#E08A6E"></stop>` +
    `<stop offset="0.765" stop-color="#E3B23C"></stop>` +
    `<stop offset="1.000" stop-color="#6FA055"></stop>` +
    `</linearGradient></defs>` +
    `<path class="logo-ink" d="M20 42 C30 34, 40 46, 52 40 C64 34, 66 12, 54 12 C44 12, 44 24, 45 34 L43 64" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"></path>` +
    `<circle class="logo-ink" cx="20" cy="42" r="6" fill="${INK}"></circle>` +
    `<path d="M43 64 C42 78, 50 83, 59 77" fill="none" stroke="url(#logo-tail)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"></path>` +
    `<circle cx="65.63" cy="71.73" r="2.97" fill="#3E9AA0"></circle>` +
    `<circle cx="70.93" cy="67.51" r="2.52" fill="#4F7FC0"></circle>` +
    `<circle cx="76.24" cy="63.30" r="2.07" fill="#8064B0"></circle>` +
    `</g></svg>`
  );
}
