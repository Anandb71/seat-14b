import test from 'node:test';
import assert from 'node:assert/strict';
import { Director, moodFor, START_FEAR } from '../public/js/director.js';
import { CAST_IDS, FLIGHTS, clipList, flight } from '../public/js/cast.js';

/** Fly a whole flight in fake time. pilot(t, d, state) returns true while the user is holding. */
function fly({ who = 'murugan', n = 1, pilot, listen = false, limit = 400, onAsk, seconds = () => 2.2, fear, long }) {
  const log = [];
  let ask = false;
  const f = flight(who, n);
  const d = new Director({
    lines: f.lines,
    plan: f.plan,
    seconds,
    listen,
    fear: fear ?? f.fear,
    long,
    on: {
      say: (clip, m) => log.push({ t: d.t, clip, line: m.line, phase: d.breath.phase, stage: d.stage, fear: d.fear }),
      stage: (s) => log.push({ t: d.t, stage: s, event: 'stage' }),
      ask: (open) => { ask = open; if (open) onAsk?.(d, d.t); },
      bump: () => log.push({ t: d.t, event: 'bump' }),
      hint: (h) => log.push({ t: d.t, event: 'hint', h }),
      guide: () => log.push({ t: d.t, event: 'guide' }),
    },
  });
  d.begin(0);
  let holding = false;
  const dt = 1 / 30;
  for (let t = 0; t < limit && d.stage !== 'landed'; t += dt) {
    d.tick(t, dt);
    const want = pilot ? pilot(t, d, ask) : false;
    if (want && !holding) d.press(t);
    if (!want && holding) d.release(t);
    holding = want;
  }
  return { d, log, f, spoken: log.filter((l) => l.clip) };
}

const rhythm = (inS, outS, from = 9) => (t, d, ask) => t > from && !ask && (t - from) % (inS + outS) < inS;

test('a steady breather gets every passenger to sleep on every flight, in under two minutes', () => {
  for (const who of CAST_IDS) {
    for (let n = 1; n <= FLIGHTS; n++) {
      const { d, spoken, f } = fly({ who, n, pilot: rhythm(3.5, 4.5), onAsk: (d, t) => d.answer({ line: 'kind' }, t) });
      const s = d.summary();
      assert.equal(d.stage, 'landed');
      assert.equal(s.passengerAsleep, true, `${who} flight ${n}`);
      assert.ok(s.seconds < 120, `${who} flight ${n} took ${s.seconds}s`);
      const lines = spoken.map((x) => x.line);
      for (const must of ['open', 'pride', 'copy', ...f.plan.filter((l) => l !== 'answer' && l !== 'last'), 'kind', 'laterKind', 'wake']) assert.ok(lines.includes(must), `${who} flight ${n} never said ${must}`);
    }
  }
});

test('the one rule: story lines are only spoken on your breath out', () => {
  const { spoken } = fly({ pilot: rhythm(3.6, 4.4), onAsk: (d, t) => d.answer({ line: 'funny' }, t) });
  const intro = new Set(['open', 'pride', 'copy', 'wake']);
  for (const s of spoken) if (!intro.has(s.line)) assert.equal(s.phase, 'out', `${s.line} was spoken during "${s.phase}"`);
});

test('the voice comes down: panic first, a whisper at the end', () => {
  const { spoken } = fly({ pilot: rhythm(3.5, 5), onAsk: (d, t) => d.answer({ line: 'honest' }, t) });
  const mood = Object.fromEntries(spoken.filter((s) => s.clip.includes('.')).map((s) => s.clip.split('.')));
  assert.equal(mood.job, 'shaky');
  assert.equal(mood.story3, 'hush');
  const f = spoken.map((s) => s.fear);
  assert.ok(f[0] > 85 && f.at(-1) === 0);
});

test('rushed breathing keeps the passenger awake and earns a gentle word, never a failure screen', () => {
  const { d, spoken, log } = fly({ pilot: rhythm(1.1, 1.4), onAsk: (d, t) => d.hush(t) });
  const lines = spoken.map((s) => s.line);
  assert.ok(lines.includes('fast1') && lines.includes('fast2'));
  assert.ok(log.some((l) => l.event === 'guide'));
  assert.equal(d.summary().passengerAsleep, false);
  assert.equal(d.stage, 'landed');
  assert.ok(lines.includes('rest'));
});

