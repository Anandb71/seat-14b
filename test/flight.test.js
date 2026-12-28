import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { atTheGate, Director, moodFor, onlyOne, START_FEAR } from '../public/js/director.js';
import { CAST_IDS, FLIGHTS, clipList, flight } from '../public/js/cast.js';
import { Descent } from '../public/js/breath.js';

/** Fly a whole flight in fake time. pilot(t, d, state) returns true while the user is holding. */
function fly({ who = 'murugan', n = 1, pilot, listen = false, limit = 400, onAsk, seconds = () => 2.2, fear, long, short, onTime, winded, did, goes, soon, hello, gate, begun, once }) {
  const log = [];
  let ask = false;
  const f = flight(who, n);
  const story = once ? onlyOne(f.plan) : f.plan;
  const d = new Director({
    lines: f.lines,
    plan: atTheGate(begun ? story.slice(2) : story, gate), jolt: f.jolt,
    seconds,
    listen,
    fear: fear ?? f.fear,
    long,
    short,
    winded,
    did,
    goes,
    soon,
    hello,
    on: {
      say: (clip, m) => log.push({ t: d.t, clip, line: m.line, phase: d.breath.phase, stage: d.stage, fear: d.fear }),
      stage: (s) => log.push({ t: d.t, stage: s, event: 'stage' }),
      ask: (open) => { ask = open; log.push({ t: d.t, event: 'ask', open }); if (open) onAsk?.(d, d.t); },
      bump: () => log.push({ t: d.t, event: 'bump' }),
      hint: (h) => log.push({ t: d.t, event: 'hint', h }),
    },
  });
  d.begin(0);
  let holding = false;
  const dt = 1 / 30;
  for (let t = 0; t < limit && d.stage !== 'landed'; t += dt) {
    d.tick(t, dt);
    onTime?.(d, t);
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
      for (const must of ['open', 'pride', 'copy', ...f.plan.filter((l) => !/^answer/.test(l) && l !== 'last'), 'kind', 'laterKind', 'wake']) assert.ok(lines.includes(must), `${who} flight ${n} never said ${must}`);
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

test('someone who breathes well on their first flight hears all three performances, in order', () => {
  for (const who of CAST_IDS) for (const line of ['kind', 'funny', 'honest']) {
    const { d } = fly({ who, pilot: rhythm(3.5, 4.5), onAsk: (d, t) => d.answer({ line }, t) });
    const moods = d.summary().spoken.map((x) => x.mood);
    assert.deepEqual([...new Set(moods)], ['shaky', 'plain', 'hush'], `${who} ${line}: ${moods}`);
  }
});

test('an answer that was written is never lost: a slow voice gets a few seconds more, and without one you read it', () => {
  const words = { text: 'Potholes? My bus knows them all.', by: 'Gemma 4', seconds: 3 };
  const land = (late) => {
    const said = [];
    let asked = 0;
    const { d } = fly({
      pilot: rhythm(3.5, 4.5),
      onAsk: (d, t) => { if (asked++) return; const r = { fallback: 'honest', ready: false }; said.push([t, r]); d.answer(r, t); },
      onTime: (d, t) => { const [[at, r] = []] = said; if (!r) return; if (t > at + 5.5) r.words ??= words; if (t > at + late && !r.ready) Object.assign(r, words, { ready: true, buffer: 'his voice' }); },
    });
    return { d, r: said[0][1], at: said[0][0] };
  };
  for (const [late, voice] of [[8, true], [99, false]]) {
    const { d, r } = land(late);
    assert.equal(d.stage, 'landed');
    assert.equal(r.text, words.text);
    assert.equal(Boolean(r.buffer), voice, voice ? 'the voice came after eight seconds, and it was worth waiting for' : 'no voice at all');
  }
});

test('whoever answers in the middle of a breath gets the credit for it, but it is not part of their pace', () => {
  const { d } = fly({ pilot: rhythm(2.6, 3.2), onAsk: (d, t) => d.answer({ line: 'kind' }, t) });
  const s = d.summary();
  assert.ok(d.breath.cycles.some((c) => c.answered), 'they did answer during a breath');
  assert.ok(s.cycles.length < d.breath.cycles.length && s.cycles.every((c) => c.total < 7), 'and the pause is no slow breath');
  const run = fly({ winded: true, did: true, hello: ['open', 'ran', 'slow'], pilot: (t) => t > 5 && (t - 5) % 2.9 < 1.3, onAsk: (d, t) => d.answer({ line: 'kind' }, t) });
  assert.ok(run.d.descent.now < 4, `after a workout the water does not slow down because somebody was typing: ${run.d.descent.now}`);
});

test('a tapped answer is answered on the very next breath out', () => {
  let tapped;
  const { log } = fly({ pilot: rhythm(3.5, 4.5), onAsk: (d, t) => { tapped = t; d.answer({ line: 'kind' }, t); } });
  assert.ok(log.find((l) => l.line === 'kind').t - tapped < 9);
});

test('whoever never slows down keeps them awake, hears a gentle word after a minute, and never sees a failure screen', () => {
  const { d, spoken, log } = fly({ pilot: (t) => t > 9 && (t - 9) % 2.5 < 1.1 });
  const lines = spoken.map((s) => s.line);
  assert.ok(lines.includes('fast1') && lines.includes('fast2'));
  assert.ok(spoken.find((s) => s.line === 'fast1').t > 60, 'nobody who is out of breath is told off at once, whatever they pressed on the ticket');
  assert.ok(log.some((l) => l.h === 'follow'), 'and then something to follow');
  assert.ok(!lines.includes('relief'), 'nobody says it worked when it did not');
  assert.ok(!spoken.some((s) => /^(later|callback)/.test(s.line)), 'and nobody mumbles in their sleep while wide awake');
  assert.equal(d.summary().passengerAsleep, false);
  assert.equal(d.stage, 'landed');
  assert.ok(lines.includes('rest'));
});

test('someone who never touches anything still gets a whole story, but not the credit for it', () => {
  for (const who of CAST_IDS) {
    const { d, spoken, log } = fly({ who, pilot: null });
    assert.equal(d.stage, 'landed');
    assert.ok(spoken.some((s) => s.line === 'idle'));
    assert.ok(log.some((l) => l.h === 'listen'));
    const s = d.summary();
    assert.equal(s.alone, true);
    assert.equal(s.passengerAsleep, false, 'alone they only get as far as resting');
    assert.ok(!s.spoken.some((x) => x.mood === 'hush'), `${who} never whispers when nobody breathes with them`);
    assert.ok(spoken.some((x) => x.line === 'rest'));
    assert.ok(s.seconds < 125, `${s.seconds}s`);
  }
});

test('listen mode breathes along by itself and lands calmly', () => {
  const { d } = fly({ listen: true });
  assert.equal(d.summary().passengerAsleep, true);
  assert.equal(d.summary().alone, false, 'they said they would breathe along, so we believe them');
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
  const { spoken } = fly({ pilot: rhythm(3.5, 4.5), onAsk: (d, t) => d.answer({ fallback: 'what', ready: false }, t) });
  const lines = spoken.map((s) => s.line);
  assert.ok(lines.includes('hm'));
  assert.ok(lines.includes('what'), 'nobody has judged the words yet, so all they can say is that the engine is loud');
  assert.ok(!lines.includes('honest'));
});

test('a ready live answer is spoken, and comes back as the last thing said', () => {
  const live = { fallback: 'honest', ready: true, seconds: 2, callback: { seconds: 2, id: 'cb' } };
  const { spoken } = fly({ pilot: rhythm(3.5, 4.5), onAsk: (d, t) => { if (d.round === 1) d.answer(live, t); else d.hush(t); } });
  assert.equal(spoken.filter((s) => s.clip === 'live').length, 2);
  assert.equal(spoken.at(-2).clip, 'live', 'right before they wake up');
});

test('who answers is asked a second time, and the second answer is what they mumble in the end', () => {
  for (const who of CAST_IDS) for (let n = 1; n <= FLIGHTS; n++) {
    const heard = [];
    const reply = (id) => ({ fallback: 'what', ready: true, seconds: 2, id, callback: { seconds: 2, id: `${id} later` } });
    const f = flight(who, n);
    let asked = 0;
    const d = new Director({ lines: f.lines, plan: f.plan, fear: f.fear, seconds: () => 2.2, on: { say: (clip, m) => heard.push(m.live?.id || m.line), ask: (open) => { if (open) { asked++; d.answer(asked === 1 ? { line: 'funny' } : reply('second'), d.t); } } } });
    d.begin(0);
    for (let t = 0; t < 200 && d.stage !== 'landed'; t += 1 / 30) { d.tick(t, 1 / 30); if (t > 9 && (t - 9) % 8 < 3.5) d.press(t); else d.release(t); }
    assert.equal(asked, 2, `${who} ${n}`);
    assert.ok(heard.indexOf('funny') < heard.indexOf('ask2') && heard.indexOf('ask2') < heard.indexOf('second'), heard.join());
    assert.equal(heard.at(-2), 'second later', `${who} ${n}: ${heard.join()}`);
    assert.ok(d.summary().seconds < 125, `${who} ${n} took ${d.summary().seconds}s`);
  }
});

test('who breathes along in silence is asked a second time, who only listens is not, and neither is anybody when no new answer can be written', () => {
  for (const who of CAST_IDS) {
    const silent = fly({ who, pilot: (t) => t > 9 && (t - 9) % 8 < 3.5 });
    assert.equal(silent.log.filter((l) => l.event === 'ask' && l.open).length, 2);
    assert.equal(silent.spoken.filter((s) => s.line === 'quiet').length, 1, 'and is told only once that silence is fine');
    assert.ok(silent.d.summary().seconds < 125, `${who} took ${silent.d.summary().seconds}s`);
    for (const other of [fly({ who, listen: true }), fly({ who, pilot: null })]) assert.equal(other.log.filter((l) => l.event === 'ask' && l.open).length, 1);
  }
  const f = flight('naina', 1);
  const said = [];
  const d = new Director({ lines: f.lines, plan: f.plan, seconds: () => 2, talks: false, on: { say: (c, m) => said.push(m.line), ask: (o) => o && d.answer({ line: 'kind' }, d.t) } });
  d.begin(0);
  for (let t = 0; t < 200 && d.stage !== 'landed'; t += 1 / 30) { d.tick(t, 1 / 30); if (t > 9 && (t - 9) % 8 < 3.5) d.press(t); else d.release(t); }
  assert.ok(said.includes('kind') && !said.includes('ask2'));
});

test('leaving the second question open is fine, the story goes on without a hole', () => {
  for (const who of CAST_IDS) {
    const { log, spoken, d } = fly({ who, pilot: (t) => t > 9 && (t - 9) % 8 < 3.5, onAsk: (d, t) => { if (d.round === 1) d.answer({ line: 'honest' }, t); } });
    assert.equal(log.filter((l) => l.event === 'ask' && l.open).length, 2);
    assert.equal(spoken.filter((s) => s.line === 'quiet').length, 0);
    const times = spoken.filter((x) => x.stage === 'breathing').map((x) => x.t);
    for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] < 8.7, `${who}: ${(times[i] - times[i - 1]).toFixed(1)}s of silence`);
    assert.equal(d.summary().passengerAsleep, true);
  }
});

