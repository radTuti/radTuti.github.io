const POINTS = 260;
const STRANDS = 5;
const REACH = 62;
const MAX_EDDIES = 22;

interface Ring {
  glow: SVGEllipseElement;
  colour: string;
  width: number;
  fade: number;
  home: Float32Array;
  gap: number;
  // Per strand and point: offset x, offset y, velocity x, velocity y, how stirred it is.
  smoke: Float32Array;
}

interface Eddy {
  x: number;
  y: number;
  vx: number;
  vy: number;
  spin: number;
  age: number;
}

export function stirRipple(root: HTMLElement) {
  const canvas = root.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx || !root.parentElement) return;

  let rings: Ring[] = [];
  let line = { colour: '', width: 0 };
  let eddies: Eddy[] = [];
  let pointer: { x: number; y: number; t: number } | undefined;
  let travelled = 0;
  let side = 1;
  let last = 0;
  let frame = 0;
  let scale = 1;
  let seenFrom = 0;
  let onScreen = false;
  let peak = 0;
  let greeting = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Taken now because a finished CSS animation can't be looked up later.
  const waves = root.getAnimations({ subtree: true });

  const stroke = (ellipse: SVGEllipseElement) => {
    const style = getComputedStyle(ellipse);
    return { colour: style.stroke, width: parseFloat(style.strokeWidth) * ellipse.getScreenCTM()!.a };
  };

  const measure = () => {
    const box = root.getBoundingClientRect();
    scale = Math.min(devicePixelRatio, 2);
    canvas.width = box.width * scale;
    canvas.height = box.height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    rings = [...root.querySelectorAll<SVGEllipseElement>('.glow')].map((glow) => {
      const matrix = glow.getScreenCTM()!;
      const length = glow.getTotalLength();
      const home = new Float32Array(POINTS * 2);
      for (let i = 0; i < POINTS; i++) {
        const p = glow.getPointAtLength((length * i) / POINTS).matrixTransform(matrix);
        home[i * 2] = p.x - box.left;
        home[i * 2 + 1] = p.y - box.top;
      }
      return {
        glow,
        ...stroke(glow),
        fade: Number(glow.parentElement?.getAttribute('opacity')),
        home,
        gap: (length * matrix.a) / POINTS,
        smoke: new Float32Array(POINTS * STRANDS * 5),
      };
    });
    line = stroke(root.querySelector('ellipse')!);
    // Smoke this close to where the rings fade out can't be seen.
    seenFrom = box.width * (parseFloat(getComputedStyle(root).getPropertyValue('--clear-to')) / 100 + 0.08);
  };

  const eachPoint = (visit: (smoke: Float32Array, at: number, x: number, y: number, strand: number) => void) => {
    for (const { home, smoke } of rings) {
      for (let s = 0; s < STRANDS; s++) {
        for (let i = 0; i < POINTS; i++) {
          const at = (s * POINTS + i) * 5;
          visit(smoke, at, home[i * 2] + smoke[at], home[i * 2 + 1] + smoke[at + 1], s);
        }
      }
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
    eachPoint((smoke, at, px, py, s) => {
      const along = Math.max(0, Math.min(moved, (px - from.x) * ux + (py - from.y) * uy));
      const ex = px - from.x - ux * along;
      const ey = py - from.y - uy * along;
      const far = Math.hypot(ex, ey);
      if (far > REACH) return;
      const pull = (1 - far / REACH) ** 2 * (0.75 + s * 0.12);
      const part = (40 + speed * 0.06) / (far + 8);
      smoke[at + 2] += (ux * speed * 0.3 + ex * part - smoke[at + 2]) * pull * 0.6;
      smoke[at + 3] += (uy * speed * 0.3 + ey * part - smoke[at + 3]) * pull * 0.6;
    });
    travelled += moved;
    if (travelled > 34) {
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
    }
  };

  const grab = (x: number, y: number) => {
    eachPoint((smoke, at, px, py, s) => {
      const far = Math.hypot(px - x, py - y);
      if (far > REACH * 1.6) return;
      const push = (1 - far / (REACH * 1.6)) * (170 + s * 35);
      smoke[at + 2] += ((px - x) / (far + 6)) * push;
      smoke[at + 3] += ((py - y) / (far + 6)) * push;
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spin = i % 2 ? 130 : -130;
      eddies.push({ x: x + Math.cos(a) * 44, y: y + Math.sin(a) * 44, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, spin, age: 0 });
    }
  };

  const move = (dt: number) => {
    eddies = eddies.filter((e) => e.age < 2.6).slice(-MAX_EDDIES);
    for (const e of eddies) {
      e.age += dt;
      e.x += e.vx * dt;
      e.y += (e.vy - 5) * dt;
    }
    const slow = Math.exp(-dt * 2.6);
    peak = 0;
    eachPoint((smoke, at, px, py, s) => {
      let vx = smoke[at + 2];
      let vy = smoke[at + 3];
      for (const e of eddies) {
        const size = 20 + e.age * 14;
        // Each strand feels the air a little to one side, so a line frays into threads.
        const rx = px - e.x + (s - 2) * 3.5;
        const ry = py - e.y + (s - 2) * 2.5;
        const q = (rx * rx + ry * ry) / (size * size);
        if (q > 7) continue;
        const turn = ((e.spin * Math.exp(-q / 2 - e.age * 1.3)) / size) * 1.6;
        vx -= ry * turn;
        vy += rx * turn;
      }
      const stirred = Math.min(1, smoke[at + 4] + Math.hypot(vx, vy) * dt * 0.035);
      smoke[at + 4] = stirred * Math.exp(-dt * 0.7);
      if (px > seenFrom) peak = Math.max(peak, smoke[at + 4]);
      const settle = Math.exp(-dt * (0.35 + 2.4 * (1 - stirred) ** 2));
      smoke[at] = (smoke[at] + vx * dt) * settle;
      smoke[at + 1] = (smoke[at + 1] + (vy - stirred * 7) * dt) * settle;
      smoke[at + 2] *= slow;
      smoke[at + 3] *= slow;
    });
  };

  const colourWaves = () => {
    const playing = waves.some((wave) => wave.playState === 'running');
    if (greeting && playing) return;
    greeting = false;
    if (peak > 0.02 && !playing) {
      for (const wave of waves) {
        wave.effect?.updateTiming({ iterations: Infinity });
        wave.currentTime = 0;
        wave.play();
      }
    } else if (peak <= 0.02 && playing) {
      for (const wave of waves) wave.cancel();
    }
  };

  const draw = () => {
    const strength = greeting ? 1 : Math.min(1, peak * 1.6);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const { glow, colour, width, fade, home, gap, smoke } of rings) {
      const lit = Number(getComputedStyle(glow).opacity) * strength;
      const calm = new Path2D();
      let joined = false;
      for (let i = 0; i < POINTS; i++) {
        const j = (i + 1) % POINTS;
        const a = i * 5;
        const b = j * 5;
        if (smoke[a + 4] < 0.02 && smoke[b + 4] < 0.02) {
          if (!joined) calm.moveTo(home[i * 2] + smoke[a], home[i * 2 + 1] + smoke[a + 1]);
          calm.lineTo(home[j * 2] + smoke[b], home[j * 2 + 1] + smoke[b + 1]);
          joined = true;
          continue;
        }
        joined = false;
        for (let s = 0; s < STRANDS; s++) {
          const p = (s * POINTS + i) * 5;
          const n = (s * POINTS + j) * 5;
          const x0 = home[i * 2] + smoke[p];
          const y0 = home[i * 2 + 1] + smoke[p + 1];
          const x1 = home[j * 2] + smoke[n];
          const y1 = home[j * 2 + 1] + smoke[n + 1];
          const stir = Math.min(1, smoke[p + 4] * 1.6);
          // The same smoke over a longer line is thinner.
          const thin = Math.min(1, gap / (Math.hypot(x1 - x0, y1 - y0) + 0.01)) ** 0.8;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          if (s === 0) {
            ctx.globalAlpha = fade * (1 - stir) * thin;
            ctx.strokeStyle = line.colour;
            ctx.lineWidth = line.width;
            ctx.stroke();
          }
          ctx.strokeStyle = colour;
          ctx.globalAlpha = fade * thin * ((s === 0 ? lit * (1 - stir) : 0) + stir * 0.34);
          ctx.lineWidth = (width / 2) * (1 + (s === 0 ? 1 - stir : 0));
          ctx.stroke();
          if (s % 2 === 0) {
            ctx.globalAlpha = fade * thin * stir * 0.07;
            ctx.lineWidth = 9;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = fade;
      ctx.strokeStyle = line.colour;
      ctx.lineWidth = line.width;
      ctx.stroke(calm);
      ctx.globalAlpha = fade * lit;
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.stroke(calm);
    }
  };

  const tick = (now: number) => {
    if (scale !== Math.min(devicePixelRatio, 2)) measure();
    // A frame's timestamp can be earlier than the event that woke the loop.
    move(Math.max(0, Math.min((now - last) / 1000, 0.033)));
    last = now;
    colourWaves();
    draw();
    const still = !greeting && !eddies.length && rings.every(({ smoke }) => smoke.every((v) => Math.abs(v) < 0.01));
    frame = still ? 0 : requestAnimationFrame(tick);
  };

  const wake = () => {
    if (frame || !onScreen || reduced.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const touch = (stir: typeof drag) => (event: PointerEvent) => {
    const box = root.getBoundingClientRect();
    const y = event.clientY - box.top;
    if (!onScreen || y > box.height + REACH) {
      pointer = undefined;
      return;
    }
    stir(event.clientX - box.left, y, event.timeStamp);
    wake();
  };

  measure();
  root.classList.add('live');
  root.parentElement.addEventListener('pointermove', touch(drag));
  root.parentElement.addEventListener('pointerdown', touch(grab));
  const redraw = () => {
    measure();
    wake();
  };
  new ResizeObserver(redraw).observe(root);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
  reduced.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    root.classList.toggle('live', !reduced.matches);
    redraw();
  });
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    cancelAnimationFrame(frame);
    frame = 0;
    wake();
  }).observe(root);
}
