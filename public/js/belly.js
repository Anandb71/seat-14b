// Feels your breath through a phone that lies on your belly. When you breathe in, the belly rises and the phone tips
// by a degree or two. Pure logic: it is told the time and which way is down, and says when a breath in or out begins.
//
// Nobody knows in advance which way your phone will tip, so for the first two breaths somebody else sets the pace
// (see director.js). Whatever the phone does while you are asked to breathe in, is in. And if you would rather breathe
// at your own pace, the shape of a breath tells: in is quicker than out and the pause after it.

// These numbers were chosen on recordings of sleeping and resting people, see docs/BELLY.md.
const FAST = 0.15; // seconds. Two of these in a row take away shaky hands, heartbeats and the voice from the speaker
const KEEP = 22; // seconds of tilt to look back on
const LATELY = 13; // the last seconds, which tell how deep the breaths are now
const LEAST = 0.18; // degrees. Less than this between empty and full is a table, not a belly
const TURNED = 0.13; // this share of a breath back from the far point means it has turned
const HOLD = 0.9; // seconds. Nobody turns around faster than this, so it was only a wiggle
const DEG = 180 / Math.PI;

/** Which way is down, seen from the phone, as an arrow of length one. beta and gamma as browsers report them, in degrees. */
export function down(beta, gamma) {
  const b = beta / DEG;
  const g = gamma / DEG;
  return [Math.cos(b) * Math.sin(g), -Math.sin(b), -Math.cos(b) * Math.cos(g)];
}

const apart = (p, q) => Math.hypot(p[1] - q[1], p[2] - q[2], p[3] - q[3]) * DEG;

export class Belly {
  /** on: { in(t), out(t) }, told once somebody has set found, because then we know which way is in */
  constructor(on = {}) {
    this.on = on;
    this.found = false;
    this.past = []; // [t, x, y, z] ten times a second
    this.axis = null; // the way the phone tips
    this.sign = 0; // 1 or -1 once we know which way along it is in
    this.curve = []; // your breath, five times a second, for the stub: [t, degrees above the middle]
    this.way = 0; // which way it is going now
    this.size = 0; // degrees from empty to full
    this.turns = []; // [t, way] where it turned, within the last seconds
  }

  /** One reading: the time in seconds and which way is down. */
  feed(t, v) {
    if (t <= this.t) return;
    const dt = t - (this.t ?? t - 0.016);
    if (!this.a || dt > 1.5) this.a = this.b = v; // the first reading, or the first after a long gap
    const k = 1 - Math.exp(-Math.min(dt, 0.3) / FAST);
    this.a = this.a.map((x, i) => x + (v[i] - x) * k);
    this.b = this.b.map((x, i) => x + (this.a[i] - x) * k);
    this.t = t;
    const last = this.past.at(-1);
    if (last && t - last[0] < 0.1) return;
    const p = [t, ...this.b];
    if (last && apart(p, last) / (t - last[0]) > 14) { this.moved = t; this.past = []; this.way = 0; } // somebody moved the phone
    this.past.push(p);
    while (this.past[0][0] < t - KEEP) this.past.shift();
    if (this.past.length > 8) this.look(t);
  }

  /** Has it been lying still for a moment? */
  still() {
    return this.past.length > 0 && this.t - this.past[0][0] > 1.2;
  }

  /** Forget how it got here. */
  begin() {
    this.past = this.past.slice(-3);
    this.way = 0;
  }

  look(t) {
    this.findAxis();
    if (!this.axis) return;
    const h = this.heights();
    const lately = h.filter((x) => x[0] > t - LATELY).map((x) => x[1]);
    this.size = part(lately, 0.95) - part(lately, 0.05);
    if (this.found && t - (this.curve.at(-1)?.[0] ?? -1) >= 0.2) this.curve.push([t, h.at(-1)[1] * this.sign]);
    // walk through the last seconds and mark every place where it went back by more than a step
    const step = Math.max(LEAST, this.size * TURNED);
    const flat = step * 0.4; // people pause between breaths, and the next one begins when the pause is over
    let way = 0;
    let low = h[0];
    let high = h[0];
    const turns = [];
    for (const p of h) {
      if (p[1] > high[1] - flat) high = [p[0], Math.max(p[1], high[1])];
      if (p[1] < low[1] + flat) low = [p[0], Math.min(p[1], low[1])];
      if (way >= 0 && p[1] < high[1] - step) { turns.push([high[0], -1, high[1]]); way = -1; low = p; }
      else if (way <= 0 && p[1] > low[1] + step) { turns.push([low[0], 1, low[1]]); way = 1; high = p; }
    }
    this.turns = turns;
    if (way === this.way || t - this.since < HOLD) return;
    this.way = way;
    this.since = t;
    if (way && this.found) (way === this.sign ? this.on.in : this.on.out)?.(t);
  }