test('on later flights they remember what you said, live if it is ready and recorded if it is not', () => {
  const memory = { seconds: 2, text: 'x' };
  const base = { n: 2, pilot: rhythm(3.5, 4.5) };
  const onAsk = (d, t) => d.answer({ line: 'funny' }, t);
  const a = fly({ ...base, onAsk, onTime: (d) => { d.memory = memory; } });
  assert.equal(a.spoken.filter((s) => s.clip === 'live').length, 1);
  assert.ok(a.spoken.find((s) => s.clip === 'live').t < 25, 'it is one of the first things they say');
  const slow = fly({ ...base, onAsk, onTime: (d, t) => { d.recalling = t < 24; if (t > 24) d.memory = memory; } });
  assert.equal(slow.spoken.filter((s) => s.clip === 'live').length, 1, 'a slow one is waited for while they tell something else');
  const b = fly({ ...base, onAsk: (d, t) => d.answer({ line: 'funny' }, t) });
  assert.ok(b.spoken.some((s) => s.line === 'memory'));
});

test('when they ask how your race went you can answer, and it is one of the two questions of that night', () => {
  const race = { text: 'How did your race go?', en: '', seconds: 2, asks: true };
  for (const who of CAST_IDS) for (const n of [2, 3]) for (const did of [false, true]) {
    const name = `${who} ${n}${did ? ' after a workout' : ''}`;
    const expected = did ? ['memory', 'next'] : n === 2 ? ['memory', 'ask2'] : ['ask', 'memory']; // after a workout how it went comes first, and then when the next one is
    const asked = [];
    const o = { who, n, ...(did && { winded: true, did, hello: ['open', 'ran', 'slow'] }), pilot: rhythm(3.5, 4.5) };
    const heard = [];
    const { d, spoken } = fly({ ...o, onTime: (d) => { d.memory = race; }, onAsk: (d, t) => { asked.push([d.question, d.round]); d.answer({ id: `to ${d.question}`, fallback: 'hm', ready: true, seconds: 2, callback: { id: `later ${d.question}`, seconds: 2 } }, t); } });
    assert.deepEqual(asked, [[expected[0], 1], [expected[1], 2]], name);
    assert.equal(spoken.filter((s) => s.line === 'live').length, 4, `${name}: the question, two answers and the last words`);
    assert.equal(d.reply.id, `to ${expected[1]}`);
    assert.equal(d.first.id, `to ${expected[0]}`);
    assert.ok(d.wondered && d.stage === 'landed');
    const usual = fly({ ...o, onAsk: (d, t) => d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t) });
    assert.ok(Math.abs(d.summary().seconds - usual.d.summary().seconds) < 10, `${name} takes ${d.summary().seconds} s instead of ${usual.d.summary().seconds}`);

    const silent = fly({ ...o, pilot: (t) => t > 9 && (t - 9) % 8 < 3.5, onTime: (d) => { d.memory = race; } });
    assert.equal(silent.log.filter((l) => l.event === 'ask' && l.open).length, 2, name);
    assert.equal(silent.spoken.filter((s) => s.line === 'quiet').length, 1, `${name}: silence is fine, and that is said once`);

    // a line that is no question needs no answer, and whoever only listens is not asked
    const told = [];
    fly({ ...o, onTime: (d) => { d.memory = { ...race, text: 'I told Mummy about your race.', asks: undefined }; }, onAsk: (d, t) => { told.push(d.question); d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t); } });
    assert.deepEqual(told, did ? ['did', 'next'] : ['ask', 'ask2'], name);
    const listens = fly({ ...o, pilot: null, listen: true, onTime: (d) => { d.memory = race; } });
    assert.ok(!listens.d.wondered && listens.spoken.some((s) => s.line === 'live'));
  }
});

