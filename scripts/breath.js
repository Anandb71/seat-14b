// How well does belly.js notice breaths in real recordings? See docs/BELLY.md for where to get some.
//
//   node scripts/breath.js folder
//
// The folder holds CSV files with the columns t (seconds) and ax, ay, az (acceleration with gravity, any unit), about 50 a second.
// The yardstick is the same tilt looked at afterwards: smoothed forwards and backwards, so without any delay, when the
// whole curve can be seen. The detector gets what a browser would give it, two angles in steps of 0.1 degree, one by one.

import fs from 'node:fs';
import path from 'node:path';
import { Belly, down } from '../public/js/belly.js';

const DEG = 180 / Math.PI;
const median = (a) => (a.length ? [...a].sort((p, q) => p - q)[a.length >> 1] : NaN);
const steps = (x) => Math.round(x * 10) / 10;

function load(file) {
  const [head, ...rows] = fs.readFileSync(file, 'utf8').trim().split('\n');
  const names = head.trim().split(',');
  return rows.map((r) => {
    const v = Object.fromEntries(r.split(',').map((x, i) => [names[i], Number(x)]));
    const g = Math.hypot(v.ax, v.ay, v.az);
    return { t: v.t, d: [-v.ax / g, -v.ay / g, -v.az / g] };
  });
}

/** The arrow down as the two angles a browser reports. */
function angles([x, y, z]) {
  const b = Math.asin(Math.max(-1, Math.min(1, -y))) * DEG;
  return z <= 0 ? [b, Math.atan2(x, -z) * DEG] : [180 - b, Math.atan2(-x, z) * DEG];
}

const once = (x, k) => { let s = x[0]; return x.map((v) => (s += (v - s) * k)); };
const smooth = (x, seconds, dt) => { let y = x; for (let i = 0; i < 2; i++) y = once(once(y, dt / seconds).reverse(), dt / seconds).reverse(); return y; };

/** Main direction of the tilt without its slow drift, and every place where a breath begins or ends. */
function afterwards(rows) {
  const dt = (rows.at(-1).t - rows[0].t) / (rows.length - 1);
  const part = [0, 1, 2].map((i) => { const x = smooth(rows.map((r) => r.d[i]), 0.12, dt); const slow = smooth(x, 9, dt); return x.map((v, k) => (v - slow[k]) * DEG); });
  const c = part.map((p) => part.map((q) => p.reduce((s, x, k) => s + x * q[k], 0)));
  let u = [0.3, 0.9, 0.2];
  for (let k = 0; k < 60; k++) { const w = c.map((r) => r[0] * u[0] + r[1] * u[1] + r[2] * u[2]); const l = Math.hypot(...w); u = w.map((x) => x / l); }
  const h = rows.map((_, k) => part[0][k] * u[0] + part[1][k] * u[1] + part[2][k] * u[2]);
  const sorted = [...h].sort((a, b) => a - b);
  const size = sorted[Math.floor(h.length * 0.95)] - sorted[Math.floor(h.length * 0.05)];
  const step = Math.max(0.12, size * 0.28);
  const turns = [];
  let way = 0;
  let lo = 0;
  let hi = 0;
  h.forEach((x, i) => {
    if (x > h[hi]) hi = i;
    if (x < h[lo]) lo = i;
    if (way >= 0 && x < h[hi] - step) { turns.push([hi, -1]); way = -1; lo = i; } else if (way <= 0 && x > h[lo] + step) { turns.push([lo, 1]); way = 1; hi = i; }
  });
  // people pause, and the next breath begins when the curve leaves the pause for good
  return { u, size, turns: turns.map(([at, w], k) => {
    const end = turns[k + 1]?.[0] ?? h.length - 1;
    const swing = Math.abs(h[end] - h[at]) || 1;
    let last = at;
    for (let i = at; i <= end; i++) { const gone = (h[i] - h[at]) * w; if (gone < swing * 0.06) last = i; if (gone > swing * 0.4) break; }
    return [rows[last].t, w];
  }) };
}

function live(rows) {
  const belly = new Belly();
  const events = [];
  let way = 0;
  for (const { t, d } of rows) {
    belly.feed(t, down(...angles(d).map(steps)));
    if (belly.way !== way) { way = belly.way; if (way) events.push([t, way, belly.axis]); }
  }
  return events;
}

const folder = process.argv[2];
if (!folder) { console.log('Say where the recordings are: node scripts/breath.js folder'); process.exit(1); }
const all = { real: 0, found: 0, extra: 0, minutes: 0, late: [] };
for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.csv')).sort()) {
  const whole = load(path.join(folder, file));
  const rows = whole.filter((r) => r.t > whole[0].t + 8 && r.t < whole.at(-1).t - 7); // at both ends somebody is moving the phone
  const { u, size, turns } = afterwards(rows);
  const from = rows[0].t + 6;
  const to = rows.at(-1).t - 3;
  const real = turns.filter(([t]) => t > from && t < to);
  const events = live(rows).filter(([t]) => t > from && t < to + 2);
  const used = new Set();
  const late = [];
  for (const [t, w] of real) {
    const i = events.findIndex(([x, y, v], k) => !used.has(k) && y * Math.sign(v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) === w && x > t - 0.25 && x < t + 2.2);
    if (i >= 0) { used.add(i); late.push(events[i][0] - t); }
  }
  const minutes = (to - from) / 60;
  all.real += real.length; all.found += used.size; all.extra += events.length - used.size; all.minutes += minutes; all.late.push(...late);
  console.log(`${file.padEnd(38)} tips ${size.toFixed(1)} degrees, noticed ${used.size} of ${real.length} turns, ${median(late).toFixed(2)} s late, ${((events.length - used.size) / minutes).toFixed(1)} false alarms a minute`);
}
console.log(`\nTogether: ${all.found} of ${all.real} turns noticed (${((100 * all.found) / all.real).toFixed(1)}%), ${median(all.late).toFixed(2)} s late, ${(all.extra / all.minutes).toFixed(1)} false alarms a minute.`);