test('someone who never touches anything still gets the whole flight', () => {
  const { d, spoken, log } = fly({ pilot: null });
  assert.equal(d.stage, 'landed');
  assert.ok(spoken.some((s) => s.line === 'idle'));
  assert.ok(log.some((l) => l.h === 'listen'));
  const s = d.summary();
  assert.equal(s.listened, true);
});

test('listen mode breathes along by itself and lands calmly', () => {
  const { d } = fly({ listen: true });
  assert.equal(d.summary().passengerAsleep, true);
  assert.ok(d.summary().seconds < 130);
});

test('holding for too long is let go for you', () => {
  const { spoken, d } = fly({ pilot: (t) => t > 9 && t < 30, limit: 40 });
  assert.ok(spoken.some((s) => s.line === 'long'));
  assert.ok(d.breath.inFor <= 6.2);
});

test('silence is a fine answer', () => {
  const { spoken, d } = fly({ pilot: (t, d, ask) => t > 9 && (t - 9) % 8 < 3.5 });
  assert.ok(spoken.some((s) => s.line === 'quiet'));
  assert.equal(d.stage, 'landed');
});

test('a slow live answer falls back to a recorded one instead of dead air', () => {
  const { spoken } = fly({ pilot: rhythm(3.5, 4.5), onAsk: (d, t) => d.answer({ fallback: 'honest', ready: false }, t) });
  const lines = spoken.map((s) => s.line);
  assert.ok(lines.includes('hm'));
  assert.ok(lines.includes('honest'));
});

test('a ready live answer is spoken, and comes back as the last thing said', () => {
  const live = { fallback: 'honest', ready: true, seconds: 2, callback: { seconds: 2, id: 'cb' } };
  const { log, spoken } = fly({ pilot: rhythm(3.5, 4.5), onAsk: (d, t) => d.answer(live, t) });
  assert.equal(spoken.filter((s) => s.clip === 'live').length, 2);
  assert.ok(log.length);
});

test('on later flights they remember what you said, live if it is ready and recorded if it is not', () => {
  const memory = { seconds: 2, text: 'x' };
  const base = { n: 2, pilot: rhythm(3.5, 4.5) };
  const a = fly({ ...base, onAsk: (d, t) => { d.memory = memory; d.answer({ line: 'funny' }, t); } });
  assert.equal(a.spoken.filter((s) => s.clip === 'live').length, 1);
  const b = fly({ ...base, onAsk: (d, t) => d.answer({ line: 'funny' }, t) });
  assert.ok(b.spoken.some((s) => s.line === 'memory'));
});

test('fear never leaves its range and moods follow it', () => {
  assert.equal(moodFor(START_FEAR), 'shaky');
  assert.equal(moodFor(35), 'plain');
  assert.equal(moodFor(5), 'hush');
  const { d } = fly({ pilot: rhythm(0.8, 0.9), onAsk: (d, t) => d.hush(t) });
  for (const h of d.history) assert.ok(h.fear >= 0 && h.fear <= 92);
});

test('a five minute flight lasts five minutes and keeps counting your breaths after they fall asleep', () => {
  const { d, spoken } = fly({ long: 300, pilot: rhythm(3.8, 5), onAsk: (d, t) => d.answer({ line: 'kind' }, t) });
  const s = d.summary();
  assert.equal(s.passengerAsleep, true);
  assert.ok(s.seconds >= 300 && s.seconds < 304, `${s.seconds}s`);
  assert.ok(s.breaths > 28, `${s.breaths} breaths`);
  assert.ok(spoken.some((x) => x.stage === 'asleep' && x.clip.endsWith('.hush')), 'they mumble a little in their sleep');
});

test('every line the director can ask for exists, whatever the answer was', () => {
  for (const who of CAST_IDS) {
    for (let n = 1; n <= FLIGHTS; n++) {
      const files = new Set(clipList(who).map((c) => c.file));
      for (const line of ['kind', 'funny', 'honest', 'rude', 'alarm', 'what']) {
        const { spoken } = fly({ who, n, pilot: rhythm(3.5, 4.5), onAsk: (d, t) => d.answer({ line }, t) });
        for (const s of spoken) assert.ok(files.has(s.clip), `${who} flight ${n} has no clip called ${s.clip}`);
      }
    }
  }
});