  heights() {
    const { axis: u, mean: m } = this;
    return this.past.map((p) => [p[0], ((p[1] - m[0]) * u[0] + (p[2] - m[1]) * u[1] + (p[3] - m[2]) * u[2]) * DEG]);
  }

  /** The direction in which the tilt has moved to and fro the most. A phone that slowly slides off a blanket only moves fro. */
  findAxis() {
    const n = this.past.length;
    const m = [0, 0, 0, 0]; // the middle of time, x, y and z
    for (const p of this.past) for (let i = 0; i < 4; i++) m[i] += p[i] / n;
    const slide = [0, 0, 0];
    let long = 0;
    for (const p of this.past) { long += (p[0] - m[0]) ** 2; for (let i = 0; i < 3; i++) slide[i] += (p[0] - m[0]) * (p[i + 1] - m[i + 1]); }
    const c = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const p of this.past) {
      const r = slide.map((s, i) => p[i + 1] - m[i + 1] - (s / long) * (p[0] - m[0]));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[i][j] += r[i] * r[j];
    }
    let u = this.axis || [0.31, 0.9, 0.17];
    for (let k = 0; k < 15; k++) {
      const w = c.map((row) => row[0] * u[0] + row[1] * u[1] + row[2] * u[2]);
      const size = Math.hypot(...w);
      if (size < 1e-12) return;
      u = w.map((x) => x / size);
    }
    if (this.axis && u[0] * this.axis[0] + u[1] * this.axis[1] + u[2] * this.axis[2] < 0) u = u.map((x) => -x); // never let it flip over
    this.axis = u;
    this.mean = m.slice(1);
  }

  /**
   * Which way is in? asked: [[t, 'in' | 'out'], ...] is when you were asked to breathe in and out.
   * People follow a little late, so several delays are tried. Returns how sure we are, from 0 to 1, and remembers the answer.
   */
  learn(asked, until = this.t) {
    if (!this.axis || this.size < LEAST) return 0;
    const h = this.heights().filter(([t]) => t >= asked[0][0] && t <= until);
    if (h.length < 20) return 0;
    const lungs = (t) => { // how full the lungs of somebody who does as asked would be, from 0 to 1
      let full = 0;
      for (let i = 0; i < asked.length && asked[i][0] <= t; i++) {
        const [from, way] = asked[i];
        const to = Math.min(t, asked[i + 1]?.[0] ?? t);
        const long = (asked[i + 1]?.[0] ?? from + 4) - from;
        const s = 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, (to - from) / long));
        full = way === 'in' ? s : 1 - s;
      }
      return full;
    };
    let best = 0;
    for (let late = 0; late <= 1.5; late += 0.25) {
      const r = alike(h.map((x) => x[1]), h.map((x) => lungs(x[0] - late)));
      if (Math.abs(r) > Math.abs(best)) best = r;
    }
    let sure = Math.abs(best);
    this.sign = best < 0 ? -1 : 1;
    const shape = this.shape();
    if (sure < 0.6 && Math.max(shape, 1 / shape) > 1.25) { sure = 0.65; this.sign = shape > 1 ? 1 : -1; }
    this.way = 0; // so that whatever it is doing right now is told once
    return sure;
  }

  /** How much quicker the way up is than the way down with the pause after it. Above 1 means that up is in. */
  shape() {
    const long = { up: [], down: [] };
    this.turns.slice(1).forEach(([t], i) => long[this.turns[i][1] > 0 ? 'up' : 'down'].push(t - this.turns[i][0]));
    if (long.up.length < 2 || long.down.length < 2) return 1; // too little to go by
    const h = this.heights().map((x) => x[1]);
    const half = (part(h, 0.05) + part(h, 0.95)) / 2;
    const full = h.filter((x) => x > half).length / h.length; // people rest when they are empty, not when they are full
    return Math.sqrt(((1 - full) / full) * (part(long.down, 0.5) / part(long.up, 0.5)));
  }
}

const part = (list, share) => [...list].sort((a, b) => a - b)[Math.floor(list.length * share)];

/** How alike two curves are, from -1 to 1. */
function alike(a, b) {
  const mean = (x) => x.reduce((s, v) => s + v, 0) / x.length;
  const [p, q] = [mean(a), mean(b)];
  let ab = 0;
  let aa = 0;
  let bb = 0;
  for (let i = 0; i < a.length; i++) { ab += (a[i] - p) * (b[i] - q); aa += (a[i] - p) ** 2; bb += (b[i] - q) ** 2; }
  return ab / Math.sqrt(aa * bb || 1);
}
