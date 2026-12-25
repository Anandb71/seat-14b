// Ink: a tiny pen. Every line in the app is drawn by this file, so the whole picture can tremble or settle.
// nerve 0 is a steady hand, nerve 1 is a shaking one.

const TAU = Math.PI * 2;

function hash(n) {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

// asked for a hundred thousand times a second, so the random numbers are made once
const SIZE = 8192;
const TABLE = Float64Array.from({ length: SIZE }, (_, i) => hash(i) * 2 - 1);

function noise1(x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return TABLE[i & (SIZE - 1)] * (1 - u) + TABLE[(i + 1) & (SIZE - 1)] * u;
}

const far = (x, y) => Math.sqrt(x * x + y * y); // Math.hypot is careful, and much slower

/** Catmull Rom through the points, sampled about every `step` units. */
export function spline(pts, closed = false, step = 7) {
  const n = pts.length;
  if (n < 2) return pts.slice();
  const out = [];
  const at = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const len = far(p2[0] - p1[0], p2[1] - p1[1]);
    const k = Math.max(2, Math.ceil(len / step));
    for (let j = 0; j < k; j++) {
      const t = j / k;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (p2[0] - p0[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (p2[1] - p0[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * t3),
      ]);
    }
  }
  if (!closed) out.push(pts[n - 1].slice());
  return out;
}

export class Pen {
  constructor(ctx) {
    this.ctx = ctx;
    this.nerve = 0;
    this.boil = 0; // changes a few times a second, gives the line its life
    this.id = 0;
    this.ink = '#17130f';
  }

  begin(nerve, boil) {
    this.nerve = nerve;
    this.boil = boil;
    this.id = 0;
  }

  wobble(p, amp, freq, seed) {
    const n = p.length;
    const out = new Array(n);
    let s = 0;
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)];
      const b = p[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = far(dx, dy) || 1;
      if (i) s += far(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      const o = noise1(s * freq + seed * 13.7) * amp + noise1(s * freq * 3.1 + seed * 5.3) * amp * 0.45;
      out[i] = [p[i][0] - (dy / l) * o, p[i][1] + (dx / l) * o];
    }
    return out;
  }

  /** One pen stroke with a swelling, tapering width. */
  line(pts, w = 3, o = {}) {
    const { ctx } = this;
    const seed = ++this.id + this.boil * 101;
    const calm = o.steady ? 0.35 : 1;
    const amp = (0.55 + this.nerve * 2.9) * calm * (o.amp ?? 1);
    let p = o.raw ? pts : spline(pts, o.closed, o.step ?? 7);
    if (o.closed) p = p.concat([p[0], p[1]]);
    p = this.wobble(p, amp, 0.018 + this.nerve * 0.03, seed);
    const n = p.length;
    const L = [];
    const R = [];
    const taper = o.taper ?? 0.75;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const a = p[Math.max(0, i - 1)];
      const b = p[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const l = far(dx, dy) || 1;
      const env = o.closed ? 1 : 1 - taper + taper * Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, t))), 0.55);
      const h = (w / 2) * env * (1 + noise1(i * 0.21 + seed * 3.3) * 0.28);
      L.push([p[i][0] - (dy / l) * h, p[i][1] + (dx / l) * h]);
      R.push([p[i][0] + (dy / l) * h, p[i][1] - (dx / l) * h]);
    }
    ctx.fillStyle = o.color || this.ink;
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
    ctx.fill();
  }

  /** Closed shape as a path, wobbling a little less than the line on top of it. */
  path(pts, o = {}) {
    const seed = ++this.id + this.boil * 53;
    const amp = (0.4 + this.nerve * 1.6) * (o.amp ?? 1);
    const p = this.wobble(o.raw ? pts : spline(pts, true, 9), amp, 0.02, seed);
    const c = this.ctx;
    c.beginPath();
    c.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
    c.closePath();
  }

  wash(pts, color, o = {}) {
    const c = this.ctx;
    c.save();
    if (o.shift) c.translate(o.shift[0], o.shift[1]);
    this.path(pts, o);
    c.globalAlpha *= o.alpha ?? 1;
    c.fillStyle = color;
    c.fill();
    c.restore();
  }

  /** Parallel strokes inside a shape. density 0 to 1. This is the fear in the picture. */
  hatch(pts, o = {}) {
    const { angle = -0.9, gap = 14, w = 1.6, density = 1, color, cross = false, len = 1 } = o;
    if (density <= 0.02) return;
    const c = this.ctx;
    c.save();
    this.path(pts, o);
    c.clip();
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const r = far(x1 - x0, y1 - y0) / 2 + 10;
    const g = gap / Math.sqrt(density);
    const dir = [Math.cos(angle), Math.sin(angle)];
    const nor = [-dir[1], dir[0]];
    for (let d = -r, k = 0; d < r; d += g, k++) {
      const j = hash(k * 7.7 + (o.seed || 1)) - 0.5;
      const off = d + j * g * 0.5;
      const a = -r + hash(k * 3.1 + 2 + (o.seed || 1)) * r * (1 - len);
      const b = r - hash(k * 5.9 + 4 + (o.seed || 1)) * r * (1 - len);
      const m = 5;
      const line = [];
      for (let i = 0; i <= m; i++) {
        const t = a + ((b - a) * i) / m;
        line.push([cx + dir[0] * t + nor[0] * off, cy + dir[1] * t + nor[1] * off]);
      }
      this.line(line, w, { color, step: 26, taper: 0.6 });
    }
    c.restore();
    if (cross) this.hatch(pts, { ...o, angle: angle + 1.25, density: density * 0.7, cross: false, seed: (o.seed || 1) + 9 });
  }

  dot(x, y, r, color) {
    const c = this.ctx;
    const s = ++this.id + this.boil * 17;
    c.fillStyle = color || this.ink;
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * TAU;
      const rr = r * (1 + noise1(i * 0.9 + s) * 0.09);
      c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.fill();
  }
}

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (t) => t * t * (3 - 2 * t);
export function mixColor(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(',')})`;
}
export { noise1, hash };