test('the voice comes down one step at a time, but a fright takes it straight up', () => {
  const f = flight('murugan', 1);
  const d = new Director({ lines: f.lines, plan: f.plan, seconds: () => 2, on: {} });
  d.fear = 5;
  assert.deepEqual([d.voice(), d.voice()], ['plain', 'hush']);
  d.fear = 80;
  assert.equal(d.voice(), 'shaky');
});

test('fear never leaves its range and moods follow it', () => {
  assert.equal(moodFor(START_FEAR), 'shaky');
  assert.equal(moodFor(45), 'plain');
  assert.equal(moodFor(5), 'hush');
  const { d } = fly({ pilot: rhythm(0.8, 0.9), onAsk: (d, t) => d.hush(t) });
  for (const h of d.history) assert.ok(h.fear >= 0 && h.fear <= 92);
});

test('a five minute flight lasts five minutes and keeps counting your breaths after they fall asleep', () => {
  const { d, spoken } = fly({ long: 300, pilot: rhythm(3.8, 5), onAsk: (d, t) => d.answer({ line: 'kind' }, t) });
  const dreams = spoken.filter((x) => x.stage === 'asleep' && x.line !== 'wake').map((x) => x.line);
  const s = d.summary();
  assert.equal(s.passengerAsleep, true);
  assert.ok(s.seconds >= 300 && s.seconds < 304, `${s.seconds}s`);
  assert.ok(s.breaths > 28, `${s.breaths} breaths`);
  assert.ok(dreams.length >= 3 && new Set(dreams).size === dreams.length, `they mumble a little in their sleep and never repeat themselves: ${dreams}`);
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

test('the question waits for somebody who keeps breathing, and the story does not wait for the question', () => {
  for (const who of CAST_IDS) {
    const { d, log, spoken } = fly({ who, pilot: (t) => t > 9 && (t - 9) % 8 < 3.5 });
    const opened = log.find((l) => l.event === 'ask' && l.open).t;
    const closed = log.find((l) => l.event === 'ask' && !l.open).t;
    assert.ok(closed - opened >= 22 && closed - opened < 30.5, `${who}: the question was open for ${(closed - opened).toFixed(1)}s`);
    assert.ok(spoken.some((x) => x.line === 'quiet') && !spoken.some((x) => x.line === 'hm'), 'the first time they say that silence is fine, the second time they simply go on');
    const times = spoken.filter((x) => x.stage === 'breathing').map((x) => x.t);
    for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] < 9.8, `${who}: ${(times[i] - times[i - 1]).toFixed(1)}s of silence`);
    assert.equal(d.summary().passengerAsleep, true);
  }
});

test('the question never goes in the moment you let go, because that is when your thumb is free to answer', () => {
  for (const who of CAST_IDS) for (const [i, o] of [[4, 5], [3.5, 4.5], [5, 6], [2.5, 3], [4, 7]]) for (const first of [true, false]) for (const n of [1, 2]) {
    const holds = (t) => t > 9 && (t - 9) % (i + o) < i;
    let asks = 0;
    const { log, d } = fly({ who, n, pilot: holds, onAsk: (d, t) => { if (++asks === 1 && first) d.answer({ line: 'kind' }, t); } });
    const how = `${who} ${n}, ${i} in, ${o} out, ${first ? 'answered once' : 'silent'}`;
    const shut = log.filter((l) => l.event === 'ask' && !l.open).slice(first ? 1 : 0); // whatever was not closed by an answer
    assert.ok(shut.length, how);
    for (const { t } of shut) {
      assert.ok(holds(t), `${how}: it went at ${t.toFixed(1)}s, with the thumb in the air`);
      const free = (t - 9) % (i + o); // it went when the thumb came down, so all of the last breath out was yours
      assert.ok(free < 0.1, `${how}: ${free.toFixed(1)}s after the thumb came down`);
    }
    if (i + o > 6) assert.equal(d.summary().passengerAsleep, true, how);
  }
});

test('whoever lets go to answer is not told in the same moment that silence is fine', () => {
  for (const wait of [0.8, 1.5]) {
    let let_go = 0, was = false;
    const { spoken } = fly({ pilot: (t, d, open) => {
      const holds = t > 9 && (t - 9) % 9 < 4;
      if (was && !holds && open && !let_go) let_go = t;
      was = holds;
      if (let_go && open && t - let_go > wait) d.answer({ line: 'kind' }, t);
      return !let_go && holds;
    } });
    assert.ok(let_go && !spoken.some((s) => s.line === 'quiet') && spoken.some((s) => s.line === 'kind'), `${wait}s until the tap`);
  }
});

test('an answer that comes late is still answered', () => {
  let asked;
  const { spoken } = fly({ onAsk: (d, t) => { asked = t; }, pilot: (t, d) => { if (asked && t - asked > 9 && !d.reply) d.answer({ line: 'kind' }, t); return t > 9 && (t - 9) % 8 < 3.5; } });
  const lines = spoken.map((s) => s.line);
  assert.ok(lines.indexOf('quiet') < lines.indexOf('kind'));
  assert.ok(lines.includes('laterKind'));
});

