// The two things that happen before a workout: an agent writes a plan for it, and somebody rings you. No network here either.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { agentSays, brief, fair, object, planned } from '../lib/cowork.js';
import { address, knows, rings, soFar, spokenIn, start } from '../lib/ring.js';
import planRoute from '../api/plan.js';
import ringRoute from '../api/ring.js';
import { DAYS, LENGTHS, MOVES, PARTS, PLACES, WEIGHTS, about, allowed, daysAt, heavy, long, next, others, plain, repeat, sound, ticked } from '../public/js/moves.js';
import { Line, listener, ownWords, samples } from '../public/js/line.js';
import { TONGUES, moveIn } from '../public/js/cast.js';
import { inTrouble } from '../public/js/care.js';
import { FIGURES, HIGH, WIDE, joints, lasts, moment, pose } from '../public/js/figures.js';

process.env.SARVAM_API_KEY ||= 'test-key';
const AGENTS = { SARVAM_COWORK_AGENT_ID: 'agent-1', SARVAM_COWORK_KEY: 'cowork-key', SARVAM_ORG_ID: 'org', SARVAM_WORKSPACE_ID: 'room', SARVAM_VOICE_AGENTS_KEY: 'voice-key', SARVAM_VOICE_AGENT_MURUGAN: 'app-1' };

