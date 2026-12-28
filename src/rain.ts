import { bandColours } from './band';

const POINTS = 120;
const STRANDS = 5;
const REACH = 62;
const MAX_EDDIES = 36;
const FLAT = 0.42;
const COLOUR_SECONDS = 22;

interface Ring {
  drop: number;
  x: number;
  y: number;
  size: number;
  strength: number;
  age: number;
  life: number;
  // Which band colour, or 0 for a plain grey ring.
  colour: number;
  // Per strand and point: x, y, velocity x, velocity y, how stirred it is.
  smoke: Float32Array;
  stirred: number;
  met: WeakMap<Ring, number>;
}

interface Eddy {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  age: number;
}

const between = (low: number, high: number) => low + Math.random() * (high - low);
const radius = (ring: Ring) => ring.size * (1 - Math.exp(-Math.max(ring.age, 0) / 1.5));
const opacity = (ring: Ring) =>
  ring.age <= 0 || ring.age >= ring.life
    ? 0
    : Math.min(1, ring.age / 0.15) * (1 - ring.age / ring.life) ** 1.3 * ring.strength;

export function startRain(root: HTMLElement) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx || !root.parentElement) return;

  let width = 0;
  let height = 0;
  let scale = 1;
  let seenFrom = 0;
  let colours: string[] = [];
  let rings: Ring[] = [];
  let eddies: Eddy[] = [];
  let drops = 0;
  let previous: { x: number; y: number } | undefined;
  let pointer: { x: number; y: number; t: number } | undefined;
  let travelled = 0;
  let side = 1;
  let touched = 0;
  let clock = 0;
  let nextDrop = 0.2;
  let last = 0;
  let frame = 0;
  let onScreen = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const measure = () => {
    const style = getComputedStyle(root);
    width = root.clientWidth;
    height = root.clientHeight;
    scale = Math.min(devicePixelRatio, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    // Anything closer to where the rain fades out can't be seen.
    seenFrom = width * (parseFloat(style.getPropertyValue('--clear-to')) / 100 + 0.1);
    colours = ['--line', ...bandColours.map((_, i) => `--band-${i + 1}`)].map((name) => style.getPropertyValue(name));
  };

  const inColour = () => clock < COLOUR_SECONDS || touched > 0.15;

  const land = (x: number, y: number, size: number) => {
    drops++;
    // Steps of 4 keep neighbouring drops far apart in the band's colours.
    const colour = inColour() ? ((drops * 4) % bandColours.length) + 1 : 0;
    for (const second of [0, 1]) {
      rings.push({
        drop: drops,
        x,
        y,
        size: size * (second ? 0.68 : 1),
        strength: second ? 0.7 : 1,
        age: second * -0.42,
        life: second ? 3.1 : 3.6,
        colour,
        smoke: Float32Array.from({ length: POINTS * STRANDS * 5 }, (_, i) => [x, y, 0, 0, 0][i % 5]),
        stirred: 0,
        met: new WeakMap(),
      });
    }
  };

  const rain = () => {
    let x = between(seenFrom, width);
    let y = between(110, 430);
    // Most drops land near the one before, or their rings would rarely meet.
    if (previous && Math.random() < 0.7) {
      const angle = between(0, Math.PI * 2);
      const away = between(90, 190);
      const nearX = previous.x + Math.cos(angle) * away;
      const nearY = previous.y + Math.sin(angle) * away * 0.6;
      if (nearX > seenFrom && nearX < width && nearY > 100 && nearY < 450) [x, y] = [nearX, nearY];
    }
    previous = { x, y };
    land(x, y, between(85, 165) * (width < 640 ? 0.75 : 1));
    nextDrop = clock + (inColour() ? between(0.8, 1.7) : between(2.2, 4));
  };

  const meet = (a: Ring, b: Ring) => {
    if (a.drop === b.drop || !a.colour || !b.colour || Math.min(opacity(a), opacity(b)) < 0.16) return;
    if (clock - (a.met.get(b) ?? -1) < 0.5) return;
    // Stretching y back makes the rings true circles, so this is where two circles cross.
    const dx = b.x - a.x;
    const dy = (b.y - a.y) / FLAT;
    const apart = Math.hypot(dx, dy);
    const ra = radius(a);
    const rb = radius(b);
    if (apart < 1 || apart > ra + rb || apart < Math.abs(ra - rb)) return;
    a.met.set(b, clock);
    const along = (ra * ra - rb * rb + apart * apart) / (2 * apart);
    const off = Math.sqrt(Math.max(0, ra * ra - along * along));
    for (const turn of [1, -1]) {
      if (eddies.length + 2 > MAX_EDDIES) return;
      const x = a.x + (along * dx - turn * off * dy) / apart;
      const y = a.y + ((along * dy + turn * off * dx) / apart) * FLAT;
      eddies.push({ x: x + 8, y, vx: 0, vy: -6, spin: 62 * turn, age: 0 });
      eddies.push({ x: x - 8, y: y + 4, vx: 0, vy: -6, spin: -46 * turn, age: 0 });
    }
  };

  const drag = (x: number, y: number, now: number) => {
    const from = pointer;
    pointer = { x, y, t: now };
    if (!from || now - from.t > 120) return;
    const dx = x - from.x;
    const dy = y - from.y;
    const moved = Math.hypot(dx, dy);
    if (!moved) return;
    const speed = Math.min((moved / Math.max(now - from.t, 8)) * 1000, 1400);
    const ux = dx / moved;
    const uy = dy / moved;
    for (const { smoke, age } of rings) {
      if (age <= 0) continue;
      for (let i = 0; i < smoke.length; i += 5) {
        const along = Math.max(0, Math.min(moved, (smoke[i] - from.x) * ux + (smoke[i + 1] - from.y) * uy));
        const ex = smoke[i] - from.x - ux * along;
        const ey = smoke[i + 1] - from.y - uy * along;
        const far = Math.hypot(ex, ey);
        if (far > REACH) continue;
        const strand = Math.floor(i / 5 / POINTS);
        const pull = (1 - far / REACH) ** 2 * (0.75 + strand * 0.12) * 0.6;
        const part = (40 + speed * 0.06) / (far + 8);
        smoke[i + 2] += (ux * speed * 0.3 + ex * part - smoke[i + 2]) * pull;
        smoke[i + 3] += (uy * speed * 0.3 + ey * part - smoke[i + 3]) * pull;
      }
    }
    travelled += moved;
    if (travelled < 34) return;
    travelled = 0;
    side = -side;
    // A hand sheds eddies that spin the opposite way on each side of its path.
    eddies.push({
      x: x - uy * 20 * side,
      y: y + ux * 20 * side,
      vx: ux * speed * 0.06,
      vy: uy * speed * 0.06,
      spin: side * (70 + speed * 0.14),
      age: 0,
    });
    eddies = eddies.slice(-MAX_EDDIES);
  };

  const move = (dt: number) => {
    clock += dt;
    touched *= Math.exp(-dt * 0.35);
    if (clock > nextDrop) rain();
    rings.forEach((a, i) => rings.slice(i + 1).forEach((b) => meet(a, b)));
    eddies = eddies.filter((e) => e.age < 2.6);
    for (const e of eddies) {
      e.age += dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
    const slow = Math.exp(-dt * 2.6);
    for (const ring of rings) {
      const before = radius(ring);
      ring.age += dt;
      const grown = radius(ring) - before;
      if (ring.age <= 0) continue;
      const { smoke } = ring;
      ring.stirred = 0;
      for (let i = 0; i < smoke.length; i += 5) {
        const strand = Math.floor(i / 5 / POINTS);
        const angle = (((i / 5) % POINTS) / POINTS) * Math.PI * 2;
        let vx = smoke[i + 2];
        let vy = smoke[i + 3];
        for (const e of eddies) {
          const size = 18 + e.age * 14;
          // Each strand feels the air a little to one side, so a line frays into threads.
          const rx = smoke[i] - e.x + (strand - 2) * 3.5;
          const ry = smoke[i + 1] - e.y + (strand - 2) * 2.5;
          const q = (rx * rx + ry * ry) / (size * size);
          if (q > 7) continue;
          const turn = ((e.spin * Math.exp(-q / 2 - e.age * 1.3)) / size) * 1.6;
          vx -= ry * turn;
          vy += rx * turn;
        }
        const stirred = Math.min(1, smoke[i + 4] + Math.hypot(vx, vy) * dt * 0.035);
        const grow = grown * (1 - stirred * 0.8);
        ring.stirred = Math.max(ring.stirred, stirred);
        smoke[i] += Math.cos(angle) * grow + vx * dt;
        smoke[i + 1] += Math.sin(angle) * FLAT * grow + (vy - stirred * 8) * dt;
        smoke[i + 2] *= slow;
        smoke[i + 3] *= slow;
        smoke[i + 4] = stirred * Math.exp(-dt * 0.75);
      }
    }
    rings = rings.filter((ring) => ring.age < ring.life || ring.stirred > 0.02);
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    for (const ring of rings) {
      if (ring.age <= 0) continue;
      const { smoke } = ring;
      const clear = opacity(ring);
      const old = 0.35 + 0.65 * Math.max(0, 1 - Math.max(0, ring.age - ring.life) / 3);
      const gap = (radius(ring) * 4.6) / POINTS + 0.3;
      const calm = new Path2D();
      ctx.strokeStyle = colours[ring.colour];
      for (let i = 0; i < POINTS; i++) {
        const j = (i + 1) % POINTS;
        if (smoke[i * 5 + 4] < 0.02 && smoke[j * 5 + 4] < 0.02) {
          calm.moveTo(smoke[i * 5], smoke[i * 5 + 1]);
          calm.lineTo(smoke[j * 5], smoke[j * 5 + 1]);
          continue;
        }
        for (let s = 0; s < STRANDS; s++) {
          const a = (s * POINTS + i) * 5;
          const b = (s * POINTS + j) * 5;
          const stir = Math.min(1, smoke[a + 4] * 1.6);
          const length = Math.hypot(smoke[b] - smoke[a], smoke[b + 1] - smoke[a + 1]);
          // The same smoke over a longer line is thinner.
          const thin = Math.min(1, gap / (length + 0.01)) ** 0.8;
          ctx.beginPath();
          ctx.moveTo(smoke[a], smoke[a + 1]);
          ctx.lineTo(smoke[b], smoke[b + 1]);
          ctx.globalAlpha = thin * ((s ? 0 : clear * 0.6 * (1 - stir)) + stir * 0.3 * old);
          ctx.lineWidth = 1.3 + (s ? 0 : 0.7 * (1 - stir));
          ctx.stroke();
          if (s % 2 === 0) {
            ctx.globalAlpha = thin * stir * 0.07 * old;
            ctx.lineWidth = 9;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = clear * (ring.colour ? 0.6 : 0.9);
      ctx.lineWidth = 1.2 + 1.2 * clear;
      ctx.stroke(calm);
    }
  };

  const tick = (now: number) => {
    if (scale !== Math.min(devicePixelRatio, 2)) measure();
    // A frame's timestamp can be earlier than the moment the loop was started.
    move(Math.max(0, Math.min((now - last) / 1000, 0.033)));
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  };

  const run = () => {
    cancelAnimationFrame(frame);
    root.classList.toggle('live', !reduced.matches);
    if (!onScreen || reduced.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const touch = (stir: typeof drag) => (event: PointerEvent) => {
    const box = root.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (!onScreen || reduced.matches || y > height) {
      pointer = undefined;
      return;
    }
    if (x > seenFrom) {
      touched = 1;
      nextDrop = Math.min(nextDrop, clock + 0.6);
    }
    stir(x, y, event.timeStamp);
  };

  measure();
  root.parentElement.addEventListener('pointermove', touch(drag));
  root.parentElement.addEventListener('pointerdown', touch((x, y) => land(x, y, 130)));
  new ResizeObserver(measure).observe(root);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', measure);
  reduced.addEventListener('change', run);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  }).observe(root);
}