test('you answer and then sit still: they answer all the same, at once', () => {
  for (const who of CAST_IDS) for (const reply of [{ line: 'kind' }, { fallback: 'what', ready: true, seconds: 2 }]) {
    let asked;
    const { spoken } = fly({ who, onAsk: (d, t) => { asked = t; d.answer({ ...reply }, t); }, pilot: (t) => !asked && t > 9 && (t - 9) % 8 < 3.5 });
    const heard = spoken.find((x) => x.line === 'kind' || x.clip === 'live');
    assert.ok(heard.t - asked < 4, `${who} answered after ${(heard.t - asked).toFixed(1)}s`);
    assert.ok(!spoken.some((x) => x.line === 'idle' && x.t < heard.t));
  }
});

test('a long slow breath out is not mistaken for somebody who has gone away', () => {
  for (const [i, o] of [[4, 8], [5, 7], [4, 6]]) {
    const { spoken, d } = fly({ pilot: (t) => t > 9 && (t - 9) % (i + o) < i });
    assert.ok(!spoken.some((s) => s.line === 'idle'), `${i} in, ${o} out`);
    assert.equal(d.summary().passengerAsleep, true);
  }
});

test('nearly the right rhythm is good enough', () => {
  for (const [i, o] of [[4.3, 3.5], [4, 3], [3.5, 2.8]]) assert.equal(fly({ pilot: (t) => t > 9 && (t - 9) % (i + o) < i }).d.summary().passengerAsleep, true, `${i} in, ${o} out`);
});

test('on a long flight with somebody restless there is never a long nothing', () => {
  const { log } = fly({ long: 320, pilot: (t) => t > 9 && (t - 9) % 5 < 2.2 });
  const alive = log.filter((l) => l.clip || l.event === 'hint').map((l) => l.t);
  for (let i = 1; i < alive.length; i++) assert.ok(alive[i] - alive[i - 1] < 62, `${(alive[i] - alive[i - 1]).toFixed(0)}s of nothing`);
});

test('while you type, nobody hurries you', () => {
  let asked;
  let open = true;
  const f = flight('naina', 1);
  const d = new Director({ lines: f.lines, plan: f.plan, seconds: () => 2, on: { ask: (o) => { if (o) asked = d.t; open = o; } } });
  d.begin(0);
  for (let t = 0; t < 120; t += 1 / 30) {
    d.tick(t, 1 / 30);
    if (asked && t - asked < 40) { d.touch(t); assert.ok(open, 'the question closed on somebody who was typing'); }
    else if (!asked) { if (t > 9 && (t - 9) % 8 < 3.5) d.press(t); else d.release(t); }
  }
});

test('a live answer can be heard within a minute of taking the seat', () => {
  for (const who of CAST_IDS) {
    const { log } = fly({ who, pilot: rhythm(3.5, 4.5), onAsk: (d, t) => d.answer({ fallback: 'what', ready: true, seconds: 2 }, t) });
    assert.ok(log.find((l) => l.clip === 'live').t < 60, who);
  }
});

test('breaths the app makes for you are never reported as yours', () => {
  const { d } = fly({ pilot: (t) => t > 9 && t < 13 && (t - 9) % 2 < 0.8 });
  assert.equal(d.summary().alone, true);
  const s = d.summary();
  assert.equal(s.paceStart, null);
  assert.equal(s.paceEnd, null);
  assert.equal(s.listened, true);
  assert.ok(s.breaths < 5);
});

test('one stray tap does not end just listen', () => {
  const { d } = fly({ listen: true, pilot: (t) => t > 30 && t < 30.2 });
  assert.equal(d.summary().passengerAsleep, true);
  assert.equal(d.summary().listened, true);
});

test('slow breathing counts as calm even with a long breath in', () => {
  const { d } = fly({ pilot: rhythm(5.8, 4.2), onAsk: (d, t) => d.answer({ line: 'kind' }, t) });
  assert.equal(d.summary().passengerAsleep, true);
});

test('on a five minute flight it is never too late to calm them down', () => {
  const { d } = fly({ long: 300, pilot: (t, d, ask) => t > 9 && !ask && (t < 110 ? (t - 9) % 2.4 < 1 : (t - 110) % 8.8 < 3.8), onAsk: (d, t) => d.hush(t) });
  assert.equal(d.summary().passengerAsleep, true);
  assert.ok(d.summary().seconds >= 300);
});

test('three slow breaths are enough to bring one sentence from shaking to a whisper', () => {
  for (const who of CAST_IDS) for (let n = 1; n <= FLIGHTS; n++) {
    const { d, spoken } = fly({ who, n, short: true, fear: START_FEAR, pilot: rhythm(3.5, 4.5, 7) });
    const s = d.summary();
    assert.deepEqual(s.spoken.map((x) => x.mood), ['shaky', 'plain', 'hush'], `${who} ${n}`);
    assert.equal(new Set(s.spoken.map((x) => x.line)).size, 1, 'the same words every time');
    assert.equal(d.stage, 'landed');
    assert.ok(s.seconds <= 36, `${who} ${n} took ${s.seconds}s`);
    assert.ok(!spoken.some((x) => ['wake', 'pride', 'ask'].includes(x.line)));
  }
});

test('three breaths are three, no matter when you begin, with recordings as long as they really are', () => {
  const needed = [];
  for (const who of CAST_IDS) {
    const { clips } = JSON.parse(readFileSync(new URL(`../public/voice/${who}.json`, import.meta.url), 'utf8'));
    for (let from = 0.5; from < 9; from += 0.1) needed.push(fly({ who, short: true, fear: START_FEAR, seconds: (clip) => clips[clip]?.seconds ?? 2.2, pilot: rhythm(4, 5, from) }).d.summary().spoken.length);
  }
  assert.ok(needed.length > 300);
  assert.deepEqual([...new Set(needed)], [3], 'it used to be four or five for whoever began while they were still talking');
});

test('ordinary breaths need one more, and rushed ones do not get a whisper', () => {
  const middling = fly({ short: true, fear: START_FEAR, pilot: rhythm(2.4, 2.6, 7) }).d.summary();
  assert.equal(middling.spoken.at(-1).mood, 'hush');
  assert.ok(middling.spoken.length === 4 && middling.seconds < 34, `${middling.spoken.length} in ${middling.seconds}s`);
  const { d, spoken } = fly({ short: true, fear: START_FEAR, pilot: rhythm(1.1, 1.4, 7) });
  assert.equal(d.stage, 'landed', 'but it still ends');
  assert.ok(d.summary().spoken.every((x) => x.mood === 'shaky'));
  assert.ok(d.summary().seconds < 40 && !spoken.some((x) => /^fast/.test(x.line)), 'half a minute was promised, and the card says why');
});