/** With agents, and with a network that answers the way we say. Afterwards everything is as it was. */
async function hiring(answer, then) {
  const real = globalThis.fetch, before = Object.fromEntries(Object.keys(AGENTS).map((k) => [k, process.env[k]])), sent = [], said = console.error;
  Object.assign(process.env, AGENTS);
  console.error = () => {};
  globalThis.fetch = async (url, o = {}) => { const q = { url: String(url), method: o.method || (o.body ? 'POST' : 'GET'), headers: o.headers, body: typeof o.body === 'string' ? JSON.parse(o.body) : o.body }; sent.push(q); return answer(q, sent); };
  try { return await then(sent); } finally {
    globalThis.fetch = real; console.error = said;
    for (const [k, v] of Object.entries(before)) if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
}
const send = async (route, body, ip = `10.1.0.${Math.ceil(Math.random() * 250)}`) => {
  let status = 0, out = '';
  const res = { setHeader() {}, writeHead(s) { status = s; return this; }, end(x) { out = x; }, headersSent: false };
  await route({ method: 'POST', body, headers: { host: 'localhost', origin: 'http://localhost', 'sec-fetch-site': 'same-origin' }, socket: { remoteAddress: ip }, direct: true, on() {} }, res);
  return { status: status || res.statusCode, ...JSON.parse(out || '{}') };
};
const json = (o, status = 200) => new Response(JSON.stringify(o), { status });
/** What an agent sends: small pieces, and the network cuts them wherever it likes, also in the middle of a letter. */
const stream = (...pieces) => {
  const all = new TextEncoder().encode(['id: 1', ...pieces.map((e) => `data: ${typeof e === 'string' ? e : JSON.stringify(e)}`), 'data: [DONE]'].join('\n\n') + '\n\n');
  return new Response(new ReadableStream({ start(c) { for (let i = 0; i < all.length; i += 7) c.enqueue(all.slice(i, i + 7)); c.close(); } }));
};
const wish = (more) => ({ when: 'Monday 6 pm', where: 'home', minutes: 20, easy: [], said: '', before: [], language: 'English', ...more });

test('every move has a name, a how-to and a sensible number, and there is a warm and a calm one for everybody everywhere', () => {
  for (const [id, m] of Object.entries(MOVES)) {
    assert.ok(m.name.length < 32 && m.how.length > 20 && m.how.length < 120, id);
    assert.ok(['x', 's'].includes(m.unit) && m.usual > 0 && m.at.length && m.not.every((p) => PARTS.includes(p)), id);
    assert.ok(!/[-–—!]/.test(`${m.name}${m.how}`), id);
  }
  for (const where of PLACES) for (const p of PARTS) { const kinds = allowed(where, [p]).map((id) => MOVES[id].for); assert.ok(kinds.includes('warm') && kinds.includes('calm'), `${where} ${p}`); }
});

test('there is a plan without any agent, for every place, every length and every pair of things that hurt', () => {
  const pairs = [[], ...PARTS.map((p) => [p]), ...PARTS.flatMap((a, i) => PARTS.slice(i + 1).map((b) => [a, b]))];
  for (const where of PLACES) for (const minutes of LENGTHS) for (const easy of pairs) for (let day = 0; day < 7; day++) {
    const list = plain({ where, minutes, easy, day }), what = `${where} ${minutes} ${easy} ${day}`;
    if (!list) { assert.equal(allowed(where, easy).filter((id) => !['warm', 'calm'].includes(MOVES[id].for)).length, 0, what); continue; }
    assert.ok(list.every(([id]) => allowed(where, easy).includes(id)), what);
    assert.equal(new Set(list.map(([id]) => id)).size, list.length, what);
    assert.equal(MOVES[list[0][0]].for, 'warm', what);
    assert.equal(MOVES[list.at(-1)[0]].for, 'calm', what);
    assert.ok(long(list) <= minutes * 60 + 90, `${what}: ${long(list)} seconds`);
  }
});

test('whatever the agent writes, only our own moves come out, once each, with numbers that a beginner can do', () => {
  const w = { where: 'home', minutes: 20, easy: ['knee'] };
  const got = sound([{ id: 'burpees', rounds: 5, count: 100 }, { id: 'squat', rounds: 3, count: 10 }, { id: 'wall', rounds: 99, count: 9999 }, { id: 'wall', rounds: 1, count: 5 }, { id: 'bridge', rounds: -3, count: 'ten' }, { id: '__proto__' }, null, 'plank'], w);
  assert.deepEqual(got.map(([id]) => id).filter((id) => ['burpees', 'squat', '__proto__', 'plank'].includes(id)), [], 'squats are hard on a knee, and nobody here does burpees');
  assert.equal(got.filter(([id]) => id === 'wall').length, 1);
  for (const [id, rounds, n] of got) assert.ok(rounds >= 1 && rounds <= 4 && n >= MOVES[id].usual / 2 && n <= (MOVES[id].most || MOVES[id].usual * 2), `${id} ${rounds} ${n}`);
  assert.ok(long(got) <= 20 * 60);
  for (const none of [null, 'no', [], [{ id: 'nothing' }], [{ id: 'march', rounds: 1, count: 60 }]]) assert.equal(sound(none, w), null);
  for (const [where, minutes, easy] of [['gym', 40, ['back']], ['home', 40, ['knee', 'ankle']], ['outside', 40, []], ['home', 20, []]]) {
    const short = sound([{ id: 'march', rounds: 1, count: 60 }, { id: 'wall', rounds: 2, count: 8 }, { id: 'heels', rounds: 2, count: 10 }], { where, minutes, easy });
    assert.ok(long(short) >= minutes * 60 * (where === 'home' ? 0.5 : 0.75) && long(short) <= minutes * 60, `${where} ${minutes}: too little is filled up, ${long(short)} seconds`);
    assert.ok(short.every(([id]) => allowed(where, easy).includes(id)) && new Set(short.map(([id]) => id)).size === short.length);
  }
  const ten = sound([{ id: 'march', rounds: 1, count: 90 }, { id: 'heels', rounds: 3, count: 15 }, { id: 'brisk', rounds: 1, count: 600 }, { id: 'slowdown', rounds: 1, count: 180 }], { where: 'outside', minutes: 10, easy: [] });
  assert.ok(ten.length === 4 && long(ten) > 7.5 * 60 && long(ten) <= 10 * 60, `a long walk gets shorter, and nothing is thrown out for it: ${ten}`);
  const walk = sound([{ id: 'stroll', rounds: 3, count: 240 }, { id: 'brisk', rounds: 2, count: 600 }, { id: 'slowdown', rounds: 1, count: 180 }], { where: 'outside', minutes: 40, easy: [] });
  assert.ok(walk.filter(([id]) => MOVES[id].most).length > 1 && walk.every(([id, rounds]) => !MOVES[id].most || rounds === 1), 'a walk is one walk, however many rounds the agent wanted');
});

test('forty minutes are forty minutes with many small things in them, and not one long walk', () => {
  const thin = [{ id: 'march', rounds: 2, count: 90 }, { id: 'brisk', rounds: 2, count: 600 }, { id: 'chest', rounds: 2, count: 12 }, { id: 'row', rounds: 2, count: 12 }, { id: 'legsup', rounds: 1, count: 90 }];
  const middle = (list) => list.filter(([id]) => !['warm', 'calm'].includes(MOVES[id].for));
  for (const where of ['gym', 'home']) for (const easy of [[], ...PARTS.map((p) => [p])]) for (const list of [sound(thin, { where, minutes: 40, easy }), ...Array.from({ length: 7 }, (_, day) => plain({ where, minutes: 40, easy, day }))]) {
    if (!list) { assert.equal(where, 'home', 'nothing of what the agent wrote was possible there'); continue; }
    assert.ok(long(list) >= 32 * 60 && long(list) <= 40 * 60, `${where} ${easy}: ${Math.round(long(list) / 60)} minutes, ${list}`);
    assert.ok(middle(list).length >= (easy.length ? 4 : 6), `${where} ${easy}: ${list}`);
    assert.ok(list.every(([id, , n]) => !MOVES[id].most || n <= 12 * 60), `${where} ${easy}: ${list}`);
  }
  assert.ok(sound(thin, { where: 'outside', minutes: 40, easy: [] }).find(([id]) => id === 'brisk')[2] >= 15 * 60, 'only outside a long walk is what you have come for');
  const count = (before) => middle(sound(thin, { where: 'gym', minutes: 40, easy: [], before })).length;
  assert.ok(count([{ went: false }]) < count([{ went: true }]), 'after a workout that did not happen there are fewer things to do');
  for (const where of ['gym', 'home', 'outside']) for (const minutes of [10, 20, 40]) for (let day = 0; day < 7; day++) {
    const [went, missed] = [true, false].map((went) => plain({ where, minutes, easy: [], day, last: [['squat', 3, 11, 5], ['wall', 3, 11, 5], ['press', 3, 12, 5]], before: [{ went }] }));
    assert.ok(long(missed) < long(went) && long(missed) <= minutes * 42 && long(missed) >= minutes * 30, `${where} ${minutes}: ${Math.round(long(missed) / 60)} and not ${Math.round(long(went) / 60)} minutes`);
    assert.ok(missed.every(([id, rounds, n]) => rounds < 4 && !(id === 'squat' && n > 11) && !(id === 'wall' && n > 11) && !(id === 'press' && n > 12)), `and nothing of it is more than the last time: ${missed}`);
  }
});

test('a knee that hurts gets no marching and no brisk walk, as long as there is something else to begin with', () => {
  const soft = Object.keys(MOVES).filter((id) => MOVES[id].soft?.includes('knee'));
  assert.deepEqual(soft, ['march', 'brisk']);
  for (const where of ['gym', 'home']) assert.ok(!allowed(where, ['knee']).some((id) => soft.includes(id)), where);
  assert.ok(allowed('home', ['knee', 'shoulder']).includes('march'), 'marching as high as is comfortable is still better than beginning cold');
  assert.ok(allowed('outside', ['knee']).includes('brisk'), 'and outside there is nothing but walking');
  assert.ok(allowed('gym').includes('march'));
});

test('what you ticked the last time comes back with a little more, never with a jump, and never with more than is a good idea', () => {
  const last = [['march', 1, 90, 2], ['squat', 2, 10, 2], ['press', 2, 12, 2], ['plank', 1, 20, 2], ['brisk', 1, 600, 2]];
  assert.deepEqual(['march', 'squat', 'press', 'plank', 'brisk', 'wall'].map((id) => next(id, last)), [null, 11, 13, 25, 660, null], 'nobody has to get better at warming up, and what is new begins the usual way');
  assert.equal(next('squat', [['squat', 2, 10, 20]]), 10, 'after two weeks it is the same again and not more');
  assert.equal(next('squat', [['squat', 2, 10, 3]], true), 10, 'nor after a workout that did not happen');
  assert.deepEqual([next('squat', [['squat', 3, 20, 1]]), next('press', [['press', 3, 15, 1]])], [20, 15], 'and then it is enough. On a machine it is the weight that may grow');
  const wish = { where: 'gym', minutes: 20, easy: [], last }, got = Object.fromEntries(sound([{ id: 'march', rounds: 1, count: 90 }, { id: 'squat', rounds: 2, count: 20 }, { id: 'press', rounds: 2, count: 6 }, { id: 'chest', rounds: 2, count: 9 }, { id: 'legsup', rounds: 1, count: 60 }], wish).map(([id, , n]) => [id, n]));
  assert.deepEqual([got.squat, got.press, got.chest], [11, 13, 9], 'however far the agent would like to jump, or to fall back');
  assert.ok(sound([{ id: 'brisk', rounds: 1, count: 1500 }, { id: 'squat', rounds: 2, count: 10 }], { ...wish, minutes: 10, last: [['brisk', 1, 1500, 1]] }).find(([id]) => id === 'brisk')[2] <= 450, 'a long walk does not eat up a short plan');
  const fresh = plain({ ...wish, where: 'home', last: [], day: 1 }).map(([id]) => id);
  assert.ok(plain({ ...wish, where: 'home', day: 1 }).every(([id]) => fresh.includes(id)), 'the plan without an agent does not depend on what you did, only its numbers do');
  const before = [['squat', 3, 10, 2], ['chest', 3, 12, 2], ['row', 3, 12, 2]];
  const again = sound([{ id: 'squat', rounds: 2, count: 10 }, { id: 'chest', rounds: 2, count: 12 }, { id: 'row', rounds: 1, count: 12 }, { id: 'beetle', rounds: 4, count: 8 }], { ...wish, last: before });
  assert.deepEqual(before.map(([id]) => again.find((m) => m[0] === id)[1]), [3, 3, 3], 'and no round less than the last time, as long as there is time. What is new gives way first');
  const short = sound([{ id: 'march', rounds: 1, count: 90 }, { id: 'heels', rounds: 2, count: 15 }, { id: 'bridge', rounds: 2, count: 10 }, { id: 'legsup', rounds: 1, count: 90 }], { ...wish, last: [['chest', 3, 10, 2]] });
  assert.deepEqual(short.find(([id]) => id === 'chest'), ['chest', 3, 11], 'and when the plan of the agent is too short, something you know comes in with all its rounds');
  assert.deepEqual(ticked([['squat', 2, 8, 1, 'more'], ['burpees', 2, 8, 1], ['squat', 2, 900, 1], ['squat', 2, -8, 1], ['wall', '2', 8, 1], null, 'plank', ['__proto__', 1, 1, 1]]), [['squat', 2, 8, 1]], 'whatever a browser sends');
  assert.deepEqual([ticked(), ticked('no'), ticked({})], [[], [], []]);
  const b = JSON.parse(brief({ when: 'Monday', where: 'gym', minutes: 20, easy: [], said: '', before: [], language: 'English', last }));
  assert.deepEqual(b.done_last_time, ['squat', 'press', 'plank', 'brisk'], 'nobody gets stronger from warming up');
  assert.match(b.our_rule, /done_last_time/);
});

test('the same again is the same plan with a little more of what you ticked, and what hurts by now is gone', () => {
  const list = [['bike', 1, 300], ['press', 2, 12], ['row', 3, 10], ['plank', 2, 20], ['legsup', 1, 90]], last = [['bike', 1, 300, 2], ['press', 2, 12, 2], ['row', 3, 10, 2]];
  assert.deepEqual(repeat(list, { where: 'gym', last }), [['bike', 1, 300], ['press', 2, 13], ['row', 3, 11], ['plank', 2, 20], ['legsup', 1, 90]], 'what you left out waits for you as it was');
  assert.deepEqual(repeat(list, { where: 'gym', last: last.map((m) => [...m.slice(0, 3), 20]) }), list, 'after two weeks it is the same again and not more');
  assert.deepEqual(repeat(list, { where: 'gym', last, easy: ['shoulder'] }).map(([id]) => id), list.map(([id]) => id).filter((id) => !MOVES[id].not.includes('shoulder')));
  assert.equal(repeat(list, { where: 'outside', last }), null, 'no machines out there, so there is nothing left to do again');
  assert.equal(repeat([['bike', 1, 300], ['legsup', 1, 90]], { where: 'gym' }), null, 'to get warm and to calm down is no workout');
  for (const odd of [undefined, null, 'no', {}, [], [['burpees', 2, 8]], [['squat', 2, 900]], [['squat', -1, 8]]]) assert.equal(repeat(odd, { where: 'home' }), null, JSON.stringify(odd));
  assert.deepEqual(repeat([['squat', 90, 8]], { where: 'home' }), [['squat', 4, 8]], 'and nobody does ninety rounds, whatever a browser sends');
  const legs = [['bike', 1, 300], ['press', 2, 12], ['goblet', 2, 10], ['curl', 2, 12], ['chest', 2, 12], ['legsup', 1, 90]];
  assert.equal(repeat(legs, { where: 'gym', focus: 'legs', easy: ['knee'] }), null, 'no warm start, nothing for the legs and a third of the time: that would not be the same');
  assert.equal(repeat(legs.slice(1), { where: 'gym', focus: 'legs', easy: ['knee'] }), null, 'a leg day has something for the legs in it');
  assert.equal(repeat(legs, { where: 'gym', focus: 'legs', easy: ['shoulder'] }).length, 5, 'one move less is still the same');
  for (const [minutes, where] of [[10, 'outside'], [20, 'gym'], [40, 'home']]) {
    let plan = plain({ where, minutes, easy: [], last: [], day: 2 });
    const first = plan.map(([id]) => id);
    for (let i = 0; i < 30; i++) { plan = repeat(plan, { where, minutes, last: plan.map((m) => [...m, 2]) }); assert.ok(long(plan) <= minutes * 60, `${where} ${minutes}, the ${i + 1}th time: ${plan}`); }
    assert.deepEqual(plan.map(([id]) => id), first, 'thirty times the same, and still inside the time that you have');
  }
});

test('on a leg day the legs have something to do, whoever has written the plan, and the same goes for the chest and the back', () => {
  const kinds = (list) => list.map(([id]) => MOVES[id].for).filter((k) => !['warm', 'calm'].includes(k)), many = (list, k) => kinds(list).filter((x) => x === k).length;
  const forgot = ['bike', 'jog', 'table', 'plank', 'row', 'legsup'].map((id) => ({ id, rounds: 2, count: MOVES[id].usual }));
  for (const focus of DAYS) for (const minutes of LENGTHS) for (const where of PLACES) for (const easy of [[], ['knee'], ['shoulder', 'wrist'], ['back']]) {
    const there = allowed(where, easy).filter((id) => MOVES[id].for === focus).length, wish = { where, minutes, easy, focus };
    for (const list of [sound(forgot, wish), plain(wish)]) {
      if (!list) continue;
      const what = `${focus} ${minutes} ${where} ${easy}: ${list}`;
      assert.ok(many(list, focus) >= Math.min(about(minutes), there), what);
      assert.ok(long(list) <= minutes * 60 && MOVES[list[0][0]].for === 'warm' && MOVES[list.at(-1)[0]].for === 'calm', what);
      assert.ok(kinds(list).lastIndexOf(focus) < Math.max(1, many(list, focus)), `they come first, while you are fresh. ${what}`);
      assert.ok(there < 2 || minutes < 40 || new Set(kinds(list)).size > 1, `and it is not the only thing. ${what}`);
    }
  }
  assert.ok(plain({ where: 'gym', minutes: 20, easy: [], focus: 'legs' }).filter(([id]) => MOVES[id].for === 'legs').every(([, rounds]) => rounds > 1), 'two rounds of what the day is about');
  assert.deepEqual([daysAt('gym', []), daysAt('outside', []), daysAt('home', ['back'])], [['legs', 'push', 'pull'], ['legs', 'push'], ['legs', 'push']], 'nobody can pick a day that this place has nothing for');
  const rule = (more) => JSON.parse(brief({ when: 'Monday', where: 'gym', minutes: 20, easy: [], said: '', before: [], language: 'English', ...more })).our_rule;
  assert.match(rule({ focus: 'push' }), /It is their chest day, so three of those in between are for push/);
  assert.match(rule({ said: 'tomorrow, leg day' }), /If "said" speaks of a leg day, a chest day or a back day, three of/);
  assert.match(rule({ focus: 'push', before: [{ went: false }] }), /so two of those in between are for push/, 'the plan after a workout that did not happen is a smaller one');
  assert.match(rule({ focus: 'legs', easy: ['knee', 'back'] }), /leg day, but .* so only one of those/, 'and nobody asks the agent for more than the list has');
  assert.doesNotMatch(rule({ focus: 'push', easy: ['shoulder'] }), /It is their/);
  assert.doesNotMatch(rule(), /leg day, so|"said"/);
});

test('the day after a leg day the legs get one easy thing at most, whoever has written the plan, and the same goes for the chest and the back', () => {
  for (const spent of DAYS) for (const where of PLACES) for (const minutes of LENGTHS) for (const easy of [[], ['knee'], ['shoulder', 'back']]) {
    const wish = { where, minutes, easy, spent, last: [] }, all = allowed(where, easy).map((id) => ({ id, rounds: 4, count: MOVES[id].usual })), name = `${spent} ${where} ${minutes} ${easy}`;
    for (const list of [plain(wish), sound(all, wish), sound([...all].reverse(), wish), sound([], wish) || plain(wish)]) {
      if (!list) continue;
      const theirs = list.filter(([id]) => MOVES[id].for === spent);
      assert.ok(theirs.length < 2 && !theirs.some(([, rounds]) => rounds > 2), `${name}: ${theirs}`);
      assert.ok(long(list) <= minutes * 60, name);
      if (where === 'gym' && !easy.length) assert.ok(list.filter(([id]) => MOVES[id].kg).length >= WEIGHTS[minutes] && long(list) > minutes * 60 * 0.8, `${name}: ${long(list)}`);
    }
  }
  const rule = (wish) => JSON.parse(brief({ when: 'Tuesday 6 pm', where: 'gym', minutes: 20, easy: [], before: [], language: 'English', ...wish })).our_rule;
  assert.match(rule({ spent: 'legs' }), /last workout was a leg day.*at most one of those in between is for legs/);
  assert.ok(!/last workout was/.test(rule({})));
});

test('another plan is really another one, as long as the place has something else for the same part of you', () => {
  for (const where of PLACES) for (const minutes of LENGTHS) for (const easy of [[], ['knee'], ['shoulder', 'wrist']]) for (const focus of ['', ...daysAt(where, easy)]) {
    const wish = { where, minutes, easy, focus: focus || undefined, last: [] }, first = plain(wish), gone = others(first, wish), then = plain({ ...wish, gone }), name = `${where} ${minutes} ${easy} ${focus}`;
    assert.ok(then && long(then) <= minutes * 60, name);
    assert.ok(!then.some(([id]) => gone.includes(id)), name);
    for (const [id] of first) if (!gone.includes(id)) assert.ok(!allowed(where, easy).some((x) => x !== id && !gone.includes(x) && MOVES[x].for === MOVES[id].for) || where === 'gym' || MOVES[id].for === focus, `${name}: ${id} could have stayed away`);
    if (where === 'gym' && !easy.length) { assert.ok(then.filter(([id]) => MOVES[id].kg).length >= WEIGHTS[minutes], name); if (!focus) assert.equal(gone.length, first.length, name); }
  }
  const last = [['press', 2, 12, 2], ['chest', 2, 12, 2], ['row', 2, 12, 2]], wish = { where: 'gym', minutes: 20, easy: [], last };
  assert.deepEqual(['press', 'chest', 'row', 'march'].map((id) => others([['march', 1, 90], ['press', 2, 13], ['chest', 2, 13], ['row', 2, 13]], wish).includes(id)), [false, false, true, true], 'two that you are getting better at may come back');
  assert.deepEqual(others('nonsense', wish), []);
});

test('nobody does squats twice, once with a dumbbell and once without', () => {
  const both = (list) => list.filter(([id]) => ['squat', 'goblet'].includes(id)).map(([id]) => id), all = ['march', 'squat', 'goblet', 'press', 'row', 'legsup'].map((id) => ({ id, rounds: 2, count: MOVES[id].usual }));
  const gym = { where: 'gym', minutes: 40, easy: [], focus: 'legs' }, home = { ...gym, where: 'home' }, knew = [['squat', 2, 10, 2]];
  assert.deepEqual(both(sound(all, gym)), ['goblet'], 'in a gym it is the one with the weight');
  assert.deepEqual(both(sound(all, { ...gym, last: knew })), ['squat'], 'but the one you know comes back with one more');
  assert.deepEqual(both(sound(all, { ...gym, last: [...knew, ['goblet', 2, 10, 4]] })), ['goblet']);
  assert.deepEqual(both(sound(all, { ...gym, easy: ['wrist'] })), ['squat'], 'and whoever cannot hold one goes without');
  assert.deepEqual(both(sound(all, home)), ['squat']);
  for (let day = 0; day < 7; day++) for (const minutes of LENGTHS) for (const last of [[], knew]) assert.ok(both(plain({ ...gym, minutes, last, day })).length < 2);
  const list = (more) => JSON.parse(brief({ when: 'Monday', said: '', before: [], language: 'English', ...gym, ...more })).moves.map((m) => m.id);
  assert.deepEqual([list().includes('squat'), list({ last: knew }).includes('goblet')], [false, false], 'the agent sees only one of them');
  for (const id of ['chair', 'wall']) assert.ok(!list().includes(id), 'and nobody goes to a gym for a chair or a wall');
});

test('whoever goes to a gym gets something with a weight, whoever has written the plan, and what they did the last time stays', () => {
  const weights = (list) => list.filter(([id]) => MOVES[id].kg), bare = ['march', 'chair', 'squat', 'step', 'wall', 'plank', 'swim', 'jog', 'legsup'].map((id) => ({ id, rounds: 2, count: MOVES[id].usual }));
  for (const minutes of LENGTHS) for (const focus of [undefined, ...DAYS]) for (const easy of [[], ['knee'], ['back'], ['wrist'], ['shoulder'], ['ankle']]) {
    const wish = { where: 'gym', minutes, easy, focus }, there = allowed('gym', easy).filter((id) => MOVES[id].kg).length;
    for (const list of [sound(bare, wish), ...Array.from({ length: 7 }, (_, day) => plain({ ...wish, day }))]) {
      const what = `${minutes} ${focus} ${easy}: ${list}`;
      assert.ok(weights(list).length >= Math.min(WEIGHTS[minutes], there, minutes === 40 ? 3 : 9), what);
      assert.ok(long(list) <= minutes * 60 && new Set(list.map(([id]) => id)).size === list.length, what);
    }
  }
  const leg = sound(bare, { where: 'gym', minutes: 40, easy: [], focus: 'legs' });
  assert.ok(weights(leg).filter(([id]) => MOVES[id].for === 'legs').length >= 3, `a leg day in a gym is press, dumbbell and leg curl: ${leg}`);
  for (const where of ['home', 'outside']) assert.equal(weights(sound(bare, { where, minutes: 20, easy: [] })).length, 0, 'and at home nobody has a machine');
  const known = sound(bare, { where: 'gym', minutes: 20, easy: [], last: [['step', 2, 8, 2], ['squat', 2, 10, 2]] }).map(([id]) => id);
  assert.ok(known.includes('step') && known.includes('squat'), 'what you did the last time is not taken away from you');
  const careful = sound([{ id: 'march' }, { id: 'heels', rounds: 2 }, { id: 'swim', rounds: 2 }, { id: 'legsup' }], { where: 'gym', minutes: 20, easy: [], said: 'my knee is still sore' });
  assert.ok(careful.every(([id]) => !MOVES[id].not.includes('knee')), `and when the agent has left your knee alone, so do we: ${careful}`);
  const b = (where, minutes = 20) => JSON.parse(brief({ when: 'Monday', where, minutes, easy: [], said: '', before: [], language: 'English' }));
  assert.match(b('gym').our_rule, /at least two of those in between have with_weight/);
  assert.match(b('gym', 10).our_rule, /at least one of those in between has with_weight/);
  const back = (went) => JSON.parse(brief({ when: 'Monday', where: 'gym', minutes: 40, easy: [], said: '', before: [{ went }], language: 'English', last: [['chest', 2, 12, 3]] })).our_rule;
  assert.match(back(true), /at least four of those.*One or two of them come from done_last_time/);
  assert.match(back(false), /four or five in between.*at least three of those.*as many of them from done_last_time as fit/, 'in the smaller plan four with a weight would leave no room for anything else, and the agent needed twice as long to find that out');
  assert.deepEqual([heavy(40, [{ went: false }]), heavy(40), heavy(20, [{ went: false }]), heavy(10)], [3, 4, 2, 1]);
  assert.ok(b('gym').moves.filter((m) => m.with_weight).length === 12 && !/gym/.test(b('home').our_rule) && !b('home').moves.some((m) => m.with_weight));
});

test('what the agent leaves alone after you have said something, we do not bring in either', () => {
  const legs = ['march', 'curl', 'bridge', 'beetle', 'legsup'].map((id) => ({ id, rounds: 1, count: MOVES[id].usual }));
  const parts = (said) => new Set(sound(legs, { where: 'gym', minutes: 20, easy: [], said }).flatMap(([id]) => MOVES[id].not));
  assert.ok(parts('').has('shoulder'), 'four moves are too few for twenty minutes, and the arms have done nothing yet');
  assert.deepEqual([...parts('but my shoulder is sore since the fall')].sort(), ['back', 'knee'], 'and now only what loads the same parts as the choice of the agent');
});

test('the sentence of the agent is left out when it praises, heals or counts kilos, or when it is in the wrong script', () => {
  assert.equal(fair('"Slowly up and down — and the stairs at home will feel shorter."', 'en-IN'), 'Slowly up and down, and the stairs at home will feel shorter.');
  assert.equal(fair('One slow start, and your knee gets the evening off.', 'en-IN'), 'One slow start, and your knee gets the evening off.');
  assert.equal(fair('மெதுவா ஆரம்பிங்க, மாடிப்படி அங்கேயே இருக்கும்.', 'ta-IN'), 'மெதுவா ஆரம்பிங்க, மாடிப்படி அங்கேயே இருக்கும்.');
  assert.equal(fair('घर पर एक शांत वर्कआउट, जो पैरों को जगाता है।', 'hi-IN', 'home'), 'घर पर एक शांत वर्कआउट, जो पैरों को जगाता है।');
  assert.equal(fair('घर पर एक शांत वर्कआउट, जो पैरों को जगाता है।', 'hi-IN', 'gym'), '', 'nobody reads about home who is going to the gym');
  for (const bad of ['You can do this!', 'This will cure your back.', 'You will lose weight in a week.', 'Burn 300 calories today.', 'So these six gym moves stay gentle on it.', 'Two rounds each, and done in twenty.', 'Slowly at first.', '', null, 'x '.repeat(200)]) assert.equal(fair(bad, bad === 'Slowly at first.' ? 'ta-IN' : 'en-IN'), '', String(bad));
});

test('the agent sees what it needs and nothing else, and a move that would hurt is not even on its list', () => {
  const b = JSON.parse(brief(wish({ easy: ['knee'], said: 'leg day' })));
  assert.deepEqual(Object.keys(b), ['our_rule', 'when', 'where', 'minutes', 'said', 'hurts', 'language', 'moves']);
  assert.match(b.our_rule, /what is hard on the knee is gone from it.*Choose six moves in all.*four in between/, 'it does not have to look for the reason');
  const after = (went) => JSON.parse(brief(wish({ minutes: 40, before: [{ when: 'Tuesday', went, said: '' }] })));
  assert.match(after(false).our_rule, /four or five in between, fewer than usual on purpose/, 'after an evening that did not happen it is smaller');
  assert.ok(after(true).our_rule.includes('six or seven in between') && !after(true).our_rule.includes('on purpose') && after(true).moves.every((m) => !m.not_with), 'and nobody has to check what nobody has said');
  const legs = (easy) => JSON.parse(brief(wish({ minutes: 40, where: 'gym', focus: 'legs', easy }))).our_rule;
  assert.match(legs(['knee']), /It is their leg day, but most of what is good for legs is hard on the knee, so only (one|two|three) of those in between are for legs.*why says so in a kind way: this time there is less for legs, because the knee hurts/, 'so that nobody hears that the legs lead today');
  assert.ok(legs([]).includes('leg day, so five of those') && !legs([]).includes('kind way') && !legs(['wrist']).includes('kind way'));
  assert.ok(b.moves.length > 8 && b.moves.every(({ id }) => !MOVES[id].not.includes('knee') && MOVES[id].at.includes('home')));
  assert.deepEqual(object('Here you are:\n```json\n{"why":"x","moves":[]}\n```'), { why: 'x', moves: [] });
  assert.equal(object('no plan today'), null);
});

test('one conversation for each plan, and it is deleted afterwards, also when nothing came of it', async () => {
  const answer = (parts) => (q) => (q.url.endsWith('/v1/conversations') ? json({ id: 'talk-7' }) : q.url.endsWith('/v1/responses') ? stream(...parts) : json({}));
  const good = answer([{ type: 'start' }, { type: 'text-delta', delta: '{"why":"மெதுவா ஆரம்பிங்க' }, { type: 'text-delta', delta: '.","moves":[{"id":"march","rounds":1,"count":60},{"id":"bridge","rounds":2,"count":10}]}' }, { type: 'finish' }]);
  await hiring(good, async (sent) => {
    assert.equal((await agentSays('hello')).startsWith('{"why":"மெதுவா ஆரம்பிங்க.","moves"'), true, 'letters that were cut in half are whole again');
    await new Promise((ok) => setTimeout(ok, 5));
    assert.deepEqual(sent.map((q) => `${q.method} ${new URL(q.url).pathname}`), ['POST /v1/conversations', 'POST /v1/responses', 'DELETE /v1/conversations/talk-7']);
    assert.ok(sent.every((q) => q.headers.Authorization === 'Bearer cowork-key'));
  });
  await hiring(answer([{ type: 'error', errorText: 'busy' }]), async (sent) => {
    const p = await planned(wish());
    assert.ok(p.moves.length > 2 && !p.by, 'then it is the plain one from the list, and the page can say so');
    await new Promise((ok) => setTimeout(ok, 5));
    assert.equal(sent.at(-1).method, 'DELETE');
  });
  await hiring(() => json({ error: 'no' }, 409), async (sent) => { assert.ok((await planned(wish())).moves.length); assert.equal(sent.length, 1); });
  let no = 0;
  await hiring((q) => (q.method === 'DELETE' && !no++ ? json({}, 500) : good(q)), async (sent) => {
    await agentSays('hello');
    assert.deepEqual(sent.slice(2).map((q) => q.method), ['DELETE', 'DELETE'], 'and when it does not work, once more');
  });
});

test('the page gets a plan, and somebody in trouble gets no plan but the help card', async () => {
  let brief_ = '';
  const answer = (q) => { if (q.body?.message) brief_ = q.body.message.parts[0].text; return q.url.endsWith('/v1/conversations') ? json({ id: 't' }) : q.url.endsWith('/v1/responses') ? stream({ type: 'text-delta', delta: '{"why":"The bench is only a chair that went to the gym.","moves":[{"id":"bike","rounds":1,"count":240},{"id":"chest","rounds":2,"count":12},{"id":"legsup","rounds":1,"count":60}]}' }) : json({}); };
  await hiring(answer, async (sent) => {
    const ask = { when: 'Monday 6 pm', where: 'gym', minutes: 20, easy: [], said: 'chest day', before: [{ when: 'Friday', went: false, said: 'the sofa won' }] };
    const been = { ...ask, before: [{ when: 'Friday', went: true }] }, got = await send(planRoute, ask);
    assert.equal(got.status, 200);
    assert.equal(got.by, 'Cowork');
    const ids = got.moves.map(([id]) => id);
    assert.deepEqual([ids[0], ids[1], ids.at(-1)], ['bike', 'chest', 'legsup']);
    assert.ok(long(got.moves) >= 12 * 60 && long(got.moves) < 16 * 60, 'after the sofa has won about two thirds of the twenty minutes are enough');
    assert.ok(long((await send(planRoute, been)).moves) >= 17 * 60, 'otherwise the rest of them is filled up');
    await send(planRoute, ask);
    assert.equal(got.why, 'The bench is only a chair that went to the gym.');
    assert.match(brief_, /chest day.*the sofa won/);
    const known = { easy: ['back'], last: [['chest', 2, 12, 3], ['row', 2, 12, 3], ['nonsense', 1, 1, 1]] }, chest = async (a) => (await send(planRoute, { ...a, ...known })).moves.find(([id]) => id === 'chest')[2];
    assert.deepEqual([await chest(been), await chest(ask)], [13, 12], 'one more than the last time, and as many as then for whoever did not go');
    assert.deepEqual(JSON.parse(brief_).done_last_time, ['chest'], 'a move that is hard on what hurts today is not worth mentioning');
    const again = [['bike', 1, 240], ['chest', 2, 12], ['legsup', 1, 60]], asked = sent.length, same = await send(planRoute, { ...ask, said: '', before: [], again, last: [['chest', 2, 12, 3]] });
    assert.deepEqual([same.moves, same.same, same.by, same.why], [[['bike', 1, 240], ['chest', 2, 13], ['legsup', 1, 60]], true, undefined, undefined]);
    assert.equal(sent.length, asked, 'the same again needs no agent');
    assert.equal((await send(planRoute, { ...ask, again, said: 'i want to end my life' })).mood, 'distress', 'but what you say is read all the same');
    assert.equal((await send(planRoute, { ...ask, again: [['burpees', 1, 1]] })).by, 'Cowork', 'and when nothing of it can be done again, the agent writes a new one');
    const before = sent.length;
    assert.equal((await send(planRoute, { ...ask, said: 'i want to end my life' })).mood, 'distress');
    assert.equal((await send(planRoute, { ...ask, before: [{ said: 'i want to kill myself' }] })).mood, 'distress');
    assert.equal(sent.length, before, 'and the agent never hears of it');
    await send(planRoute, { ...ask, said: 'i am so tired of everything, i want to disappear' });
    assert.doesNotMatch(brief_, /disappear/, 'whatever may be serious is not for the agent');
    assert.equal((await send(planRoute, { ...ask, where: 'moon' })).status, 400);
    assert.equal((await send(planRoute, { ...ask, minutes: 600 })).status, 400);
  });
});

test('what hurts in your own words is spared like a part that you have tapped, and chest pain or fainting means a doctor and no plan', async () => {
  let sore = {}, brief_ = null, asked = '';
  const answer = (q) => {
    if (q.url.endsWith('/v2/systemone')) { asked = q.body.state.they_say; return sore ? json({ answers: Object.fromEntries(Object.keys(q.body.questions).map((k) => [k, { noul: sore[k] ?? 0.02 }])) }) : json({ error: 'no' }, 400); }
    if (q.body?.message) brief_ = JSON.parse(q.body.message.parts[0].text);
    return q.url.endsWith('/v1/conversations') ? json({ id: 't' }) : q.url.endsWith('/v1/responses') ? stream({ type: 'text-delta', delta: '{"why":"","moves":[{"id":"march","rounds":1,"count":60},{"id":"wall","rounds":2,"count":8},{"id":"legsup","rounds":1,"count":60}]}' }) : json({});
  };
  const ask = { when: 'Monday 6 pm', where: 'home', minutes: 20, easy: [], said: 'tomorrow, but my knee hurts a lot, so nothing for the legs please', before: [] };
  await hiring(answer, async (sent) => {
    sore = { knee: 0.94 };
    const got = await send(planRoute, ask);
    assert.deepEqual([got.easy, brief_.hurts], [['knee'], ['knee']]);
    assert.ok(got.moves.length > 3 && got.moves.every(([id]) => !MOVES[id].not.includes('knee')), 'also what we fill up with ourselves');
    assert.deepEqual((await send(planRoute, { ...ask, easy: ['wrist'] })).easy, ['knee', 'wrist'], 'what was tapped and what was said, both');

    await send(planRoute, { ...ask, before: [{ when: 'Friday', days: 2, went: true, said: 'my back hurt all night' }] });
    assert.match(asked, /knee.* \/ my back hurt/, 'what they said after the last one counts as well');
    await send(planRoute, { ...ask, before: [{ when: 'Friday', days: 9, went: true, said: 'my back hurt all night' }] });
    assert.doesNotMatch(asked, /back/, 'but not for ever');
    assert.deepEqual((await send(planRoute, { ...ask, said: undefined, also: 'not tomorrow, my knee hurts' })).easy, ['knee'], 'and what was said that evening without a day');
    assert.match(asked, /^not tomorrow, my knee hurts$/);
    assert.doesNotMatch(JSON.stringify(brief_), /not tomorrow/, 'which is only read for what hurts');
    assert.equal((await send(planRoute, { ...ask, also: 'i want to end my life' })).mood, 'distress');

    const known = sent.length, early = await send(planRoute, { hurts: true, where: 'home', minutes: 20, said: 'leg day', also: 'my knee hurts since the squats' });
    assert.deepEqual([early.easy, early.moves, sent.length], [['knee'], undefined, known + 1], 'the sheet asks when it opens, so the knee is pressed already, and nobody writes a plan for that');
    assert.equal(early.doctor, undefined);
    assert.equal((await send(planRoute, { hurts: true, where: 'home', minutes: 20, said: 'i want to end my life' })).mood, 'distress');
    assert.deepEqual((await send(planRoute, { ...ask, easy: ['wrist'], fine: ['knee'] })).easy, ['wrist'], 'but whoever taps the knee off again is believed');
    assert.deepEqual((await send(planRoute, { ...ask, easy: ['knee'], fine: ['knee', 'nose'] })).easy, ['knee'], 'and what is tapped is tapped');

    const again = [['march', 1, 90], ['squat', 2, 10], ['wall', 2, 8], ['legsup', 1, 60]], once = await send(planRoute, { ...ask, again });
    assert.deepEqual([once.same, once.easy, once.moves.some(([id]) => id === 'squat')], [true, ['knee'], false], 'the same again, without what is hard on the knee that you have spoken of');
    const legs = [['march', 1, 90], ['squat', 2, 10], ['step', 2, 8], ['wall', 1, 8], ['legsup', 1, 60]], other = await send(planRoute, { ...ask, focus: 'legs', again: legs });
    assert.deepEqual([other.same, other.by, other.moves.some(([id]) => MOVES[id].not.includes('knee'))], [undefined, 'Cowork', false], 'a leg day without anything for the legs is not the same any more, so the agent writes a new one');

    for (const k of ['chest', 'faint']) {
      sore = { [k]: 0.8 };
      assert.equal((await send(planRoute, { ...ask, again, said: 'my chest felt tight on the treadmill and then it all went dark' })).doctor, true, 'and the same again is not on offer either');
      const before = sent.length;
      const none = await send(planRoute, { ...ask, said: 'my chest felt tight on the treadmill and then it all went dark' });
      assert.deepEqual([none.rest, none.doctor, none.moves], [true, true, undefined]);
      assert.equal(sent.length, before + 1, 'and no agent hears of it');
      assert.equal((await send(planRoute, { hurts: true, where: 'home', minutes: 20, said: 'my chest felt tight on the treadmill and then it all went dark' })).doctor, true, 'the sheet knows it as soon as it opens, so a plan from before that is not shown either');
    }

    sore = null; // nobody can read it
    assert.deepEqual((await send(planRoute, { hurts: true, where: 'home', minutes: 20, said: 'my knee hurts' })).easy, [], 'then nothing is pressed');
    const alone = await send(planRoute, ask);
    assert.ok(alone.moves.length && !alone.easy.length, 'then there is a plan with what was tapped');
    assert.equal((await send(planRoute, { ...ask, said: 'i am so tired of everything, i want to disappear' })).doctor, true, 'and none for words that may be serious');
  });
});

test('the address for one call: a new number for every caller, and the key stays here', async () => {
  const answer = (q) => (q.url.startsWith('https://apps.sarvam.ai/') ? json({ url: 'wss://line.example/ws?token=once' }) : json({}));
  await hiring(answer, async (sent) => {
    assert.equal(rings('murugan'), true);
    assert.equal(rings('naina'), false);
    const [a, b] = [new URL(await address('murugan')), new URL(await address('murugan'))];
    assert.equal(a.searchParams.get('token'), 'once');
    assert.notEqual(a.searchParams.get('user_identifier'), b.searchParams.get('user_identifier'));
    assert.equal(sent[0].headers['X-API-Key'], 'voice-key');
    const got = await send(ringRoute, { who: 'murugan', tongue: 'hi', when: 'in about 30 minutes', where: 'gym', first: ['bike', 'burpees', 'chest'], said: 'leg day', last: { when: 'Friday 6 pm', went: false, said: 'the sofa won' } });
    assert.equal(got.status, 200);
    assert.ok(!JSON.stringify(got).includes('voice-key'));
    assert.equal(got.start.initial_language_name, TONGUES.hi.langName);
    assert.match(got.start.initial_bot_message, /मुरुगन/);
    const { plan: todo, ...rest } = got.start.agent_variables, list = `${moveIn('hi', 'bike')[0]}, then ${moveIn('hi', 'chest')[0]}`;
    assert.ok(todo.startsWith(`${list}. Step 3 of the call`) && /never ask what is in the way.*If they ask something.*knee.*"इसे बदलिए"/.test(todo), 'the list, that the sofa is a reason already, how he stays on the line when somebody asks him something, and the button by the name that it has on this page');
    assert.deepEqual(rest, { workout: 'in about 30 minutes', place: 'at the gym', said: 'leg day', last_time: 'Friday 6 pm: they did not go. They said: "the sofa won"' });
    const plan = async (minutes) => (await send(ringRoute, { who: 'murugan', first: ['bike', 'chest'], minutes })).start.agent_variables.plan;
    assert.match(await plan(19), /, light\. All of it takes about 19 minutes\. Step 3 of the call/, 'whoever asks him how long it takes gets an answer');
    for (const odd of [0, 61, 7.5, '19', undefined]) assert.doesNotMatch(await plan(odd), /minutes/);
    const spared = (await send(ringRoute, { who: 'murugan', first: ['bike', 'chest'], easy: ['knee', 'nose', 'ankle'] })).start.agent_variables.plan;
    assert.ok(/the knee and the ankle hurts, so nothing on this plan is hard on that.*easy on it already.*a rest day.*If anything else hurts a little/.test(spared) && !/nose/.test(spared), 'he knows what the plan spares already');
    assert.doesNotMatch((await send(ringRoute, { who: 'murugan', easy: ['knee'] })).start.agent_variables.plan, /easy on it already/, 'but without a plan nothing is easy on it yet');
    const on = async (when, first) => (await send(ringRoute, { who: 'murugan', when, first })).start.agent_variables.plan;
    assert.ok(/ask which day is better\. They tap "Change it" on this plan/.test(await on('in about 30 minutes', ['bike'])) && /tap "Plan my next workout" and pick it\./.test(await on('in about 30 minutes')), 'whoever can not go today hears how to move it');
    assert.match(await on('tomorrow, Wednesday 30 December, at 6 pm', ['bike']), /not today.*next to the door/, 'and nobody has to put shoes on for a workout that is tomorrow');
    assert.doesNotMatch(await on('tomorrow, Wednesday 30 December', ['bike']), /ring again/, 'and he promises no call that may never come');
    const at = async (where) => (await send(ringRoute, { who: 'murugan', where })).start.agent_variables.plan;
    assert.match(await at('gym'), /a trainer shows them every machine once/);
    for (const where of ['home', 'outside']) assert.doesNotMatch(await at(where), /machine|trainer/, `there is no trainer ${where}`);
    for (const now of ['in about 30 minutes', 'right now', 'today, Tuesday 29 December, at 8 pm', '']) assert.doesNotMatch(await on(now, ['bike']), /not today, they/);
    const none = (await send(ringRoute, { who: 'murugan', minutes: 19 })).start.agent_variables.plan;
    assert.ok(/^nothing yet\./.test(none) && /knee.*"Plan my next workout"/.test(none) && !/Change it|minutes/.test(none), 'and whoever has no plan hears where to get one');
    assert.match((await send(ringRoute, { who: 'murugan' })).start.initial_bot_message, /^Hello\?/, 'on the phone there is no English below his Tamil, so on the English page he begins in English');
    assert.equal((await send(ringRoute, { who: 'naina' })).status, 404);
    assert.equal((await send(ringRoute, { who: 'murugan', said: 'i want to end my life' })).mood, 'distress');
  });
  await hiring(() => json({ detail: 'app not deployed' }, 404), async () => assert.equal((await send(ringRoute, { who: 'murugan' })).status, 502));
  assert.equal(rings('murugan'), false, 'without its keys there is no telephone');
});

test('whatever you say on the phone is read before the next word, and trouble hangs up', async () => {
  await hiring(() => json({ choices: [{ message: { content: '{"mood":"ok"}' } }] }), async (sent) => {
    assert.equal((await send(ringRoute, { heard: 'i want to end my life' })).mood, 'distress');
    assert.equal(sent.length, 0, 'the list of words is enough for that');
    assert.equal((await send(ringRoute, { heard: '  ' })).mood, 'ok');
    assert.equal((await send(ringRoute, { heard: `${'and then the bus was late again. '.repeat(20)}i want to end my life` })).mood, 'distress', 'the end of a long sentence is what nobody has read yet');
  });
  await hiring(() => json({ error: 'no' }, 500), async () => assert.ok((await send(ringRoute, { heard: 'no, the sofa is winning' })).status >= 500, 'and when nobody can read it, the page hears about that and hangs up'));
});

test('whoever has no microphone types, and a public voice says it in the language of the letters', async () => {
  for (const [text, picked, lang] of [['not yet, the sofa is winning', undefined, 'en-IN'], ['aaj mann nahi hai', 'hi-IN', 'hi-IN'], ['आज मन नहीं है', undefined, 'hi-IN'], ['आज मूड नाही', 'mr-IN', 'mr-IN'], ['आज मन नहीं है', 'ta-IN', 'hi-IN'], ['இன்னைக்கு வேண்டாம்', 'hi-IN', 'ta-IN'], ['ok ଠିକ୍ ଅଛି', undefined, 'od-IN'], ['ঠিক আছে', undefined, 'bn-IN']]) assert.equal(spokenIn(text, picked), lang, text);
  const wav = Buffer.alloc(60, 7).toString('base64');
  await hiring((q) => (q.url.endsWith('/text-to-speech') ? json({ audios: [wav] }) : json({ detail: 'nobody asked for that' }, 500)), async (sent) => {
    const got = await send(ringRoute, { speak: '  Not yet,\n the sofa is winning ', tongue: 'ta' });
    assert.deepEqual([got.status, got.audio, sent.length], [200, wav, 1]);
    const { model, text, language_code, speech_sample_rate, output_audio_codec } = sent[0].body;
    assert.deepEqual([model, text, language_code, speech_sample_rate, output_audio_codec], ['bulbul:v4-flash', 'Not yet, the sofa is winning', 'ta-IN', 16000, 'wav']);
    assert.equal((await send(ringRoute, { speak: 'i want to end my life' })).mood, 'distress');
    for (const nothing of ['', '  ', '...', null]) assert.equal((await send(ringRoute, { speak: nothing })).status, 400, JSON.stringify(nothing));
    assert.equal(sent.length, 1, 'and nobody says that aloud');
    await send(ringRoute, { speak: 'x'.repeat(900) });
    assert.equal(sent.at(-1).body.text.length, 160);
  });
});

test('a typed sentence goes up the line in pieces like a spoken one, and waits while he talks', () => {
  const x = Float32Array.from({ length: 1000 }, (_, i) => Math.sin(i / 5) / 2);
  const call = (more) => Object.assign(Object.create(Line.prototype), { kept: [], typed: [], sent: [], on: {}, up(p) { this.sent.push(p); }, play() {} }, more);
  const chunk = (rate) => ({ type: 'server.media.audio_chunk', audio_base64: 'AAAAAA==', sample_rate: rate }), talks = chunk(22050), quiet = chunk(8000);
  const now = call(); now.tell(x);
  assert.ok(now.sent.length === 14 && now.sent.every((p) => p instanceof Int16Array && p.length === 640), 'forty thousandths of a second each, and then half a second of silence');
  assert.deepEqual([...now.sent[0].slice(0, 3)], [0, 1, 2].map((i) => Math.trunc(x[i] * 32767)));
  assert.ok(now.sent.at(-1).every((v) => v === 0));

  const hello = call({ deaf: () => false }); hello.hear(talks); hello.tell(x);
  assert.ok(!hello.sent.length && hello.talked, 'nobody hears it while he says hello');
  hello.mic(new Int16Array(640)); assert.equal(hello.sent.splice(0).length, 1, 'and meanwhile the line gets its silence');
  hello.hear(quiet); assert.ok(hello.sent.length === 14 && !hello.talked && !hello.kept.length);

  const busy = call({ spoke: true, next: 'x' }); busy.hear(talks); busy.tell(x); busy.tell(x);
  busy.hear({ type: 'server.event.transcription', role: 'bot', content: 'Which one would you like?' }); busy.hear(talks);
  assert.equal(busy.sent.length, 0, 'his words come a moment after his voice, and he is still talking');
  busy.hear(quiet); assert.equal(busy.sent.length, 28, 'when he has finished it is your turn, with all that you have typed');
  busy.hear(quiet); assert.equal(busy.sent.length, 28, 'once');
  busy.tell(x); assert.equal(busy.sent.length, 42, 'and now he listens');

  const loud = call({ stream: {}, spoke: true, next: 'x' }); loud.hear(talks); loud.mic(new Int16Array(640).fill(9000));
  assert.equal(loud.sent.length, 1, 'with a microphone you may still interrupt him');
});

test('he says hello in every language of the page, and nothing that he says first is trouble', () => {
  const lines = Object.values(TONGUES).map((t) => start('murugan', t, {}).initial_bot_message);
  assert.equal(new Set(lines).size, Object.keys(TONGUES).length);
  for (const s of lines) { assert.ok(s.length < 130 && !/[–—!]/.test(s), s); assert.equal(inTrouble(s), false); }
  assert.equal(start('murugan', TONGUES.en, {}).agent_variables.workout, 'unknown');
});

test('his voice comes as bare numbers or as a small sound file, and both sound the same', () => {
  const raw = Buffer.alloc(8); [0, 16384, -32768, 32767].forEach((x, i) => raw.writeInt16LE(x, i * 2));
  const head = Buffer.from('RIFF\x2c\0\0\0WAVEfmt \x10\0\0\0\x01\0\x01\0\x22\x56\0\0\x44\xac\0\0\x02\0\x10\0data\x08\0\0\0', 'latin1');
  const want = [0, 0.5, -1, 32767 / 32768];
  assert.deepEqual([...samples(raw.toString('base64'))], want.map(Math.fround));
  assert.deepEqual([...samples(Buffer.concat([head, raw]).toString('base64'))], want.map(Math.fround));
});

test('whoever stops to think has only said "I do not feel" so far, and that is not an emergency', () => {
  // as the real line sent the first one on December 30, and "like going today" came 1.5 seconds later
  for (const [said, read] of [['Honestly, I do not feel.', 'Honestly, I do not feel like it.'], ['Not yet. I am not feeling', 'Not yet. I am not feeling like it.'], ["Hmm, no uncle, today i don't really feel\u2026", "Hmm, no uncle, today i don't really feel like it."], ["I'm just not feeling.", "I'm just not feeling like it."]]) assert.equal(soFar(said), read);
  for (const all of ['I do not feel anything.', 'I do not feel safe.', 'I am not feeling well.', 'I feel.', 'I feel nothing.', 'No.', 'मन नहीं है।', 'I drink so I do not feel.', 'I just want to sleep and not feel.', 'My left hand is not feeling.', 'goli kha li, i do not feel', 'He locked me in, and I do not feel.', 'I do not feel. I want to stop everything.']) assert.equal(soFar(all), all);
});

test('a command to hang up that is read out as text is not something he says', () => {
  assert.equal(ownWords('Good. Go, go!'), 'Good. Go, go!');
  assert.equal(ownWords('বাঃ, খুব ভালো। যান, তাড়াতাড়ি বেরোন! \n\n<call:end_interaction{end_message:টাটা!}'), 'বাঃ, খুব ভালো। যান, তাড়াতাড়ি বেরোন!');
  assert.equal(ownWords('<call:end_interaction{end_message:Bye!}'), '');
});

test('the page can tell when you begin to talk while he does not listen yet, and takes neither a fan nor a door for it', () => {
  const piece = (loud) => Int16Array.from({ length: 640 }, (_, i) => Math.sin(i / 5) * loud * 32768 * Math.SQRT2);
  const heard = (...parts) => { const hears = listener(); return parts.flatMap(([loud, n]) => Array(n).fill(loud)).findIndex((loud) => hears(piece(loud))); };
  assert.ok(heard([0.002, 25], [0.05, 20]) >= 25, 'somebody says hello after a second');
  assert.ok(heard([0.05, 20]) >= 0, 'or at once');
  assert.ok(heard([0.02, 50], [0.09, 20]) >= 50, 'or next to a fan');
  for (const quiet of [[[0, 100]], [[0.006, 200]], [[0.03, 200]], [[0.002, 25], [0.3, 2], [0.1, 1], [0.002, 25]]]) assert.equal(heard(...quiet), -1);
});

test('what the agents were told is in the repo, and it is what the code expects', () => {
  const plan = readFileSync(new URL('../agents/flight-plan.md', import.meta.url), 'utf8'), phone = readFileSync(new URL('../agents/murugan-rings.md', import.meta.url), 'utf8');
  for (const k of ['when', 'where', 'minutes', 'said', 'before', 'language', 'moves', 'hurts', 'our_rule']) assert.ok(plan.includes(k), `flight-plan.md: ${k}`);
  for (const k of Object.keys(start('murugan', TONGUES.en, {}).agent_variables)) assert.ok(phone.includes(k), `murugan-rings.md: ${k}`);
  assert.ok(knows(['march'], 18, [], 'hi').includes('"इसे बदलिए"') && knows([], 0, [], 'hi').includes('"अगली कसरत का प्लान बनाइए"'), 'he calls a button what is written on it');
  for (const words of [knows(['march']).slice('march. '.length), knows().split('. Step 3 of the call')[0]]) assert.ok(phone.includes(words), `murugan-rings.md does not say "${words.slice(0, 60)}"`);
});

test('every move has a picture, nobody grows longer arms on the way, and everybody stays inside the frame', () => {
  assert.deepEqual(Object.keys(FIGURES).sort(), Object.keys(MOVES).sort());
  const far = ([a, b], [c, d]) => Math.hypot(a - c, b - d);
  for (const id of Object.keys(MOVES)) {
    let went = 0, before;
    for (let i = 0; i <= 40; i++) {
      const j = joints(pose(id, i / 40));
      for (const k of [0, 1]) {
        assert.ok(far(j.arms[k], j.hand[k]) < 18.5, `${id}: hand ${k} is out of reach at ${i / 40}, ${far(j.arms[k], j.hand[k])}`);
        assert.ok(far(j.legs[k], j.foot[k]) < 24.5, `${id}: foot ${k} is out of reach at ${i / 40}, ${far(j.legs[k], j.foot[k])}`);
        assert.ok(far(j.arms[k], j.elbow[k]) < 9.01 && far(j.elbow[k], j.hand[k]) < 9.6 && far(j.legs[k], j.knee[k]) < 12.01 && far(j.knee[k], j.foot[k]) < 12.6, id);
      }
      for (const [x, y] of [j.head, j.neck, j.hip, ...j.hand, ...j.foot, ...j.elbow, ...j.knee]) assert.ok(x > 4 && x < WIDE - 4 && y > 5 && y < 69 && y < HIGH, `${id} leaves the picture at ${i / 40}: ${x}, ${y}`);
      const now = [j.head, j.hip, ...j.hand, ...j.foot];
      if (before) went = Math.max(went, ...now.map((p, n) => far(p, before[n])));
      before ||= now;
    }
    assert.ok(went > (FIGURES[id].breathes ? 0.5 : 4), `${id} does not move, ${went}`);
    if (FIGURES[id].round) assert.ok(far(joints(pose(id, 0)).hand[0], joints(pose(id, 0.9999)).hand[0]) < 0.1, `${id} jumps`);
    const time = lasts(id);
    assert.ok(time >= 1400 && time <= 5100, `${id} moves for ${time} ms, and after five seconds somebody would have to be able to stop it`);
    assert.ok(Math.abs(moment(id, 0) - moment(id, time - 0.001)) < 0.01, `${id} ends the way it began`);
    for (let ms = 0; ms < time; ms += 50) assert.ok(moment(id, ms) >= 0 && moment(id, ms) <= 1);
  }
});
