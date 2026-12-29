// The plan that travels from the laptop to the phone: into a link, into a square, and out again
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
const { clearLog, everyWeek, goWeekly, keepList, readLog, theOneAt, workouts } = await import('../public/js/log.js');
const { linkTo, packed, take, unpacked } = await import('../public/js/carry.js');
const { square } = await import('../public/js/square.js');
const { LENGTHS, MOVES, PARTS, PLACES, plain } = await import('../public/js/moves.js');

const MINUTE = 6e4, DAY = 864e5, day = (n, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.setHours(h, m, 0, 0); };
const MINE = { where: 'gym', minutes: 20, focus: 'legs', easy: ['shoulder'], moves: [['bike', 1, 300], ['press', 2, 13], ['goblet', 2, 10], ['heels', 2, 15], ['legsup', 1, 90]], why: 'Short and easy.', by: 'Cowork', done: [] };
const fresh = () => { store.clear(); clearLog(); };

test('a plan goes into a link and comes out the same, without a word that somebody has said or written', () => {
  fresh();
  const at = day(2, 17, 30), link = linkTo({ at, hour: true, list: MINE }, 'https://seat-14b.vercel.app/');
  assert.ok(link.length < 160 && !/Short|easy|why/.test(link), link);
  assert.ok(!new URL(link).search && new URL(link).hash.length > 40, 'all of it stands behind the #, and no browser sends that');
  const { why, ...rest } = MINE, got = unpacked(new URL(link).hash);
  assert.deepEqual(got, { plan: { at, hour: true }, week: [], list: rest });
  assert.deepEqual(unpacked(packed({ at: day(2, 12), list: { ...rest, by: undefined, same: true } })).plan, { at: day(2, 12) }, 'and a whole day stays a whole day');
  assert.equal(unpacked(packed({ at, hour: true, list: { ...rest, by: undefined, same: true } })).list.same, true, 'what stands under the plan stays true as well');
  for (const where of PLACES) for (const minutes of LENGTHS) for (const easy of [[], [PARTS[0]], PARTS]) {
    const moves = plain({ where, minutes, easy, last: [], day: 3 });
    if (moves) assert.deepEqual(unpacked(packed({ at, hour: true, list: { where, minutes, easy, moves, done: [] } })).list.moves, moves, `${where} ${minutes} ${easy}`);
  }
});

test('the weight of the last time goes along, because that is what you want to know at the machine', () => {
  fresh();
  keepList({ ...MINE, done: ['press', 'goblet'], kg: { press: 42.5, goblet: 8 } }, { at: day(-3, 18), hour: true }, 'murugan');
  const at = day(2, 18), got = unpacked(packed({ at, hour: true, list: MINE }));
  assert.deepEqual([got.list.was, got.list.kg, got.list.done], [{ press: 42.5, goblet: 8 }, undefined, []], 'it stands there in grey, and nothing is done yet');
  take(got, 'leela');
  assert.deepEqual(unpacked(packed(theOneAt(at).plan)).list.was, { press: 42.5, goblet: 8 }, 'and it can travel on');
});

test('only our own moves and sensible numbers come out of a link, whoever has made it', () => {
  fresh();
  const at = Math.round(day(1, 18) / MINUTE).toString(36), link = (more = '.squat2a.plank2k', head = `h${at}.gym.20a.legs.wrist.135`) => unpacked(`#p=${head}${more}`);
  assert.deepEqual(link().list.moves, [['squat', 2, 10], ['plank', 2, 20]]);
  assert.deepEqual(link('.squat2a.burpees2a.squat4k.plank9k.plank2zz.constructor2a.toString1a').list.moves, [['squat', 2, 10]], 'no strangers, nothing twice, no nine rounds, and nobody lies there for twenty minutes');
  assert.deepEqual(link('.squat2a_5k.press2a_zzz').list.was, undefined, 'a squat has no weight, and nobody lifts four tons');
  for (const odd of ['', '#', '#top', '#p=', '#p=x', '#p=hhh.gym.20', `#p=h${at}.moon.20.....squat2a`, `#p=h${at}.gym.25.....squat2a`, `#p=x${at}.gym.20.....squat2a`, `#p=h${at}.gym.20....`, `#p=h${at}.gym.20.....<b>`, undefined]) assert.equal(unpacked(odd), null, String(odd));
  const when = (t) => unpacked(`#p=h${Math.round(t / MINUTE).toString(36)}.home.10.....squat2a`);
  assert.ok(when(Date.now() - 2 * 36e5) && when(Date.now() + 7 * DAY), 'in the middle of the workout it still opens');
  assert.deepEqual([when(Date.now() - DAY), when(Date.now() + 30 * DAY)], [null, null], 'and in your calendar the same link stays harmless for years');
  assert.deepEqual(link('.squat2a', `h${at}.gym.20.yoga.nose-wrist.1959`).list.easy, ['wrist']);
  assert.deepEqual(link('.press4f.chest2c.wall2a.march4p0', `h${at}.gym.20a.legs.knee.`).list.moves, [['chest', 2, 12]], 'nothing that is hard on what hurts, no push ups against the wall of a gym, and nobody marches for a quarter of an hour');
  assert.deepEqual(link('.jog4p0.squat4k.stroll36o', `h${at}.outside.40..knee-back.`), null);
  assert.deepEqual(link('.jog4p0', `h${at}.outside.40...`).list.moves, [['jog', 1, 900]], 'a long way is one way');
  assert.deepEqual([link('.squat2a', `h${at}.gym.20.yoga..1959`).week, link('.squat2a', `h${at}.gym.20.yoga..`).list.focus], [[1, 5], undefined]);
});