test('somebody who is out of breath is met where they are, whichever button it was', () => {
  for (const from of [22, 26, 32]) for (const half of [20, 40]) {
    const { d, spoken } = recovery(from, 9, half, 5, { winded: false, hello: undefined });
    const who = `from ${from} a minute, half of it in ${half} seconds`;
    assert.ok(d.winded && !d.worked && !d.summary().worked, `${who}: noticed, but nobody claims that it was a workout`);
    assert.ok(!spoken.some((x) => /^fast/.test(x.line)), `${who}: told off`);
    assert.equal(d.summary().passengerAsleep, true, who);
  }
  const once = fly({ pilot: (t) => (t > 7 && t < 7.6) || (t > 9 && (t - 9) % 8 < 3.5) }); // one short press to see what happens
  assert.ok(!once.d.winded && !once.spoken.some((x) => /^fast/.test(x.line)), 'trying out the button is no hurry');
});

test('a finger that stands still while a question is open is an answer too, and the flight does not stop for it', () => {
  for (const answered of [false, true]) {
    let round = 0;
    const { log, spoken } = fly({ limit: 120, pilot: (t, d, ask) => t > 9 && !ask && (t - 9) % 8 < 3.5, onAsk: (d, t) => { round++; if (answered && round === 1) d.answer({ line: 'kind' }, t); } });
    const asks = log.filter((l) => l.event === 'ask').map((l) => l.t);
    for (let i = 0; i < asks.length; i += 2) assert.ok(asks[i + 1] - asks[i] < 31, `the question stood there for ${(asks[i + 1] - asks[i]).toFixed(1)} s`);
    const said = spoken.map((x) => x.line);
    if (!answered) assert.ok(spoken.find((x) => x.line === 'quiet').t - asks[0] < 9, 'they say it themselves');
    assert.ok(said.includes('story2'), 'and the story goes on');
  }
});

test('once a question has taken your hands off the screen, the story carries on by itself, and nobody sits there in silence', () => {
  for (const who of CAST_IDS) for (const answers of [0, 1, 2]) for (const winded of [false, true]) {
    let asked = 0, still = 0; // four breaths, and after the question the hands never come back
    const breath = winded ? [1.6, 1.6] : [3.5, 4.5];
    const { d, spoken, log } = fly({ who, winded, did: winded, goes: winded, ...(winded && { hello: ['open', 'ran', 'slow'] }), pilot: (t) => !still && t > 6 && (t - 6) % (breath[0] + breath[1]) < breath[0],
      onAsk: () => { asked++; still ||= 1; }, onTime: (d, t) => { if (d.open && asked <= answers && d.round === asked && !d.reply && t - d.askedAt > 5) d.answer({ fallback: 'hm', ready: true, seconds: 3 }, t); } });
    const how = `${who}, ${answers} answers${winded ? ', after a workout' : ''}`;
    const from = log.find((l) => l.event === 'ask').t, lines = spoken.filter((x) => x.t >= from);
    for (let i = 1; i < lines.length - 1; i++) assert.ok(lines[i].t - lines[i - 1].t < 14.5, `${how}: ${(lines[i].t - lines[i - 1].t).toFixed(1)} s from ${lines[i - 1].line} to ${lines[i].line}`);
    assert.ok(d.summary().seconds < 150, `${how}: ${d.summary().seconds} s`);
    assert.equal(d.stage, 'landed');
    if (answers) assert.ok(d.summary().passengerAsleep && !d.summary().alone, `${how}: whoever has talked to them is somebody, so they fall asleep`);
  }
});

test('the question stays for somebody who is still looking for the words, while the story goes on', () => {
  for (const who of CAST_IDS) for (const after of [12, 16, 20]) for (const breathes of [true, false]) {
    let at = 0;
    const { spoken, log } = fly({ who, pilot: (t, d, ask) => t > 6 && (breathes || !at) && (t - 6) % 8 < 3.5 && !(ask && t - at > after - 2), onAsk: (d, t) => { at ||= t; }, onTime: (d, t) => { if (at && d.open && d.round === 1 && t - at > after) d.answer({ line: 'kind' }, t); } });
    const how = `${who}, ${after} s, ${breathes ? 'breathing on' : 'hands still'}`;
    const kind = spoken.find((x) => x.line === 'kind');
    assert.ok(kind && kind.t - at < after + 7, `${how}: an answer after ${after} seconds is still an answer`);
    if (after > 16) assert.ok(spoken.some((x) => x.t > at && x.t < at + after && !/^(quiet|hm)$/.test(x.line)), `${how}: and the story had gone on by then`);
    assert.ok(log.filter((l) => l.event === 'ask' && !l.open)[0].t - at >= after, how);
  }
});

test('while somebody types, nobody talks over them, and the next question waits', () => {
  for (const who of CAST_IDS) {
    let at = 0;
    const { spoken, log } = fly({ who, pilot: (t) => !at && t > 6 && (t - 6) % 8 < 3.5, onAsk: (d, t) => { at ||= t; }, onTime: (d, t) => {
      if (at && d.open && d.round === 1 && t > at + 11 && t < at + 40) d.touch(t); // half a minute for one long sentence
      if (at && d.open && d.round === 1 && t >= at + 40) d.answer({ line: 'honest' }, t);
    } });
    assert.deepEqual(spoken.filter((x) => x.t > at + 14 && x.t < at + 40).map((x) => x.line), [], who);
    assert.equal(log.filter((l) => l.event === 'ask' && l.open && l.t < at + 40).length, 1, `${who}: only one question at a time`);
    assert.ok(spoken.some((x) => x.line === 'honest' && x.t < at + 43), `${who}: and then they get their answer at once`);
  }
});

test('on the first evening they ask one thing, and early: when do you go next?', () => {
  for (const who of CAST_IDS) {
    const f = flight(who, 1), asked = [], say = (d, t) => { asked.push([d.question, t]); d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t); };
    const { d, spoken } = fly({ who, once: true, goes: true, pilot: rhythm(3.5, 4.5), onAsk: say });
    const said = spoken.map((x) => x.line), moods = new Set(spoken.map((x) => x.clip.split('.')[1]).filter(Boolean)), s = d.summary();
    assert.deepEqual(asked.map(([q]) => q), ['next'], who);
    assert.ok(asked[0][1] < 36, `${who}: asked after ${Math.round(asked[0][1])} s`);
    assert.ok(s.passengerAsleep && s.seconds < 95, `${who}: ${s.seconds} s`);
    for (const must of f.plan.filter((l) => !/^(answer2?|ask2?|bump|last)$/.test(l))) assert.ok(said.includes(must), `${who} never said ${must}`);
    assert.deepEqual([...moods].sort(), ['hush', 'plain', 'shaky'], `${who}: the voice comes down all the same`);
    const quiet = fly({ who, once: true, goes: true, pilot: (t) => t > 9 && (t - 9) % 8 < 3.5 });
    assert.ok(quiet.spoken.some((x) => x.line === 'quiet') && quiet.d.summary().passengerAsleep, `${who}: and silence is fine`);
    assert.equal(fly({ who, once: true, goes: true, listen: true }).spoken.filter((x) => x.line === 'next').length, 1, `${who}: whoever only listens is asked too`);
    const known = []; // the next one is in the book already
    fly({ who, once: true, pilot: rhythm(3.5, 4.5), onAsk: (d, t) => { known.push(d.question); d.answer({ line: 'kind' }, t); } });
    assert.deepEqual(known, ['ask'], who);
    const begun = fly({ who, once: true, goes: true, begun: true, hello: ['pride'], fear: 58, pilot: rhythm(3.5, 4.5, 4) });
    assert.equal(begun.spoken.find((x) => x.stage === 'breathing').line, 'next', `${who}: after three breaths it is the first thing`);
  }
});

