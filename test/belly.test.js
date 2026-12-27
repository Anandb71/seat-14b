import test from 'node:test';
import assert from 'node:assert/strict';
import { Belly, down } from '../public/js/belly.js';
import { Director } from '../public/js/director.js';
import { CAST_IDS, CREW, FLIGHTS, flight } from '../public/js/cast.js';

/** A little random, but the same every time. */
function dice(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 - 0.5; }; }

/**
 * Somebody lies down, puts the phone on their belly, follows the crew a little late, and then breathes the way they like.
 * tips: how far the phone tips between empty and full, in degrees, and which way. own: seconds in and out when nobody leads.
 */
function lieDown({ who = 'murugan', n = 1, tips = 2, own = () => [3.4, 4.6], late = 0.7, placed = 16, base = [5, -4], step = 0, wobble = 0.06, stubborn = false, slide = 0, inHand = 0, putBack = 0, reply, long = 0, seed = 3, limit = 420 } = {}) {
  const f = flight(who, n);
  const lines = { ...f.lines, ...Object.fromEntries(Object.entries(CREW.lines).map(([k, l]) => [k, { ...l, clip: `crew/${k}` }])) };
  const log = [];
  const truth = []; // when this person really started to breathe in or out
  const rnd = dice(seed);
  let d;
  const belly = new Belly({ in: (t) => d.press(t), out: (t) => d.release(t) });
  d = new Director({ lines, plan: f.plan, jolt: f.jolt, fear: f.fear, belly, long, seconds: () => 2, on: { say: (clip, m) => log.push({ t: d.t, clip, line: m.line, phase: d.breath.phase, way }), hint: (h) => log.push({ t: d.t, hint: h }), stage: (s) => log.push({ t: d.t, stage: s }), ask: (o) => { if (o && reply) d.answer({ ...reply }, d.t); } } });
  d.begin(0);
  let full = 0;
  let way = 'out';
  let turned = 0;
  const led = []; // what the crew asked for, heard a little later
  let phase = 'rest';
  const sway = [0, 0, 0, 0];
  const round = (x) => (step ? Math.round(x / step) * step : x);
  for (let t = 0; t < limit && d.stage !== 'landed'; t += 1 / 60) {
    d.tick(t, 1 / 60);
    if (d.led && !belly.found && d.breath.phase !== phase) { phase = d.breath.phase; led.push([t + late, phase]); }
    const [i, o] = own(t);
    let next = way;
    if (belly.found || !d.led || stubborn) { if (t - turned > (way === 'in' ? i : o)) next = way === 'in' ? 'out' : 'in'; } else if (led.length && led[0][0] <= t) next = led.shift()[1];
    if (next !== way) { way = next; turned = t; if (belly.found) truth.push([t, way]); }
    const [ri, ro] = belly.found || !d.led || stubborn ? [i, o] : [3.5, 4.5];
    full = way === 'in' ? Math.min(1, full + 1 / 60 / ri) : Math.max(0, full - 1 / 60 / (ro * 0.8));
    let h = tips * (0.5 - 0.5 * Math.cos(Math.PI * full)) + wobble * Math.sin(t * 6.9);
    const hand = t < placed ? 25 * Math.sin(t * 2.2) : 0; // the phone is still in your hand
    const slid = slide * Math.max(0, t - placed); // slowly off to the side
    if (inHand) { // never put down: a hand that wanders a little in both directions
      for (const i of [0, 1]) { sway[i] += (rnd() * 40 - sway[i]) * 0.03; sway[i + 2] += (sway[i] - sway[i + 2]) * 0.05; }
      belly.feed(t, down(round(40 + sway[2] * inHand + rnd() * 0.1), round(5 + sway[3] * inHand + rnd() * 0.1)));
      continue;
    }
    if (putBack && t > putBack && t < putBack + 2) { belly.feed(t, down(30 * Math.sin(t * 4), 20)); continue; } // picked up, turned round, put back
    if (putBack && t > putBack) h *= -1;
    belly.feed(t, down(round(base[0] + h * 0.96 - slid * 0.28 + hand + rnd() * 0.05), round(base[1] + h * 0.28 + slid * 0.96 + hand + rnd() * 0.05)));
  }
  return { d, log, truth, belly, spoken: log.filter((l) => l.clip) };
}

test('the arrow down points through the back of a phone that lies flat, whichever way it is turned', () => {
  const near = (a, b) => a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < 1e-9, `${a} is not ${b}`));
  near(down(0, 0), [0, 0, -1]);
  near(down(90, 0), [0, -1, 0]);
  near(down(180, 0), [0, 0, 1]);
  near(down(0, -90), [-1, 0, 0]);
});

test('it learns which way is in, whichever way the phone lies, and every passenger falls asleep to your real breath', () => {
  for (const who of CAST_IDS) for (let n = 1; n <= FLIGHTS; n++) {
    const tips = (n % 2 ? 1 : -1) * 1.8;
    const { d, spoken, belly } = lieDown({ who, n, tips, reply: { line: 'kind' }, seed: n + 5 });
    const s = d.summary();
    assert.ok(belly.found, `${who} ${n}`);
    assert.equal(s.belly, true);
    assert.equal(s.passengerAsleep, true, `${who} ${n}`);
    assert.ok(Math.abs(s.paceEnd - 7.5) < 0.6, `${who} ${n}: ${s.paceEnd}`);
    for (const line of ['lie', 'put', 'close', 'in1', 'out1', 'in2', 'out2', 'found']) assert.equal(spoken.filter((x) => x.line === line).length, 1, line);
    assert.ok(!spoken.some((x) => x.line === 'wake'), 'nobody wakes you up');
  }
});