test('on the phone it goes into the book, and whatever you have done there already stays', () => {
  fresh();
  const at = day(1, 18), got = () => unpacked(packed({ at, hour: true, list: MINE }));
  assert.equal(take(got(), 'murugan'), at);
  assert.deepEqual([readLog().length, workouts().length, theOneAt(at).plan.list.moves.length], [0, 1, 5], 'a plan is no flight');
  keepList({ ...theOneAt(at).plan.list, done: ['bike'] }, { at, hour: true }, 'murugan');
  take(got(), 'murugan');
  assert.deepEqual([theOneAt(at).plan.list.done, workouts().length], [['bike'], 1], 'the same square once more does not take the tick away');

  fresh();
  keepList(undefined, { at: day(1, 7), hour: true }, 'iqbal');
  take(got(), 'murugan');
  assert.deepEqual(workouts().map((w) => [w.at, Boolean(w.list)]), [[at, true]], 'you had told this phone seven in the morning, and by now it is six in the evening');

  fresh();
  const d = new Date(at).getDay(), other = (d + 2) % 7;
  goWeekly([d, other], { at, hour: true });
  const link = `#${packed({ at, hour: true, list: MINE })}`;
  fresh();
  take(unpacked(link), 'murugan');
  assert.deepEqual([everyWeek().days, everyWeek().h], [[d, other].sort(), 18], 'your fixed days come along, because it is the phone that rings');
  fresh();
  goWeekly([other], { at: day(1, 6), hour: true });
  take(unpacked(link), 'murugan');
  assert.deepEqual([everyWeek().days, everyWeek().h], [[other], 6], 'but the ones that this phone knows already stay as they are');
});

test('the link in a calendar says nothing about your body, and an old entry changes nothing', () => {
  fresh();
  const at = day(1, 18), d = new Date(at).getDay();
  goWeekly([d, (d + 2) % 7], { at, hour: true });
  keepList({ ...MINE, done: ['press'], kg: { press: 42.5 } }, { at: day(-3, 18), hour: true }, 'murugan');
  const link = linkTo({ at, hour: true, list: { ...MINE, was: { goblet: 8 } } }, 'https://seat-14b.vercel.app/', true), { hash } = new URL(link), got = unpacked(hash);
  assert.match(hash, /^#c=h[0-9a-z]+\.gym\.20a\.legs\.\.\.bike18c\.press2d\.goblet2a\.heels2f\.legsup12i$/, 'no knee, no weights, no days of the week');
  assert.deepEqual([got.calendar, got.week, got.list.easy, got.list.was, got.list.moves], [true, [], [], undefined, MINE.moves]);
  fresh();
  assert.equal(take(got, 'murugan'), at);
  assert.equal(theOneAt(at).plan.list.moves.length, 5, 'on another phone the plan is there');
  const newer = { ...MINE, easy: ['knee'], moves: [['row', 2, 10], ['plank', 2, 20]], why: 'Kind to your knee.' };
  keepList(newer, { at, hour: true }, 'murugan');
  assert.equal(take(got, 'murugan'), at);
  assert.deepEqual(theOneAt(at).plan.list, newer, 'the one you have changed since then stays, although nothing is ticked yet');
  fresh();
  const later = day(1, 19);
  keepList(newer, { at: later, hour: true }, 'murugan');
  assert.equal(take(got, 'murugan'), later, 'by now you go at seven, and the entry still says six');
  assert.deepEqual(workouts().map((w) => w.at), [later]);
  take(unpacked(packed({ at, hour: true, list: MINE })), 'murugan');
  assert.deepEqual([workouts().map((w) => w.at), theOneAt(at).plan.list.moves.length], [[at], 5], 'the square is another thing: you have just held your phone in front of it');
});

test('the square is one that phones can read', () => {
  // Two readers that know nothing of ours, OpenCV 5 and jsQR 1.4, have read these three and 232 others, one for every length from 1 to 230. So now they only must not change
  for (const [text, size, sum] of [
    ['https://seat-14b.vercel.app/', 25, '90bdcb25ccc5113f'],
    ['https://seat-14b.vercel.app/#p=hhuilo.gym.20a.legs.shoulder.36.bike18c.press2d_bt.chest2c_46.row2b.plank2k.legsup12i', 41, 'fafcc09014d102cc'],
    [`https://seat-14b.vercel.app/?speak=ta#p=${'x'.repeat(190)}`, 53, '5ffbe01a41488084'],
  ]) {
    const got = square(text);
    assert.deepEqual([got.length, got.every((row) => row.length === size)], [size, true]);
    assert.equal(createHash('sha256').update(got.map((r) => r.map(Number).join('')).join('\n')).digest('hex').slice(0, 16), sum, text);
  }
  assert.equal(square('x'.repeat(231)), null);
  fresh();
  const long = Object.keys(MOVES).filter((id) => MOVES[id].at.includes('gym') && MOVES[id].kg).slice(0, 11).map((id) => [id, 4, 15]);
  keepList({ ...MINE, moves: long, done: long.map(([id]) => id), kg: Object.fromEntries(long.map(([id]) => [id, 122.5])) }, { at: day(-3, 18), hour: true }, 'murugan');
  const link = linkTo({ at: day(2, 18), hour: true, list: { ...MINE, moves: long, easy: ['ankle'] } }, 'https://seat-14b.vercel.app/?speak=ta');
  assert.ok(square(link), `the longest plan that there is still fits, if need be without the weights: ${link.length}`);
  assert.equal(unpacked(new URL(link).hash).list.moves.length, long.length);
});