test('an excuse gets one more question and never a third, and whoever leaves it open flies on without a hole', () => {
  const race = { text: 'How was leg day?', en: '', seconds: 2, asks: true };
  const sofa = () => ({ text: 'The sofa will not run away. Tomorrow or Thursday?', en: '', seconds: 3, ready: true, fallback: 'hm', asks: ['The sofa will not run away. Tomorrow or Thursday?', 'sig', 'the sofa won'] });
  for (const who of CAST_IDS) for (const o of [{ n: 1, once: true }, { n: 2, gate: true }, { n: 1, winded: true, did: true }]) {
    const run = (after, first = sofa) => {
      const asked = [];
      const r = fly({ who, goes: true, pilot: rhythm(3.5, 4.5), ...o, onTime: (d) => { if (o.gate) d.memory = race; }, onAsk: (d, t) => {
        asked.push([d.question, d.nextLine?.text, t]);
        const many = asked.filter(([q]) => q === 'next').length;
        const a = many === 1 ? first() : many ? after() : { fallback: 'hm', ready: true, seconds: 2 };
        if (a) d.answer(a, t);
      } });
      const next = asked.filter(([q]) => q === 'next'), name = `${who} ${JSON.stringify(o)} ${asked.map(([q, , t]) => `${q} ${Math.round(t)}`)}`;
      assert.ok(r.d.stage === 'landed' && r.d.summary().passengerAsleep, name);
      const heard = r.spoken.filter((x) => x.stage === 'breathing');
      for (let i = 1; i < heard.length; i++) assert.ok(heard[i].t - heard[i - 1].t < 26, `${name}: ${Math.round(heard[i].t - heard[i - 1].t)} s without a word before ${heard[i].line}`);
      return { next, name, ...r };
    };
    const stubborn = run(sofa); // the second answer is an excuse as well
    assert.deepEqual(stubborn.next.map(([, line]) => line), [undefined, sofa().text], stubborn.name);
    assert.ok(stubborn.next[1][2] - stubborn.next[0][2] < 16, stubborn.name);
    const quiet = run(() => null);
    assert.equal(quiet.next.length, 2, quiet.name);
    assert.equal(run(sofa, () => ({ ...sofa(), asks: undefined })).next.length, 1, 'a day was named');
    assert.equal(run(sofa, () => ({ ...sofa(), ready: false })).next.length, 1, 'the line never came, so it cannot have asked');
  }
});

test('after a workout they ask what you did today, and then when you go again', () => {
  for (const who of CAST_IDS) for (let n = 1; n <= FLIGHTS; n++) {
    const asked = [];
    const { spoken } = fly({ who, n, winded: true, did: true, hello: ['open', 'ran', 'slow'], pilot: rhythm(3.5, 4.5), onAsk: (d, t) => { asked.push(d.question); d.answer({ fallback: 'honest', ready: true, seconds: 2 }, t); } });
    assert.deepEqual(asked, ['did', 'next'], `${who} ${n}`);
    const said = spoken.map((x) => x.line);
    assert.ok(said.includes('did') && said.includes('next') && !said.includes('ask') && !said.includes('ask2'));
    const { spoken: alone } = fly({ who, n, winded: true, did: true, hello: ['open', 'ran', 'slow'], listen: true });
    assert.ok(!alone.some((x) => x.line === 'next'), 'whoever only listens is asked once');
  }
});

test('who had a workout ahead and did not come from one is asked how it went, and when they go again', () => {
  const race = { text: "How was the six o'clock workout?", en: '', seconds: 2, asks: true };
  for (const who of CAST_IDS) for (const n of [2, 3]) {
    const asked = [];
    const o = { who, n, goes: true, pilot: rhythm(3.5, 4.5) };
    const { spoken, d } = fly({ ...o, onTime: (d) => { d.memory = race; }, onAsk: (d, t) => { asked.push(d.question); d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t); } });
    assert.deepEqual(asked, ['memory', 'next'], `${who} ${n}`);
    assert.ok(d.stage === 'landed' && !spoken.some((x) => /^(ask2?|did)$/.test(x.line)));
    const plain = []; // the live line did not come, or it was no question
    fly({ ...o, onAsk: (d, t) => { plain.push(d.question); d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t); } });
    assert.deepEqual(plain, ['ask', 'next'], `${who} ${n}`);
  }
});

test('both questions come in one go and early, and after that there is only the story and your breath', () => {
  const race = { text: 'How was leg day?', en: '', seconds: 2, asks: true };
  for (const who of CAST_IDS) for (const o of [{ n: 1 }, { n: 1, gate: true }, { n: 2, gate: true }, { n: 3, gate: true }, { n: 1, winded: true, did: true }, { n: 2, winded: true, did: true }, { n: 3, winded: true, did: true }]) {
    const at = [];
    const { d } = fly({ who, goes: true, pilot: rhythm(3.5, 4.5, 6), ...o, onTime: (d) => { if (o.gate) d.memory = race; }, onAsk: (d, t) => { at.push([d.question, t]); d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t); } });
    const name = `${who} ${JSON.stringify(o)} ${at.map(([q, t]) => `${q} ${Math.round(t)}`)}`;
    assert.deepEqual(at.map(([q]) => q), [o.gate ? 'memory' : o.did ? 'did' : 'ask', 'next'], name);
    assert.ok(at[0][1] < 46 && at[1][1] - at[0][1] < 28, name);
    assert.ok(d.t - at[1][1] > 45 && d.summary().passengerAsleep, name);
  }
});

test('who says at once when the next workout is, is not asked for it any more, and the story goes on without a hole', () => {
  const race = { text: "How was the six o'clock workout?", en: '', seconds: 2, asks: true };
  for (const who of CAST_IDS) for (const n of [2, 3]) {
    const asked = [];
    const { spoken, d } = fly({ who, n, goes: true, pilot: rhythm(3.5, 4.5), onTime: (d) => { d.memory = race; }, onAsk: (d, t) => { asked.push(d.question); d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t); d.told = true; } });
    assert.deepEqual(asked, ['memory'], `${who} ${n}`);
    assert.ok(d.stage === 'landed' && d.summary().passengerAsleep && !spoken.some((x) => x.line === 'next'));
    for (let i = 1; i < spoken.length; i++) if (spoken[i].stage === 'breathing') assert.ok(spoken[i].t - spoken[i - 1].t < 26, `${who} ${n}: ${Math.round(spoken[i].t - spoken[i - 1].t)} s without a word before ${spoken[i].line}`);
  }
});