test('they breathe in when you breathe in, less than two seconds later', () => {
  for (const [tips, step] of [[1, 0.1], [-1, 0.1], [2.5, 0], [-6, 0.1]]) {
    const { d, truth } = lieDown({ tips, step, reply: { line: 'funny' } });
    const starts = truth.filter(([, w]) => w === 'in').map(([t]) => t);
    const theirs = d.breath.cycles.filter((c) => c.byHand).map((c) => c.at);
    assert.ok(theirs.length > 8);
    for (const t of theirs) assert.ok(starts.some((s) => t - s > -0.1 && t - s < 2), `${tips} degrees: a breath at ${t.toFixed(1)} that nobody took`);
  }
});

test('story lines still come on your breath out, and now it is a real one', () => {
  const { spoken, belly } = lieDown({ tips: -1.5, reply: { line: 'kind' } });
  assert.ok(belly.found);
  const from = spoken.findIndex((x) => x.line === 'found') + 1;
  const late = spoken.slice(from).filter((x) => x.line !== 'kind'); // an answer to you may come at once
  assert.ok(late.length > 6);
  for (const s of late) assert.equal(s.way, 'out', `${s.line} came while breathing in`);
});

test('somebody who starts out quick and slows down is measured honestly', () => {
  const { d } = lieDown({ own: (t) => (t < 70 ? [1.7, 2.4] : [3.6, 4.8]), reply: { line: 'honest' } });
  const s = d.summary();
  assert.ok(s.paceStart > 11.5 && s.paceStart < 16, `${s.paceStart}`);
  assert.ok(s.paceEnd > 6.4 && s.paceEnd < 8.2, `${s.paceEnd}`);
  assert.equal(s.passengerAsleep, true);
});

test('somebody who does not listen to the crew is felt all the same, by the shape of their breath', () => {
  for (const tips of [1.6, -1.6]) {
    const { d, belly, truth } = lieDown({ tips, stubborn: true, own: (t) => (t < 60 ? [1.5, 3.1] : [2.6, 4.6]), reply: { line: 'kind' } });
    assert.ok(belly.found);
    const ins = truth.filter(([, w]) => w === 'in').map(([t]) => t);
    for (const { at } of d.breath.cycles.filter((c) => c.byHand)) assert.ok(ins.some((t) => at - t > -0.1 && at - t < 2), `${tips}: in and out are swapped`);
    assert.equal(d.summary().passengerAsleep, true);
  }
});

test('a phone that slowly slides to the side is not mistaken for a breath', () => {
  for (const slide of [0.05, 0.12, -0.2]) for (const tips of [1.5, -1.2]) {
    const { d, belly, truth } = lieDown({ tips, slide, step: 0.1, reply: { line: 'kind' } });
    assert.ok(belly.found, `slides ${slide}, tips ${tips}`);
    const ins = truth.filter(([, w]) => w === 'in').map(([t]) => t).filter((t) => t < d.t - 8);
    const theirs = d.breath.cycles.filter((c) => c.byHand).map((c) => c.at);
    const missed = ins.slice(1).filter((t) => !theirs.some((x) => x - t > -0.1 && x - t < 2.2)).length;
    assert.ok(missed <= 1, `slides ${slide}, tips ${tips}: ${missed} of ${ins.length} breaths were missed`);
  }
});

test('a hand is not a belly', () => {
  let fooled = 0;
  for (const inHand of [0.5, 1, 2]) for (let seed = 1; seed <= 10; seed++) if (lieDown({ inHand, seed, limit: 60 }).belly.found) fooled++;
  assert.ok(fooled <= 3, `${fooled} of 30 hands were taken for a belly`);
});

test('picked up, turned round and put back: in is found again and not swapped', () => {
  for (const tips of [1.8, -1.8]) {
    const { d, truth, belly } = lieDown({ tips, putBack: 62, long: 170, own: () => [2.8, 4.8], reply: { line: 'kind' } });
    assert.ok(belly.sign, 'it knows again');
    const ins = truth.filter(([, w]) => w === 'in').map(([t]) => t);
    const theirs = d.breath.cycles.filter((c) => c.byHand && c.at > 95).map((c) => c.at);
    assert.ok(theirs.length > 5, `${theirs.length}`);
    for (const t of theirs) assert.ok(ins.some((x) => t - x > -0.1 && t - x < 2), `tips ${tips}: swapped at ${t.toFixed(1)}`);
  }
});

test('a phone on a table feels nothing, and the flight goes on as one you only listen to', () => {
  const { d, spoken, log } = lieDown({ tips: 0, wobble: 0.01 });
  assert.equal(d.summary().belly, false);
  assert.equal(d.summary().listened, true);
  assert.equal(d.summary().paceStart, null, 'and nobody makes up a number');
  assert.ok(spoken.some((x) => x.line === 'lost'));
  assert.ok(log.some((x) => x.hint === 'lost'));
  assert.equal(d.stage, 'landed');
  assert.equal(d.summary().passengerAsleep, true);
});

test('a phone that never lies still does not hold up the flight', () => {
  const { d, spoken } = lieDown({ placed: 1e9 });
  assert.equal(d.stage, 'landed');
  assert.ok(spoken.find((x) => x.line === 'in1').t < 45);
  assert.equal(d.summary().belly, false);
});

test('your breath is drawn on the stub, in is up', () => {
  const { belly, truth } = lieDown({ tips: -2, reply: { line: 'kind' } });
  assert.ok(belly.curve.length > 200);
  const at = (t) => belly.curve.reduce((a, b) => (Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a))[1];
  const outs = truth.filter(([, w]) => w === 'out').map(([t]) => t).slice(1, 8);
  for (const t of outs) assert.ok(at(t + 0.3) > at(t + 4), 'full is higher than empty');
});