test('the question for the next workout is the one that follows from your answer, when it is there in time', () => {
  const race = { text: 'How was leg day?', en: '', seconds: 2, asks: true }, sofa = { text: 'And when does the sofa lose?', en: '', seconds: 2 };
  for (const who of CAST_IDS) for (const late of [false, true]) {
    const said = [];
    const { d, spoken } = fly({ who, n: 2, goes: true, pilot: rhythm(3.5, 4.5), onTime: (d) => { d.memory = race; if (late && d.question === 'next') d.following = sofa; }, onAsk: (d, t) => { said.push(d.question === 'next' ? d.nextLine?.text || 'recorded' : d.question); d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t); if (!late) d.following = sofa; } });
    assert.deepEqual(said, ['memory', late ? 'recorded' : sofa.text], who);
    assert.equal(spoken.filter((x) => x.line === 'next').length, late ? 1 : 0);
    assert.ok(d.summary().passengerAsleep);
  }
});

test('somebody new has heard about your workout at the gate and asks how it went, and without that line it is their usual first flight', () => {
  const leg = { text: 'Murugan told me about your leg day. How did it go?', en: '', seconds: 3, asks: true };
  for (const who of CAST_IDS) for (const more of [{}, { begun: true, fear: 60 }, { winded: true, did: true, hello: ['open', 'ran', 'slow'] }]) {
    const name = `${who} ${JSON.stringify(more)}`;
    const o = { who, n: 1, goes: true, gate: true, pilot: rhythm(3.5, 4.5), ...more };
    const run = (memory, on = {}) => {
      const asked = [];
      const r = fly({ ...o, onTime: (d, t) => { d.memory = memory(d, t); }, onAsk: (d, t) => { asked.push(d.question); d.answer({ fallback: 'hm', ready: true, seconds: 2 }, t); }, ...on });
      assert.ok(r.d.stage === 'landed' && r.spoken.every((x) => x.clip && x.clip !== 'memory' && x.line !== 'memory'), `${name}: nobody recorded that line for a first flight`);
      return { asked, ...r };
    };
    const heard = run(() => leg);
    assert.deepEqual(heard.asked, ['memory', 'next'], name);
    assert.equal(heard.spoken.filter((x) => x.line === 'live').length, 3, `${name}: the question and two answers`);
    const usual = o.did ? 'did' : 'ask';
    assert.deepEqual(run(() => null).asked, [usual, 'next'], `${name}: it never came`);
    assert.deepEqual(run((d, t) => { d.recalling = t < 45; return t < 45 ? null : leg; }).asked, [usual, 'next'], `${name}: it came too late`);
    assert.deepEqual(run(() => ({ ...leg, asks: undefined })).asked, [usual, 'next'], `${name}: it was no question`);
  }
  const { plan } = flight('iqbal', 1);
  assert.equal(atTheGate(plan, null), plan, 'nobody has said anything');
  assert.deepEqual(atTheGate(['fear', 'last'], true), ['fear', 'last']);
});

test('who presses nothing for half a minute is shown how, and it still ends', () => {
  for (const who of CAST_IDS) {
    const { d } = fly({ who, short: true, fear: START_FEAR });
    assert.equal(d.stage, 'landed');
    assert.ok(d.summary().alone);
    assert.ok(d.summary().spoken.every((x) => x.mood !== 'hush'), 'nobody whispers unless you breathe with them');
  }
});

// ------------------------------------------------------------------ the small map

/** Where the plane was after every breath out, and in every frame. */
function journey(o) {
  const outs = [];
  const all = [];
  let before = 'rest';
  const { d } = fly({ ...o, onTime: (d, t) => {
    const far = d.way(t);
    all.push(far);
    if (d.stage === 'breathing' && before === 'in' && d.breath.phase === 'out') outs.push(far);
    before = d.breath.phase;
  } });
  return { d, outs, all };
}

test('the plane on the map moves on with every breath out, never backwards, and arrives when they fall asleep', () => {
  const answers = [(d, t) => d.answer({ line: 'kind' }, t), (d, t) => d.hush(t), undefined];
  for (const who of CAST_IDS) for (let n = 1; n <= FLIGHTS; n++) for (const onAsk of answers) {
    const { d, outs, all } = journey({ who, n, onAsk, pilot: (t) => t > 9 && (t - 9) % 8 < 3.5 });
    assert.equal(all[0], 0);
    assert.equal(all.at(-1), 1, `${who} ${n} lands at the end of the line`);
    for (let i = 1; i < all.length; i++) assert.ok(all[i] >= all[i - 1]);
    for (let i = 1; i < outs.length; i++) assert.ok(outs[i] > outs[i - 1], `${who} ${n}: breath ${i + 1} did not move it`);
    assert.ok(outs[0] > 0.04 && outs.at(-1) < 1, 'you see the first breath, and nobody arrives before they sleep');
    assert.equal(d.summary().passengerAsleep, true);
  }
});

test('after a workout, and for somebody who only listens, the plane moves too', () => {
  for (const o of [{ winded: true, pilot: (t) => t > 9 && (t - 9) % 2.4 < 1.1 }, { listen: true }]) {
    const { outs, all } = journey(o);
    assert.equal(all.at(-1), 1);
    for (let i = 1; i < outs.length; i++) assert.ok(outs[i] > outs[i - 1]);
  }
});

test('a long flight lands by the clock, so the plane goes by the clock', () => {
  const { all } = journey({ long: 320, pilot: rhythm(3.5, 4.5) });
  assert.ok(Math.abs(all[30 * 160] - 0.5) < 0.02 && all.at(-1) > 0.99);
});

test('the time on the map is about right, never goes up, and is gone once they sleep', () => {
  const times = (o) => { const all = []; fly({ ...o, onTime: (d, t) => all.push([t, d.left(t), d.stage]) }); return { all, end: all.at(-1)[0] }; };
  const kinds = { answers: { onAsk: (d, t) => d.answer({ line: 'kind' }, t), pilot: rhythm(3.5, 4.5, 6) }, listens: { listen: true }, workout: { winded: true, onAsk: (d, t) => d.answer({ line: 'kind' }, t), pilot: (t) => t > 6 && (t - 6) % 3.2 < 1.5 } };
  for (const [kind, o] of Object.entries(kinds)) for (const who of CAST_IDS) for (let n = 1; n <= FLIGHTS; n++) {
    const { all, end } = times({ who, n, ...o });
    let last = Infinity;
    for (const [t, left, stage] of all) {
      if (/^(asleep|resting|landed)$/.test(stage)) { assert.equal(left, null); continue; }
      assert.ok(left <= last, `${kind} ${who} ${n}: it went up`);
      last = left;
      if (t > 15) assert.ok(Math.abs(end - t - left) < 30, `${kind} ${who} ${n}: ${Math.round(left)} s on the map, and it takes ${Math.round(end - t)}`);
    }
  }
  const { all, end } = times({ long: 320, pilot: rhythm(3.5, 4.5) });
  for (const [t, left] of all.slice(0, -5)) assert.ok(Math.abs(end - t - left) < 3, 'five minutes are five minutes');
});

test('with closed eyes and on three breaths there is no time on the map', () => {
  fly({ short: true, limit: 20, onTime: (d, t) => assert.equal(d.left(t), null) });
  fly({ listen: true, limit: 40, onTime: (d, t) => { d.soft = true; assert.equal(d.left(t), null); } });
});

// ------------------------------------------------------------------ straight from a workout

/** Somebody whose breath starts fast and gets a little longer every time. total(k) is the length of breath number k. */
function coolDown(total, { n = 1, hello = ['open', 'ran', 'slow'], from = 6 } = {}) {
  let k = 0;
  let at = from; // when this breath began
  return fly({ n, winded: true, hello, onAsk: (d, t) => d.answer({ line: 'kind' }, t), pilot: (t) => {
    if (t < from) return false;
    if (t - at >= total(k)) { at += total(k); k++; }
    return t - at < total(k) * 0.45;
  } });
}

test('whoever comes from a workout may start fast, is never told off for it, and cools down in about two minutes', () => {
  const { d, spoken } = coolDown((k) => Math.min(7.5, 1.9 + k * 0.42)); // 32 breaths a minute at first, 8 at the end
  const s = d.summary();
  assert.equal(s.passengerAsleep, true);
  assert.ok(s.winded && s.paceStart > 25 && s.paceEnd < 9, `${s.paceStart} to ${s.paceEnd}`);
  assert.ok(s.seconds > 90 && s.seconds < 150, `${s.seconds} s`);
  const lines = spoken.map((x) => x.line);
  assert.deepEqual(lines.slice(0, 3), ['open', 'ran', 'slow']); // the joke about sitting is worth waiting for, also when you begin early
  assert.ok(!lines.some((l) => /^fast/.test(l)), 'nobody says slowly, slowly to somebody who is panting');
  for (const [i, x] of spoken.entries()) if (i > 2 && x.t < 60) assert.ok(x.t - spoken[i - 1].t > 4, `${x.line} came too soon after ${spoken[i - 1].line}`);
});

test('whoever breathes at once after a workout hears about it on the first breath out, and not nine seconds later', () => {
  for (const [n, hello, first] of [[1, ['open', 'ran', 'slow'], ['ran', 'slow']], [3, ['open', 'ran', 'pride', 'copy'], ['ran', 'copy']]]) {
    const { spoken } = coolDown((k) => Math.min(7.5, 1.9 + k * 0.42), { n, hello, from: 0.6 });
    assert.deepEqual(spoken.slice(0, 2).map((x) => x.line), first);
    assert.ok(spoken[0].t < 2.5 && spoken[1].t < 6, `${spoken[0].t} and ${spoken[1].t}`);
    for (const x of spoken.slice(0, 2)) assert.equal(x.phase, 'out');
  }
});

test('a phone says at once how it works, a laptop after the first sentence', () => {
  const at = (soon, o) => fly({ soon, limit: 9, ...o }).log.find((l) => l.event === 'hint').t;
  assert.ok(at(true) < 0.6 && at(true, { short: true }) < 0.6 && at(false) > 3);
});

test('a cool down that never gets slower is not called one', () => {
  const { d, spoken } = coolDown(() => 2);
  assert.equal(d.summary().passengerAsleep, false);
  assert.ok(spoken.some((x) => /^fast/.test(x.line)), 'after the first minute somebody says so');
});

/** Somebody gets their breath back: from so many breaths a minute down to so many, half of the way in `half` seconds, and no two breaths alike. */
function recovery(from, to, half, seed, more = {}) {
  let s = seed;
  const wobble = () => 1 + 0.25 * ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5);
  let [begin, end] = [0, 5];
  let total = 0;
  return fly({ winded: true, hello: ['open', 'ran', 'slow'], onAsk: (d, t) => d.answer({ line: 'kind' }, t), ...more, pilot: (t) => {
    if (t < 5) return false;
    if (t >= end) { total = (60 / (to + (from - to) * 0.5 ** ((t - 5) / half))) * wobble(); begin = end; end += total; }
    return t - begin < total * 0.42;
  } });
}

test('whoever gets their breath back after a workout gets them to sleep, in ninety six different ways, and is never told off', () => {
  for (const from of [24, 28, 32, 38]) for (const to of [8, 10, 12, 14]) for (const half of [20, 35, 50]) for (const seed of [3, 11]) {
    const { d, spoken } = recovery(from, to, half, seed);
    const s = d.summary();
    const who = `from ${from} to ${to}, half of it in ${half} seconds`;
    assert.ok(s.passengerAsleep, `${who}: still awake`);
    assert.ok(!spoken.some((x) => /^fast/.test(x.line)), `${who}: told off`);
    assert.ok(s.seconds > 80 && s.seconds < 160, `${who}: ${s.seconds} s`);
  }
});

test('after a workout the water is always a little slower than you, and it waits when you cannot follow', () => {
  const water = new Descent();
  let mine = 2.2;
  for (let k = 0; k < 24; k++) {
    const before = water.water;
    water.add(mine);
    assert.ok(water.water <= before * 1.18 + 1e-9, 'never much slower than the breath before');
    mine = water.water; // you do what the water does
  }
  assert.ok(water.water === 8 && water.down === 1, 'and in the end it is the same pace as for everybody');
  const tired = new Descent();
  for (let k = 0; k < 40; k++) assert.equal(tired.add(2.2), 'calm', 'nobody has to be slow, only not faster than before');
  assert.ok(tired.water < 2.2 * 1.16 && tired.down === 0, 'but as fast as you came is not down');
  assert.equal(tired.add(1.2), 'rushed');
});

test('after the help card the flight goes on where it was, and never from the middle of a breath', () => {
  const { d } = fly({ pilot: (t) => t > 9 && t < 12, limit: 11 });
  assert.equal(d.breath.phase, 'in');
  const { step, fear } = d;
  d.goOn(11);
  assert.deepEqual([d.breath.phase, d.step, d.fear], ['rest', step, fear]);
  assert.equal(d.breath.press(20), null, 'the breath before it is not counted');
});
