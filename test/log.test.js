import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { if (store.full) throw new Error('quota'); store.set(k, v); }, removeItem: (k) => store.delete(k) };
const { addFlight, ahead, asAlways, asCalled, askingCall, backThen, beats, bells, boardingCall, book, calmAfter, cameFromIt, clearLog, comparable, eveningAfter, everyWeek, fillWeek, finished, forget, googleAsking, googleCall, googleWorkout, goWeekly, heardOf, howLongAgo, isWeekly, jot, keepJotted, keepList, km, knownTo, lastTime, lately, markLast, midway, minutes, moveList, nextEvening, nights, notThisTime, otherHalf, paceWords, planned, pretend, pretending, rang, readLog, ringingCall, saidOf, thatEvening, theDay, theNext, theOneAt, tick, today, tonight, upcoming, workout, workoutEntry, workouts } = await import('../public/js/log.js');

test('flights are kept, notes and feelings are attached, nights only count once', () => {
  clearLog();
  const at = new Date(2026, 11, 25, 22).getTime();
  addFlight({ at, who: 'murugan', seconds: 110 });
  addFlight({ at: at + 600_000, who: 'leela', seconds: 100 });
  addFlight({ at: at - 864e5, who: 'leela', seconds: 100, alone: true });
  markLast({ note: 'Loud day. Better now.' });
  const log = markLast({ felt: 'loose' });
  assert.equal(log.at(-1).note, 'Loud day. Better now.');
  assert.equal(log.at(-1).felt, 'loose');
  assert.equal(log[0].note, undefined);
  assert.equal(nights(readLog()), 1);
  assert.equal(tonight(readLog(), at + 3600_000), 1, 'a second flight on the same night is still the same night');
  assert.equal(tonight(readLog(), at + 864e5), 2);
  assert.equal(minutes(readLog(), at + 864e5, 7), 4);
  assert.equal(minutes(readLog(), at + 30 * 864e5, 7), 0);
  assert.equal(km(100), 23);
});

test('it knows how long ago you said something, so that nobody asks about tomorrow when it is over', () => {
  const on = (day, h, m = 0) => new Date(2026, 11, day, h, m).getTime(); // the 25th is a Friday
  assert.deepEqual(howLongAgo(on(25, 22), on(25, 22, 20)), [0, 0, 22, 5]);
  assert.deepEqual(howLongAgo(on(25, 7), on(25, 22)), [15, 0, 22, 5], 'a workout in the morning, bed in the evening');
  assert.deepEqual(howLongAgo(on(25, 23, 30), on(26, 22)), [23, 1, 22, 6]);
  assert.deepEqual(howLongAgo(on(26, 0, 20), on(26, 22)), [22, 1, 22, 6], 'twenty past midnight was still the evening before');
  assert.deepEqual(howLongAgo(on(25, 22), on(26, 0, 30)), [3, 0, 0, 5], 'and is still tonight now');
  assert.deepEqual(howLongAgo(on(25, 22), on(29, 21)), [95, 4, 21, 2]);
  assert.deepEqual(howLongAgo(on(29, 22), on(25, 22)).slice(0, 2), [0, 0], 'a clock that was set back');
});

test('a link makes it the next evening, for people who do not want to wait for it', () => {
  clearLog();
  const now = new Date(2026, 11, 25, 22).getTime(); // a Friday
  addFlight({ at: now, who: 'murugan', n: 1, seconds: 120, said: 'tomorrow at six', round: 5 });
  assert.equal(tonight(readLog(), now), 1, 'a second flight on the same evening is no second night');
  thatEvening(now);
  assert.deepEqual(howLongAgo(readLog()[0].at, now), [24, 1, 22, 5]);
  assert.equal(tonight(readLog(), now), 2);
  assert.deepEqual([readLog()[0].said, readLog()[0].moved], ['tomorrow at six', 1], 'and it does not count as somebody who came back');
  clearLog();
  assert.deepEqual([readLog()[0].at, readLog()[0].moved], [now, undefined], 'and your own logbook is as it was');
  clearLog();
  addFlight({ at: now, who: 'murugan', n: 1, seconds: 120, said: 'tomorrow at six', round: 5, plan: theDay({ days: 1, time: '06:00' }, now) });
  assert.equal(planned(now), true, 'it is still ahead of you, so nobody asks for another one');
  thatEvening(now);
  assert.equal(new Date(readLog()[0].plan.at).toString().slice(0, 21), 'Fri Dec 25 2026 06:00', 'the workout comes a day earlier as well');
  assert.equal(planned(now), false, 'and now they do');
  clearLog();
  assert.equal(planned(now), true, 'until you go back to today');
  clearLog();
  addFlight({ at: now, who: 'murugan', n: 1, seconds: 120, said: 'in an hour', round: 5, plan: { at: now + 36e5, hour: true } });
  thatEvening(now);
  assert.equal(planned(now), false, 'also when you go at eleven in the night: nobody asks for your shoes on the evening after it');
  clearLog();
  clearLog();
});

test('after that link it is tomorrow evening for them, and the Monday you spoke of is still a Monday', () => {
  clearLog();
  const now = +new Date(2026, 11, 27, 15, 5), six = +new Date(2026, 11, 28, 18); // a Sunday, five past three
  addFlight({ at: now - 3e5, who: 'murugan', n: 1, seconds: 120, said: 'Monday at six, with my daughter', round: 5, plan: theDay({ days: 1, time: '18:00' }, now) });
  const told = () => { const t = backThen(readLog()[0], now); return t.plan ? { ...t, plan: { ...t.plan, at: +asCalled(t.plan.at) } } : t; };
  assert.deepEqual(told(), { ago: [0, 0, 15, 0], plan: { at: six, hour: true }, days: 1, hour: 18, over: false });
  thatEvening(now);
  assert.deepEqual(told(), { ago: [30, 1, 21, 1], plan: { at: six, hour: true }, days: 1, hour: 18, over: true }, 'at nine on Monday evening six is over, whatever the clock on your wall says');
  assert.ok(knownTo('murugan', 2, now) && !planned(now), 'they come back to that one, and ask for the next');
  assert.deepEqual([asCalled(readLog()[0].plan.at), asCalled(readLog()[0].at), asCalled(now)].map((d) => d.getDay()), [1, 0, 1], 'and on the page it is called a Monday, too');
  thatEvening(now);
  assert.deepEqual([readLog()[0].moved, told().ago, told().plan.at], [2, [54, 2, 21, 2], six], 'and once more');
  assert.equal(asCalled(readLog()[0].plan.at).getDay(), 1);
  clearLog();
  assert.equal(asCalled(now).getDay(), 0, 'back to today');
  clearLog();
  addFlight({ at: now - 864e5, who: 'murugan', n: 1, seconds: 120, said: 'My mother', round: 1 });
  assert.deepEqual(told(), { ago: [24, 1, 15, 0] }, 'nothing about a workout, when nobody spoke of one');
  assert.equal('hour' in backThen({ at: now, plan: { at: six, hour: true, either: true } }, now), false, 'at six, and nobody knows which one');
  assert.equal(backThen({ at: now, plan: otherHalf({ at: +new Date(2026, 11, 28, 6), hour: true, either: true }) }, now).hour, 18, 'until you have said so yourself');
  clearLog();
});

test('they ask on the evening of that day, and never before it can be over', () => {
  const at = (d, h, m = 0) => +new Date(2026, 11, d, h, m);
  for (const [plan, when] of [[{ at: at(28, 6), hour: true }, at(28, 21)], [{ at: at(28, 18), hour: true }, at(28, 21)], [{ at: at(28, 12) }, at(28, 21)], [{ at: at(28, 20, 30), hour: true }, at(28, 22, 30)], [{ at: at(28, 23), hour: true }, at(29, 1)]]) {
    assert.equal(eveningAfter(plan), when);
    const f = { at: at(27, 21), who: 'murugan', n: 1, said: 'tomorrow', round: 5, plan }, then = backThen(f, when);
    assert.deepEqual([then.over, then.days, then.ago[1], then.ago[3]], [true, 1, 1, 1], 'one night later, on Monday, and it is over');
  }
});

// ------------------------------------------------------------------ "He will ask how it went"

const on = (d, h, m = 0) => +new Date(2026, 11, d, h, m); // December has as many days as we like: the 32nd is the first of January
/** An evening as the page lives it: who sits there knows something or nothing, asks about it, and it is written down. Returns what they came back to. */
function sit(now, who, n, { worked = false, ...more } = {}) {
  const known = knownTo(who, n, now, worked);
  const over = Boolean(known?.plan) && !ahead(known, now, worked);
  addFlight({ at: now + 12e4, seconds: 120, who, n, back: over ? known.plan.at : 0, ...(worked && { winded: true }), said: null, ...more });
  return { known, asks: over };
}
const PEOPLE = ['murugan', 'iqbal', 'leela', 'naina'].flatMap((who) => [1, 2, 3].map((n) => [who, n]));

test('whoever sits next to you after your workout asks how it went, on the first evening after it, and only once', () => {
  for (const teller of [0, 1, 2, 3, 4]) for (const days of [1, 2, 3, 4, 5, 6, 7]) for (const chatty of [true, false]) for (const hour of [true, false]) {
    clearLog();
    const plan = { at: on(27 + teller + days, hour ? 18 : 12), ...(hour && { hour }) }, asked = [];
    PEOPLE.forEach(([who, n], i) => {
      const told = i === teller ? { said: 'leg day', round: 5, plan } : { said: chatty ? 'My mother is waiting' : null, round: 1 };
      const { known, asks } = sit(on(27 + i, 21), who, n, told);
      if (asks) asked.push([i, known.who]);
      else assert.ok(known === null || known.who === who, 'what else you said stays between the two of you');
    });
    assert.deepEqual(asked, [[teller + days, PEOPLE[teller][0]]], `told ${PEOPLE[teller]}, ${days} days before`);
  }
  clearLog();
});

test('Monday, Wednesday, Friday, and every time you sit down straight from the workout: they ask about today, and never about the last one again', () => {
  for (const [h, m] of [[18, 20], [18, 45], [19, 20], [21, 0]]) for (const hour of [true, false]) {
    clearLog();
    const gym = [28, 30, 32, 35, 37, 39, 42];
    gym.forEach((d, i) => {
      const next = gym[i + 1] ?? d + 2;
      const { known, asks } = sit(on(d, h, m), ...PEOPLE[i], { worked: true, said: `no. ${i + 1}`, round: 5, plan: { at: on(next, hour ? 18 : 12), ...(hour && { hour }) } });
      if (!i) assert.equal(known, null);
      else assert.deepEqual([known.said, asks], [`no. ${i}`, true], `${h}:${m}, workout ${i + 1}`);
      assert.equal(planned(on(d, h, m + 5), true), true, 'and now they know the next one');
    });
  }
  clearLog();
  addFlight({ at: on(27, 21), who: 'murugan', n: 1, seconds: 120, said: 'tomorrow at six', round: 5, plan: { at: on(28, 18), hour: true } });
  assert.equal(planned(on(28, 18, 25)), true, 'you may be in the middle of it');
  assert.equal(planned(on(28, 18, 25), true), false, 'you come straight from it, so the card may ask for the next one');
  assert.equal(ahead(readLog()[0], on(28, 9), true), false, 'you went in the morning instead');
  assert.equal(ahead(readLog()[0], on(27, 23), true), true, 'that was another workout, and tomorrow is still tomorrow');
  assert.equal(ahead(readLog()[0], on(29, 1), true), false, 'and at one in the morning it is still the same evening');
  clearLog();
});

test('two workouts ahead: they ask about each one after it, and nobody asks when you go next while one is still to come', () => {
  clearLog();
  sit(on(27, 21), 'murugan', 1, { said: 'Tuesday at six', round: 5, plan: { at: on(29, 18), hour: true } });
  sit(on(28, 21), 'murugan', 2, { said: 'Wednesday at six', round: 5, plan: { at: on(30, 18), hour: true } });
  assert.equal(knownTo('murugan', 3, on(29, 21)).said, 'Tuesday at six');
  assert.equal(planned(on(29, 21)), true, 'Wednesday is still to come');
  const three = sit(on(29, 21), 'murugan', 3, { said: 'It went well', round: 4 });
  assert.ok(three.asks);
  assert.equal(knownTo('iqbal', 1, on(30, 21)).said, 'Wednesday at six');
  assert.equal(planned(on(30, 21)), false);
  assert.equal(knownTo('iqbal', 1, on(31, 21)).said, 'Wednesday at six', 'a day later as well, when nobody has flown in between');
  clearLog();
  sit(on(27, 21), 'murugan', 1, { said: 'Tuesday at six', round: 5, plan: { at: on(29, 18), hour: true } });
  sit(on(28, 21), 'murugan', 2, { said: 'Wednesday at six', round: 5, plan: { at: on(30, 18), hour: true } });
  assert.equal(sit(on(31, 21), 'murugan', 3).known.said, 'Wednesday at six', 'both are over, and nobody goes through a list');
  assert.equal(knownTo('iqbal', 1, on(32, 21)), null);
  clearLog();
});

test('they come back to it also when you have flown and talked in between, and on flights from before that was written down', () => {
  clearLog();
  const fly = (d, more) => addFlight({ at: on(d, 21), seconds: 120, who: 'murugan', ...more });
  fly(27, { n: 1, said: 'My interview is tomorrow at nine', round: 1, tapped: true, plan: { at: on(30, 18), hour: true } });
  fly(28, { n: 2, said: 'My mother is waiting', round: 1 });
  assert.equal(knownTo('murugan', 3, on(29, 21)).round, 1);
  assert.equal(knownTo('murugan', 3, on(29, 21)).said, 'My mother is waiting', 'it is still ahead of you');
  assert.equal(knownTo('murugan', 3, on(30, 18, 30)).said, 'My mother is waiting', 'half an hour after it began you may be in the middle of it');
  assert.equal(knownTo('murugan', 3, on(30, 21)).said, 'My interview is tomorrow at nine');
  fly(30, { n: 3, said: 'My legs hurt', round: 4 });
  assert.equal(knownTo('murugan', 3, on(31, 21)).said, 'My legs hurt', 'they have asked, and once is enough');
  assert.equal(knownTo('iqbal', 1, on(31, 21)), null);
  clearLog();
  fly(27, { n: 1 });
  fly(28, { n: 2, said: null });
  assert.equal(knownTo('murugan', 3, on(29, 21)), null);
  const day = { at: on(27, 21), tapped: true, plan: { at: on(28, 12) } };
  assert.deepEqual([14, 19].map((h) => ahead(day, on(28, h))), [true, false], 'without an hour you have time until seven in the evening');
  assert.equal(ahead({ at: on(27, 21), said: 'my knee hurts', round: 5 }, on(28, 9)), false);
  clearLog();
});

test('who hears about you at the gate hears of your workout and nothing else', () => {
  clearLog();
  const fly = (more) => { addFlight({ seconds: 120, ...more }); return readLog().at(-1); };
  assert.equal(knownTo('iqbal', 1, on(28, 21)), null, 'your first flight of all');
  const leg = fly({ at: on(27, 21), who: 'murugan', n: 3, said: 'leg day, tomorrow at six', round: 5, plan: { at: on(28, 18), hour: true } });
  for (const n of [1, 2, 3]) assert.deepEqual(knownTo('iqbal', n, on(28, 21)), leg);
  assert.equal(knownTo('iqbal', 1, on(28, 17)), null, 'it is still ahead of you, and whoever has only just met you does not bring that up');
  assert.deepEqual(knownTo('murugan', 3, on(28, 21)), leg, 'and he remembers it himself');
  fly({ at: on(28, 21), who: 'iqbal', n: 1, seconds: 20, short: true, said: null });
  assert.deepEqual(knownTo('iqbal', 1, on(28, 22)), leg, 'three breaths were no flight');
  fly({ at: on(28, 22), who: 'iqbal', n: 1, back: leg.plan.at, said: 'It went well', round: 4 });
  assert.equal(knownTo('leela', 1, on(29, 21)), null, 'one of them has asked already');
  assert.equal(knownTo('iqbal', 1, on(29, 21)), null, 'and nobody meets you for the first time twice');
  fly({ at: on(29, 21), who: 'iqbal', n: 2, back: 0, said: 'My mother is waiting', round: 1 });
  assert.equal(knownTo('leela', 1, on(30, 21)), null, 'who is waiting for you is between you and him');
  fly({ at: on(30, 21), who: 'iqbal', n: 3, back: 0, said: 'My knee hurts', round: 1, tapped: true, plan: { at: on(31, 7), hour: true } });
  assert.equal(knownTo('leela', 1, on(31, 21)).who, 'iqbal', 'a day that you only tapped counts as well');
  fly({ at: on(31, 21), who: 'leela', n: 1, back: 0, said: null });
  assert.equal(knownTo('leela', 2, on(32, 21)).who, 'iqbal', 'the line did not come through that evening, so it is asked on the next');
  thatEvening(on(32, 21));
  assert.equal(knownTo('leela', 2, on(32, 21)).who, 'iqbal');
  assert.equal(readLog().find((f) => f.back)?.back, leg.plan.at - 864e5, 'and after that link everything is a day earlier, also what they have asked about');
  clearLog();
  clearLog();
});

test('whoever goes every Tuesday and looks at that evening sees a Tuesday, and the days that they always go stay the same', () => {
  clearLog();
  const now = +new Date(2026, 11, 28, 22), tuesday = +new Date(2026, 11, 29, 18); // a Monday
  addFlight({ at: now, who: 'murugan', n: 1, seconds: 120, said: 'every Tuesday and Friday at six', round: 5, plan: { at: tuesday, hour: true } });
  goWeekly([2, 5], { at: tuesday, hour: true }, now);
  assert.equal(isWeekly(upcoming(now).plan), true);
  thatEvening(now);
  const [{ plan }] = readLog(), friday = { at: +new Date(2026, 11, 31, 18), hour: true };
  assert.deepEqual([asCalled(plan.at).getDay(), isWeekly(plan)], [2, true], 'on your clock it is Monday, and on the page it is that Tuesday');
  assert.deepEqual([asCalled(friday.at).getDay(), isWeekly(friday), isWeekly({ at: +new Date(2027, 0, 1, 18), hour: true })], [5, true, false], 'and Friday is three days after it');
  assert.deepEqual(today(+asCalled(now)), [22, 2], 'our server counts from there when you say another day');
  goWeekly([], undefined, now);
  clearLog();
  assert.deepEqual(everyWeek().days, [2, 5], 'nothing that you do there is kept');
  clearLog();
});

test('a damaged logbook is read as an empty one, not an error', () => {
  for (const bad of ['{', '"x"', 'null', '{"a":1}', '[1,null,{"at":"x"}]']) {
    store.set('seat14b.log', bad);
    assert.deepEqual(readLog(), []);
  }
});

test('when storage is refused the log still lasts until the page is closed', () => {
  clearLog();
  store.full = true;
  assert.equal(addFlight({ at: 1, who: 'naina', seconds: 90 }).length, 1);
  assert.equal(addFlight({ at: 2, who: 'naina', seconds: 90 }).length, 2);
  assert.equal(readLog().length, 2);
  store.full = false;
  clearLog();
  assert.equal(readLog().length, 0);
});

test('words that should not be repeated are forgotten, and nothing else is', () => {
  clearLog();
  addFlight({ at: 1, who: 'naina', seconds: 90, said: 'something heavy', also: ['and what I had said before it', 1] });
  addFlight({ at: 2, who: 'iqbal', seconds: 90, said: 'only wind' });
  forget('something heavy');
  assert.deepEqual(readLog().map((f) => f.said), [null, 'only wind']);
  assert.equal(readLog()[0].also, undefined);
});

test('the drawings of your last thirty photos are kept, and when there is no room the nights stay and the drawings go', () => {
  clearLog();
  for (let i = 0; i < 40; i++) addFlight({ at: i + 1, who: 'naina', seconds: 90, said: `photo ${i}`, print: i % 8 === 7 ? undefined : `data:image/jpeg;base64,${i}` });
  assert.equal(readLog().length, 40);
  assert.equal(readLog().filter((f) => f.print).length, 30);
  assert.ok(readLog().at(-2).print && !readLog()[0].print);
  forget('photo 38');
  assert.equal(readLog()[38].print, undefined, 'and with words that should not be repeated goes the picture');
  const { setItem } = localStorage;
  localStorage.setItem = (k, v) => { if (v.length > 4000) throw new Error('quota'); setItem(k, v); };
  addFlight({ at: 99, who: 'naina', seconds: 90, print: `data:image/jpeg;base64,${'A'.repeat(5000)}` });
  localStorage.setItem = setItem;
  assert.equal(readLog().length, 41);
  assert.equal(readLog().filter((f) => f.print).length, 0);
  clearLog();
});

test('a change of pace too small to feel is not reported as one', () => {
  assert.equal(paceWords(7.48, 7.32), 'a steady 7');
  assert.equal(paceWords(12.2, 7.4), '12 to 7', 'nobody knows a tenth of a breath from a thumb');
  assert.equal(paceWords(null, 7.4), '');
});

test('how soon your breath was slow again: from then on it stayed slow, and one quicker breath does not undo it', () => {
  const at = (...paces) => { let t = 5; return paces.flatMap((p) => [(t += Math.round(60 / p)), p]); };
  assert.equal(calmAfter(at(26, 24, 20, 16, 13, 12, 11, 9, 8)), 5 + 2 + 3 + 3 + 4 + 5 + 5);
  assert.equal(calmAfter(at(26, 24, 12, 13.5, 11, 9, 8)), 5 + 2 + 3 + 5, 'a little quicker once');
  assert.equal(calmAfter(at(26, 24, 12, 19, 11, 9)), 5 + 2 + 3 + 5 + 3 + 5, 'much quicker, so it only counts after that');
  assert.equal(calmAfter(at(26, 24, 20, 16, 13, 15)), null, 'it never got there');
  assert.equal(calmAfter(at(13, 11, 9, 8, 7, 7)), null, 'whoever comes in calm has nothing to get over');
  for (const odd of [undefined, null, 'x', [], [1, 'x', 2], [3]]) assert.equal(calmAfter(odd), null);
  assert.deepEqual(beats([{ at: 12.4, total: 2.5 }, { at: 20.6, total: 8 }]), [12, 24, 21, 7.5]);
});

test('last time is the last flight whose numbers can stand next to these', () => {
  const run = { at: 1, start: 28, end: 9, winded: true, who: 'iqbal' };
  const bed = { at: 2, start: 14, end: 7, who: 'iqbal' };
  const log = [run, bed, { at: 3, short: true, start: 9, end: 9 }, { at: 4, alone: true, start: null, end: null }, { at: 5, listened: true, start: 9, end: 9 }];
  assert.equal(comparable(log, true), run);
  assert.equal(comparable(log, false), bed);
  assert.equal(comparable(log), bed);
  assert.equal(comparable([], true), undefined);
});

test('on the ticket stands what you did, and nothing else that you have told anybody', () => {
  assert.equal(workout({ said: 'leg day!', round: 3 }), 'leg day');
  assert.equal(workout({ said: 'my mother is waiting', round: 2, also: ['ran 5 km', 3] }), 'ran 5 km');
  assert.equal(workout({ said: 'Friday', round: 5, also: ['it went fine', 4], more: [['my knee is better', 2], ['leg day', 3]] }), 'leg day', 'three answers on one flight, and none of them is lost');
  assert.equal(workout({ said: '(shows a photo on their phone) A treadmill display.', round: 3, title: '5.2 km run' }), '5.2 km run');
  assert.equal(workout({ said: 'Leg day. I can hardly climb the stairs to my own flat.', round: 3 }), 'Leg day');
  assert.equal(workout({ said: 'my mother is waiting', round: 2 }), '');
  assert.equal(workout({ said: 'I had a very long day at work and then I ran for a while', round: 3 }), '', 'too long for a ticket');
  for (const odd of [{}, { said: 7, round: 3 }, { also: 'x' }, { said: '(photo)', round: 3 }]) assert.equal(workout(odd), '');
});

test('the calendar entry ends with the twelfth flight, in lines a calendar can read', () => {
  const ics = boardingCall(11, new Date(2030, 0, 1, 22, 5), 'https://seat.example/');
  assert.ok(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  const whole = ics.replaceAll('\r\n ', '');
  assert.match(whole, /SUMMARY:Seat 14B\. Your neighbour is boarding\./);
  assert.match(whole, /RRULE:FREQ=DAILY;COUNT=11\r/);
  assert.match(whole, /URL:https:\/\/seat\.example\/\r/, 'whoever is next is waiting there');
  assert.match(whole, /DTSTART:20300101T220500\r/, 'five past ten on your own clock, wherever you are and also after it changes');
  assert.match(whole, /DTEND:20300101T221000\r/);
});

test('in another language the entry is in that language, and its link opens the page in it', () => {
  const [call, why] = ['सीट 14B। आपका पड़ोसी चढ़ रहा है।', 'उड़ने से डरने वाले किसी के पास, धीमी साँसों के दो मिनट।'];
  const link = 'https://seat.example/?speak=hi';
  const ics = boardingCall(3, new Date(2030, 0, 1, 22, 5), link, [call, why]);
  assert.ok(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75 && !l.includes('\ufffd')));
  const whole = ics.replaceAll('\r\n ', '');
  assert.ok(whole.includes(`SUMMARY:${call}\r`) && whole.includes(`URL:${link}\r`));
  assert.ok(whole.includes('के पास\\, धीमी'), 'a comma would begin something new');
  const u = new URL(googleCall(3, new Date(2030, 0, 1, 22, 5), link, [call, why]));
  assert.equal(u.searchParams.get('text'), call);
  assert.equal(u.searchParams.get('details'), `${why} ${link}`);
});

test('the reminder comes at the same time tomorrow, but nobody is woken at three or sent to bed before noon', () => {
  const at = (...t) => nextEvening(+new Date(2026, 11, ...t)).toString().slice(0, 21);
  const gym = (...t) => nextEvening(+new Date(2026, 11, ...t), true).toString().slice(0, 21);
  assert.equal(at(27, 21, 40), 'Mon Dec 28 2026 21:40');
  assert.equal(at(28, 1, 15), 'Mon Dec 28 2026 22:00', 'quarter past one still belongs to the evening before');
  assert.equal(at(28, 6, 30), 'Tue Dec 29 2026 22:00');
  assert.equal(at(28, 11, 20), 'Tue Dec 29 2026 22:00');
  assert.equal(at(28, 17, 20), 'Tue Dec 29 2026 17:20');
  assert.equal(gym(28, 6, 30), 'Tue Dec 29 2026 06:30', 'whoever trains before breakfast does it again tomorrow');
  assert.equal(gym(28, 1, 15), 'Mon Dec 28 2026 22:00');
});

test('your next workout becomes a day and an hour on your own clock, and one entry in your calendar', () => {
  const sunday = +new Date(2026, 11, 27, 19);
  const on = (plan, now = sunday) => { const x = theDay(plan, now); return x && `${new Date(x.at).toString().slice(0, 21)}${x.hour ? '' : ' all day'}${x.either ? ' or' : ''}`; };
  assert.equal(on({ days: 1, time: '06:00', either: true }), 'Mon Dec 28 2026 06:00 or');
  assert.equal(on({ days: 5 }), 'Fri Jan 01 2027 12:00 all day');
  assert.equal(on({ days: 0, time: '21:00' }), 'Sun Dec 27 2026 21:00');
  assert.equal(on({ days: 0, time: '09:00', either: true }), 'Sun Dec 27 2026 21:00', 'nine in the morning is over, so it can only be the evening');
  assert.equal(on({ days: 1, time: '06:00' }, +new Date(2026, 11, 28, 0, 40)), 'Mon Dec 28 2026 06:00', 'at twenty to one tomorrow is the morning after this night');
  assert.equal(on({ days: 0, time: '18:00' }, +new Date(2026, 11, 28, 0, 40)), 'Mon Dec 28 2026 18:00', 'and today is the day that has just begun');
  assert.equal(on({ days: 0, time: '16:00', either: true }, +new Date(2026, 11, 27, 10)), 'Sun Dec 27 2026 16:00', 'four in the morning is over, so nobody offers it');
  assert.equal(on({ days: 1, time: '18:00', either: true }), 'Mon Dec 28 2026 18:00 or');
  for (const no of [{ days: 0 }, { days: 0, time: '18:00' }, { days: 9, time: '06:00' }, { days: 1.5 }, { time: '06:00' }, {}, undefined]) assert.equal(on(no), null);
  assert.equal(on({ days: 1, time: '25:00' }), 'Mon Dec 28 2026 12:00 all day', 'an hour that does not exist is none');
  assert.equal(new Date(otherHalf(theDay({ days: 1, time: '06:30', either: true }, sunday)).at).getHours(), 18);
  assert.equal(otherHalf(otherHalf({ at: sunday })).at, sunday);

  const six = theDay({ days: 1, time: '06:00' }, sunday), friday = theDay({ days: 5 }, sunday);
  const words = ['Workout. Murugan will ask how it went.', 'You said: \u201ctomorrow at six, legs again\u201d'], link = 'https://seat.example/';
  const file = (plan) => { const ics = workoutEntry(plan, link, words); assert.ok(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75)); return ics.replaceAll('\r\n ', ''); };
  assert.match(file(six), /DTSTART:20261228T060000\r\nDTEND:20261228T070000\r\nSUMMARY:Workout\. Murugan will ask how it went\.\r/);
  assert.match(file(six), /TRIGGER:-PT30M/);
  assert.ok(file(six).includes('at six\\, legs again') && !file(six).includes('RRULE'), 'once, and not every day');
  assert.match(file(friday), /DTSTART;VALUE=DATE:20270101\r\nDTEND;VALUE=DATE:20270102\r/);
  assert.ok(!file(friday).includes('VALARM'), 'nobody rings a bell at midnight');
  const u = (plan) => new URL(googleWorkout(plan, link, words)).searchParams;
  assert.deepEqual([u(six).get('dates'), u(friday).get('dates'), u(six).get('recur')], ['20261228T060000/20261228T070000', '20270101/20270102', null]);
  assert.equal(u(six).get('details'), `${words[1]} ${link}`);
});

test('of two workouts that are ahead of you the ticket and the card show the one that comes first, and none once you are straight from it', () => {
  clearLog();
  const sunday = +new Date(2026, 11, 27, 21), at = (d, h) => ({ at: +new Date(2026, 11, d, h), hour: true });
  assert.equal(upcoming(sunday), undefined);
  addFlight({ at: sunday - 864e5, who: 'murugan', n: 1, seconds: 120, said: 'Wednesday at seven', round: 5, plan: at(30, 19) });
  addFlight({ at: sunday, who: 'murugan', n: 2, seconds: 120, tapped: true, plan: at(28, 18) });
  assert.deepEqual([sunday, +new Date(2026, 11, 28, 18, 30), +new Date(2026, 11, 28, 21), +new Date(2026, 11, 30, 21)].map((t) => upcoming(t)?.plan.at), [+new Date(2026, 11, 28, 18), +new Date(2026, 11, 28, 18), +new Date(2026, 11, 30, 19), undefined]);
  assert.equal(upcoming(+new Date(2026, 11, 28, 18, 30), true).plan.at, +new Date(2026, 11, 30, 19), 'who comes straight from it has it behind them');
  clearLog();
});

test('a tick for every workout you came from or told them about, a cross for the sofa, a question mark when nobody knows, and an empty box for the next one', () => {
  clearLog();
  const day = (d, h = 21) => +new Date(2026, 11, d, h), plan = (d, h) => ({ at: day(d, h), hour: true });
  const seen = (now, worked) => workouts(now, worked).map((w) => `${new Date(w.at).getDate()} ${w.went === undefined ? (w.ahead ? 'ahead' : '?') : w.went ? 'yes' : 'no'}${w.said ? ` ${w.said}` : ''}`);
  assert.deepEqual(seen(day(20)), []);
  addFlight({ at: day(21), who: 'murugan', n: 1, seconds: 120, winded: true, said: 'tomorrow at six, promise', round: 5, also: ['Leg day. The stairs won.', 3], plan: plan(22, 18), back: 0 });
  assert.deepEqual(seen(day(21, 22)), ['21 yes Leg day. The stairs won', '22 ahead']);
  assert.deepEqual(seen(day(22, 20)), ['21 yes Leg day. The stairs won', '22 ?'], 'it is over, and nobody has asked yet');
  addFlight({ at: day(22), who: 'murugan', n: 2, seconds: 120, said: 'Thursday, for sure', round: 5, also: ['the sofa won', 4], plan: plan(24, 7), back: day(22, 18), went: false });
  assert.deepEqual(seen(day(23)), ['21 yes Leg day. The stairs won', '22 no the sofa won', '24 ahead']);
  addFlight({ at: day(24, 8), who: 'murugan', n: 3, seconds: 120, winded: true, said: null, back: 0 });
  assert.deepEqual(seen(day(24)), ['21 yes Leg day. The stairs won', '22 no the sofa won', '24 yes'], 'whoever comes straight from it does not have to say so');
  addFlight({ at: day(25), who: 'iqbal', n: 1, seconds: 120, tapped: true, plan: plan(26, 18), back: 0 });
  addFlight({ at: day(26), who: 'iqbal', n: 2, seconds: 120, said: null, back: day(26, 18) }); // asked, and you only breathed
  assert.deepEqual(seen(day(26)).slice(-2), ['24 yes', '26 ?']);
  tick(day(26, 18), true);
  assert.equal(seen(day(26)).at(-1), '26 yes', 'you can tick it yourself');
  tick(day(22, 18), true);
  assert.equal(seen(day(26))[1], '22 yes the sofa won', 'and you know better than they do');
  assert.deepEqual(workouts(day(26)).map((w) => w.open), [false, true, true, true], 'only what you had planned has a box to tick');
  addFlight({ at: day(27, 1) + 0, who: 'iqbal', n: 3, seconds: 120, winded: true, back: 0 });
  assert.equal(seen(day(27)).at(-1), '26 yes', 'one in the morning still belongs to the evening before');
  assert.equal(workouts(day(27)).length, 4);
  addFlight({ at: day(27), who: 'leela', n: 1, seconds: 120, tapped: true, plan: plan(28, 18), back: 0 });
  assert.deepEqual([seen(day(27)).at(-1), seen(day(28, 17), true).at(-1)], ['28 ahead', '28 ?'], 'straight from one, so it is not ahead any more');
  clearLog();
});

test('one reminder, on the evening after the workout, by itself or in the file with the workout', () => {
  const plan = { at: +new Date(2026, 11, 28, 18), hour: true }, link = 'https://seat.example/', words = ['Seat 14B. Murugan will ask how it went.', 'Two slow minutes.'];
  const alone = askingCall(plan, link, words), both = workoutEntry(plan, link, ['Workout.', 'You said: leg day'], words);
  for (const ics of [alone, both]) {
    assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n') && ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
    assert.match(ics, /UID:after-20261228@seat14b[\s\S]*DTSTART:20261228T210000\r\nDTEND:20261228T210500\r\nSUMMARY:Seat 14B\. Murugan will ask how it went\./);
    assert.ok(!ics.includes('RRULE'), 'and not every night');
  }
  assert.deepEqual([alone, both].map((x) => x.match(/BEGIN:VEVENT/g).length), [1, 2]);
  assert.equal(workoutEntry(plan, link, ['Workout.', '']).match(/BEGIN:VEVENT/g).length, 1, 'nobody is going to ask, so nobody says so');
  const u = new URL(googleAsking({ at: +new Date(2026, 11, 28, 20, 30), hour: true }, link, words)).searchParams;
  assert.deepEqual([u.get('dates'), u.get('text'), u.get('details'), u.get('recur')], ['20261228T223000/20261228T223500', words[0], `${words[1]} ${link}`, null], 'two hours after a late one has begun');
});

test('the same entry as a link for Google Calendar', () => {
  const u = new URL(googleCall(11, new Date(2030, 0, 1, 22, 5), 'https://seat.example/'));
  assert.equal(u.origin + u.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(u.searchParams.get('dates'), '20300101T220500/20300101T221000');
  assert.equal(u.searchParams.get('recur'), 'RRULE:FREQ=DAILY;COUNT=11');
  assert.match(u.searchParams.get('details'), /https:\/\/seat\.example\/$/);
});

test('a made up evening is only there until the page is closed, and your own logbook stays as it is', () => {
  clearLog();
  const mine = { at: Date.now() - 1e6, who: 'leela', n: 1, seconds: 100 };
  addFlight(mine);
  const kept = store.get('seat14b.log');
  assert.equal(pretending(), false);
  const at = new Date(Date.now() - 5 * 36e5).setHours(18, 0, 0, 0);
  pretend([{ at: Date.now() - 864e5, who: 'murugan', n: 1, seconds: 120, said: 'tomorrow at six', round: 5, plan: { at, hour: true } }]);
  assert.ok(pretending() && readLog()[0].who === 'murugan');
  assert.equal(ahead(readLog()[0]), false, 'on that evening it is over, at any hour of your day');
  assert.equal(knownTo('murugan', 2)?.said, 'tomorrow at six');
  addFlight({ at: Date.now(), who: 'murugan', n: 2, seconds: 120, back: at, went: true });
  tick(at, false);
  assert.deepEqual([readLog().length, workouts().map((w) => w.went)], [2, [false]]);
  assert.equal(store.get('seat14b.log'), kept, 'nothing of it is written anywhere');
  clearLog();
  assert.equal(pretending(), false);
});

test('the book knows what you ticked the last time and the first time, and which weight it was', () => {
  clearLog();
  const day = (n, h = 18) => new Date(2026, 11, 20 + n, h).getTime(), list = (moves, done, kg) => ({ where: 'gym', minutes: 20, easy: [], moves, done, ...(kg && { kg }) });
  keepList(list([['march', 1, 90], ['squat', 2, 8], ['press', 2, 12]], ['march', 'squat', 'press'], { press: 20 }), { at: day(0), hour: true }, 'murugan');
  keepList(list([['march', 1, 90], ['squat', 2, 9], ['press', 2, 13]], ['squat', 'press']), { at: day(2), hour: true }, 'murugan');
  keepList(list([['squat', 2, 10], ['wall', 2, 8]], []), { at: day(4), hour: true }, 'murugan');
  assert.deepEqual(lastTime(day(4)), { march: { move: ['march', 1, 90], kg: undefined, at: day(0) }, squat: { move: ['squat', 2, 9], kg: undefined, at: day(2) }, press: { move: ['press', 2, 13], kg: 20, at: day(2) } }, 'a weight stays until you write down another one');
  assert.deepEqual(lastTime(day(2)).squat.move, ['squat', 2, 8], 'a plan is compared with the ones before it');
  assert.equal(lastTime().wall, undefined, 'what you have not ticked does not count');
  assert.deepEqual(lastTime(Infinity, true).squat.move, ['squat', 2, 8]);
  assert.deepEqual(workouts(day(5)).map((w) => Boolean(w.list)), [true, true, true]);
  localStorage.setItem('seat14b.log', JSON.stringify([{ at: 1, seconds: 0, who: 'murugan', desk: true, plan: { at: day(0), list: 'torn' } }, { at: 2, seconds: 0, who: 'murugan', desk: true, plan: { at: day(1), list: { moves: null } } }, { at: 3, seconds: 0, who: 'murugan', desk: true, plan: { at: day(2), hour: true, list: { moves: [['handstand', 2, 8]], done: ['handstand'] } } }]));
  assert.deepEqual([lastTime(), workouts(day(5)).length, theOneAt(day(2)).plan], [{}, 3, { at: day(2), hour: true, list: undefined }], 'a damaged plan is no plan, and neither is one with a move that nobody knows');
  clearLog();
});

test('who says that they have been there and touches no box did all of it, and whoever touches one did what is ticked', () => {
  const at = new Date(2026, 11, 28, 18).getTime(), later = at + 2 * 36e5, moves = [['march', 1, 90], ['squat', 2, 8], ['press', 2, 12]], ids = () => Object.keys(lastTime());
  const plan = (more = {}) => { clearLog(); keepList({ where: 'gym', minutes: 20, easy: [], moves, done: [], ...more }, { at, hour: true }, 'murugan'); };
  plan();
  assert.deepEqual([ids(), theNext(later).plan.at], [[], at], 'nobody knows anything yet');
  tick(at, true);
  assert.deepEqual([ids(), workouts(later)[0].list.done, finished(theOneAt(at))], [['march', 'squat', 'press'], ['march', 'squat', 'press'], true], 'Done, on the ticket');
  assert.equal(theNext(later).plan.at, at, 'and the plan stays in reach');
  assert.deepEqual(theOneAt(at).plan.list.done, [], 'no box is ticked for you');
  tick(at, false);
  assert.deepEqual([ids(), theNext(later)], [[], undefined], 'Skipped after all');
  plan({ done: ['squat'] });
  tick(at, true);
  assert.deepEqual([ids(), finished(theOneAt(at))], [['squat'], false], 'only what is ticked');
  plan({ own: true });
  tick(at, true);
  assert.deepEqual(ids(), [], 'every tick was taken away again');
  plan();
  addFlight({ at: later, who: 'murugan', n: 2, seconds: 120, breaths: 14, said: 'yes, I went', round: 4, back: at, went: true });
  assert.deepEqual(ids(), ['march', 'squat', 'press'], 'told on a flight');
  plan();
  cameFromIt(at + 36e5);
  assert.deepEqual(ids(), ['march', 'squat', 'press'], 'straight from it');
  clearLog();
});

test('when a plan is all ticked the next workout goes first, but the one you are looking at stays', () => {
  clearLog();
  const now = new Date(2026, 11, 28, 18, 30).getTime(), today = now - 18e5, later = now + 2 * 864e5;
  const moves = [['march', 1, 90], ['squat', 2, 8]];
  keepList({ moves, done: ['march'] }, { at: today, hour: true }, 'murugan');
  assert.deepEqual([theNext(now).plan.at, finished(theNext(now))], [today, false]);
  keepList({ moves, done: ['march', 'squat'] }, { at: today, hour: true }, 'murugan');
  assert.deepEqual([theNext(now).plan.at, finished(theNext(now))], [today, true], 'with nothing else to come it is still there to look at');
  keepList({ moves, done: [] }, { at: later, hour: true }, 'murugan');
  assert.equal(theNext(now).plan.at, later);
  tick(today, true);
  assert.equal(upcoming(now).plan.at, later, 'what is ticked is behind you, also when its hour is not over');
  assert.equal(theOneAt(today).plan.list.done.length, 2);
  clearLog();
});

test('the telephone rings once for a workout: that it has is written down with it, and only there', () => {
  clearLog();
  const now = Date.now(), at = now + 25 * 6e4, later = now + 2 * 864e5;
  addFlight({ at: now - 864e5, who: 'murugan', n: 1, seconds: 100, said: 'at six', plan: { at, hour: true } });
  addFlight({ at: now - 7e7, who: 'leela', n: 1, seconds: 100, said: 'on Wednesday', plan: { at: later, hour: true } });
  assert.equal(upcoming().plan.at, at);
  rang(at);
  assert.deepEqual(readLog().map((f) => f.plan), [{ at, hour: true, rang: true }, { at: later, hour: true }]);
  assert.equal(upcoming().plan.at, at, 'it is still the next one');
});

test('who rings and who asks although the page is closed: half an hour before the next workout, and on the evening after it until somebody has heard how it went', () => {
  const on = (day, h, m = 0) => +new Date(2026, 11, day, h, m), short = (list) => list.map(({ ring, at, until }) => [ring ? 'ring' : 'ask', at, until]);
  const told = (plan, more) => { clearLog(); addFlight({ at: on(28, 19), who: 'murugan', n: 1, seconds: 100, said: 'leg day', round: 5, plan, ...more }); };
  told({ at: on(29, 18), hour: true });
  const both = [['ring', on(29, 17, 30), on(29, 18)], ['ask', on(29, 21), on(30, 0)]];
  assert.deepEqual(short(bells(on(28, 19, 5))), both);
  assert.deepEqual(short(bells(on(29, 17, 31))), both, 'the knock may come a moment later than the clock');
  assert.deepEqual(short(bells(on(29, 18, 1))), both.slice(1), 'now it is too late to ring');
  assert.deepEqual(bells(on(30, 0, 1)), [], 'and nobody asks in the middle of the night');
  told({ at: on(29, 12) });
  assert.deepEqual(short(bells(on(28, 19, 5))), [['ask', on(29, 21), on(30, 0)]], 'without an hour nobody knows when to ring');
  told({ at: on(29, 22), hour: true });
  assert.deepEqual(short(bells(on(28, 19, 5))).at(-1), ['ask', on(30, 9), on(30, 12)], 'after a late one they ask in the morning');
  told({ at: on(29, 6), hour: true });
  addFlight({ at: on(29, 7), who: 'murugan', n: 2, seconds: 100, winded: true, went: true, back: on(29, 6), said: 'tomorrow at seven', round: 5, plan: { at: on(30, 7), hour: true } });
  assert.deepEqual(short(bells(on(29, 7, 5))), [['ring', on(30, 6, 30), on(30, 7)], ['ask', on(30, 21), on(31, 0)]], 'you have told him, so only the next one is left');
  clearLog();
  assert.deepEqual(bells(), []);
});

const when = (month, day, h, m = 0) => +new Date(month === 1 ? 2027 : 2026, month - 1, day, h, m); // 28 December 2026 is a Monday

test('fixed days: said once, and after that the next workout and the last one come into the book by themselves', () => {
  clearLog();
  const now = when(12, 28, 18, 10);
  assert.equal(everyWeek(), null);
  assert.equal(fillWeek('murugan', now), false, 'nobody has said anything');
  goWeekly([5, 2, 2], { at: when(12, 29, 18), hour: true }, now);
  assert.deepEqual([everyWeek().days, everyWeek().h, everyWeek().m], [[2, 5], 18, 0]);
  assert.equal(fillWeek('murugan', now), true);
  assert.equal(fillWeek('murugan', now), false, 'only once');
  assert.deepEqual(workouts(now).map((w) => [w.at, w.ahead]), [[when(12, 29, 18), true]]);
  assert.equal(readLog().length, 0, 'it is no flight');
  assert.ok(isWeekly(upcoming(now).plan));
  // on Saturday, and nobody has looked in since Monday
  const sat = when(1, 2, 11);
  assert.equal(fillWeek('leela', sat), true);
  assert.deepEqual(workouts(sat).map((w) => [w.at, w.ahead, w.went]), [[when(12, 29, 18), false, undefined], [when(1, 1, 18), false, undefined], [when(1, 5, 18), true, undefined]]);
  assert.equal(knownTo('leela', 1, sat).plan.at, when(1, 1, 18), 'they ask about the last one');
  assert.equal(theNext(sat).plan.at, when(1, 5, 18));
  tick(when(1, 1, 18), true);
  assert.equal(fillWeek('leela', sat), false, 'and a tick brings nothing back');
  clearLog();
  assert.equal(everyWeek(), null, 'a torn up logbook has no fixed days either');
});

test('fixed days: a workout that has begun is still the one of today, and one that you have done an hour earlier counts for that evening', () => {
  clearLog();
  goWeekly([1, 4], { at: when(12, 28, 18), hour: true }, when(12, 28, 9));
  assert.equal(fillWeek('murugan', when(12, 28, 18, 20)), true);
  assert.equal(upcoming(when(12, 28, 18, 20)).plan.at, when(12, 28, 18));
  clearLog();
  goWeekly([1, 4], { at: when(12, 28, 18), hour: true }, when(12, 28, 9));
  addFlight({ at: when(12, 28, 17), who: 'murugan', n: 1, seconds: 100, winded: true });
  fillWeek('murugan', when(12, 28, 17, 30));
  assert.equal(upcoming(when(12, 28, 17, 30)).plan.at, when(12, 31, 18), 'nobody has to go twice on one day');
  clearLog();
});

test('fixed days: whoever says it in the hour after six has not missed that one', () => {
  clearLog();
  const now = when(12, 29, 18, 40), friday = when(1, 1, 18); // a Tuesday
  goWeekly([2, 5], { at: friday, hour: true }, now);
  assert.equal(fillWeek('murugan', now), true);
  assert.deepEqual(workouts(now).map((w) => w.at), [friday], 'nobody had planned the one of today');
  assert.deepEqual([bells(now).find((b) => b.ring), bells(now).find((b) => !b.ring)].map((b) => b.plan.at), [friday, friday], 'so nobody asks about it tonight either');
  assert.equal(fillWeek('murugan', when(12, 29, 21)), false);
  clearLog();
});

test('fixed days without an hour are kept as well: nobody can ring, but they ask on each of these evenings', () => {
  clearLog();
  const monday = when(12, 28, 15), wed = when(12, 30, 12), fri = when(1, 1, 12), mon = when(1, 4, 12);
  goWeekly([1, 3, 5], { at: wed }, monday);
  assert.deepEqual([everyWeek().days, everyWeek().h, everyWeek().m], [[1, 3, 5], undefined, undefined]);
  assert.equal(fillWeek('murugan', monday), true);
  assert.equal(fillWeek('murugan', monday), false, 'only once');
  assert.deepEqual(workouts(monday).map((w) => [w.at, w.hour, w.ahead]), [[wed, undefined, true]], 'Wednesday, and not this Monday, because half of it was over');
  assert.deepEqual([isWeekly(upcoming(monday).plan), isWeekly({ at: wed, hour: true }), isWeekly({ at: when(12, 31, 12) })], [true, false, false]);
  assert.deepEqual([bells(monday).filter((b) => b.ring).length, bells(monday).slice(0, 3).map((b) => b.at)], [0, [when(12, 30, 21), when(1, 1, 21), when(1, 4, 21)]]);
  assert.equal(upcoming(when(12, 30, 18)).plan.at, wed, 'there is time for it until the evening');
  assert.equal(fillWeek('murugan', when(12, 30, 18)), false);
  assert.equal(fillWeek('leela', when(1, 2, 10)), true);
  assert.deepEqual(workouts(when(1, 2, 10)).map((w) => [w.at, w.ahead]), [[wed, false], [fri, false], [mon, true]], 'and on Saturday Friday is in the book, too');
  assert.match(googleWorkout(upcoming(when(1, 2, 10)).plan, 'https://a/', ['Workout', '']), /dates=20270104%2F20270105.*RRULE%3AFREQ%3DWEEKLY%3BBYDAY%3DMO%2CWE%2CFR/);
  clearLog();
});

test('fixed days without an hour: one tap on an hour is for all of them, and nothing stands twice in the book', () => {
  clearLog();
  const tuesday = when(12, 29, 15), wed = when(12, 30, 12), seven = when(12, 30, 19);
  addFlight({ at: tuesday, who: 'murugan', n: 1, seconds: 120, said: 'mon wed fri evening after office', round: 5, plan: { at: wed } });
  goWeekly([1, 3, 5], { at: wed }, tuesday);
  assert.equal(fillWeek('murugan', tuesday), false, 'you have told him about Wednesday yourself');
  goWeekly([1, 3, 5], { at: seven, hour: true }, tuesday);
  moveList(wed, { at: seven, hour: true });
  fillWeek('murugan', tuesday);
  assert.deepEqual([workouts(tuesday).map((w) => w.at), everyWeek().h, everyWeek().off], [[seven], 19, []]);
  assert.deepEqual(bells(tuesday).filter((b) => b.ring).map((b) => b.plan.at).slice(0, 3), [seven, when(1, 1, 19), when(1, 4, 19)]);
  clearLog();
  goWeekly([1, 3, 5], { at: seven, hour: true }, when(12, 28, 15));
  fillWeek('murugan', when(12, 28, 15));
  assert.equal(upcoming(when(12, 28, 15)).plan.at, when(12, 28, 19), 'on a Monday afternoon the first one is this evening');
  clearLog();
  goWeekly([3], { at: wed }, tuesday);
  fillWeek('murugan', tuesday);
  notThisTime(wed);
  assert.deepEqual([everyWeek().off, isWeekly({ at: wed })], [[wed], false], 'and one of them may be on another day');
  clearLog();
});

test('whoever comes straight from it and gets up before the landing has the box of today ticked, and no other', () => {
  clearLog();
  const now = when(12, 29, 18, 40), six = when(12, 29, 18), friday = when(1, 1, 18);
  goWeekly([2, 5], { at: six, hour: true }, when(12, 27, 20));
  fillWeek('murugan', now);
  assert.equal(upcoming(now).plan.at, six, 'without that he would ask whether the shoes are on');
  cameFromIt(now);
  fillWeek('murugan', now);
  assert.deepEqual(workouts(now).map((w) => [w.at, w.went]), [[six, true], [friday, undefined]]);
  assert.equal(upcoming(now).plan.at, friday);
  assert.ok(!bells(now).some((b) => b.plan.at < friday), 'and tonight nobody asks whether it has happened');
  cameFromIt(when(12, 30, 18));
  assert.equal(workouts(now)[1].went, undefined, 'nothing was planned for Wednesday, and Friday stays open');
  tick(six, false);
  cameFromIt(now);
  assert.equal(workouts(now)[0].went, false, 'what you have ticked yourself counts more');
  clearLog();
  keepList(undefined, { at: six, hour: true }, 'murugan');
  cameFromIt(when(12, 29, 13));
  assert.equal(upcoming(when(12, 29, 13)).plan.at, six, 'at one you come from another one, and he still rings before the one at six');
  cameFromIt(when(12, 29, 17));
  assert.equal(upcoming(when(12, 29, 17)), undefined, 'an hour early is this one');
  clearLog();
});

test('fixed days: whoever puts one of them on another day and then back again has it back', () => {
  clearLog();
  const now = when(12, 28, 9), tue = when(12, 29, 18);
  goWeekly([2, 5], { at: tue, hour: true }, now);
  notThisTime(when(12, 30, 18));
  assert.deepEqual(everyWeek().off, [], 'a Wednesday is none of them');
  notThisTime(tue);
  assert.equal(isWeekly({ at: tue, hour: true }), false);
  goWeekly([2, 5], { at: tue, hour: true }, now);
  assert.equal(isWeekly({ at: tue, hour: true }), true);
  clearLog();
});

test('fixed days: another day for one of them, another hour for all of them, and none at all', () => {
  clearLog();
  const now = when(12, 28, 9);
  goWeekly([2, 5], { at: when(12, 29, 18), hour: true }, now);
  fillWeek('murugan', now);
  moveList(when(12, 29, 18), { at: when(12, 30, 7), hour: true });
  fillWeek('murugan', now);
  assert.deepEqual(workouts(now).map((w) => w.at), [when(12, 30, 7)], 'this week it is on Wednesday, and not on Tuesday as well');
  assert.equal(isWeekly(upcoming(now).plan), false);
  assert.deepEqual(bells(now).filter((b) => b.ring).map((b) => b.plan.at), [when(12, 30, 7), when(1, 1, 18), when(1, 5, 18), when(1, 8, 18)], 'he does not ring on this Tuesday');
  const thursday = when(12, 31, 9);
  tick(when(12, 30, 7), true);
  fillWeek('murugan', thursday);
  assert.equal(upcoming(thursday).plan.at, when(1, 1, 18));
  goWeekly([2, 5], { at: when(1, 1, 19), hour: true }, thursday);
  assert.equal(upcoming(thursday), undefined, 'what had come by itself goes with its hour');
  fillWeek('murugan', thursday);
  assert.equal(upcoming(thursday).plan.at, when(1, 1, 19));
  keepList({ moves: [['squat', 2, 8]], done: [] }, { at: when(1, 1, 19), hour: true }, 'murugan');
  goWeekly([], undefined, thursday);
  assert.equal(everyWeek(), null);
  assert.equal(upcoming(thursday).plan.at, when(1, 1, 19), 'but one that you have a plan for stays');
  clearLog();
});

test('fixed days: whoever does the whole plan before its day has done one more, and goes on that day all the same', () => {
  clearLog();
  const now = when(12, 28, 21), tue = when(12, 29, 18), list = { moves: [['squat', 2, 8]], done: ['squat'] };
  addFlight({ at: now - 6e5, who: 'murugan', n: 1, seconds: 120, said: 'every Tuesday and Friday at six', round: 5, plan: { at: tue, hour: true, list } });
  goWeekly([2, 5], { at: tue, hour: true }, now - 6e5);
  moveList(tue, { at: now, hour: true }, true);
  tick(now, true);
  fillWeek('murugan', now);
  assert.equal(upcoming(now).plan.at, tue, 'Tuesday stays');
  assert.equal(theNext(now).plan.at, tue, 'and the plan and the telephone are about the same one');
  assert.deepEqual(workouts(now).map((w) => [w.at, w.went, Boolean(w.list)]), [[now, true, true], [tue, undefined, false]]);
  assert.equal(lastTime(tue).squat.move[2], 8, 'what was done counts for the plan after it');
  clearLog();
});

test('whoever has ticked a workout and got an answer to that is not asked on the plane whether it has happened', () => {
  clearLog();
  sit(on(27, 21), 'murugan', 1, { said: 'tomorrow at six', round: 5, plan: { at: on(28, 18), hour: true } });
  const tonight_ = on(28, 21);
  tick(on(28, 18), true);
  assert.equal(knownTo('murugan', 2, tonight_).said, 'tomorrow at six', 'a tick alone has told nobody');
  heardOf(workouts(tonight_)[0]);
  assert.equal(knownTo('murugan', 2, tonight_), null);
  assert.equal(knownTo('iqbal', 1, tonight_), null, 'and he tells nobody else');
  assert.equal(workouts(tonight_)[0].went, true, 'the tick stays');
  sit(tonight_, 'murugan', 2, { said: 'Friday at seven', round: 5, plan: { at: on(32, 19), hour: true } });
  assert.equal(knownTo('murugan', 3, on(32, 22)).said, 'Friday at seven', 'and the next one is asked about again');
  clearLog();
  // on fixed days there may be an older one that nobody has ticked. It does not move up into the place of the one that you have just talked about
  sit(on(20, 21), 'murugan', 1, { said: 'every Tuesday and Friday at six', round: 5, plan: { at: on(22, 18), hour: true } });
  keepList({ where: 'gym', minutes: 20, easy: [], moves: [['squat', 2, 8]], done: [] }, { at: on(25, 18), hour: true }, 'murugan');
  const sat = on(26, 12);
  assert.equal(knownTo('murugan', 2, sat).plan.at, on(25, 18));
  tick(on(25, 18), true);
  heardOf(workouts(sat).at(-1));
  assert.equal(knownTo('murugan', 2, sat), null);
  clearLog();
});

test('"not tomorrow, my knee hurts" has no day in it, and it reaches the plan all the same, but only on that evening', () => {
  clearLog();
  const now = Date.now(), flight = (at, more) => addFlight({ at, who: 'murugan', n: 1, seconds: 120, ...more });
  assert.equal(saidOf(undefined), undefined);
  flight(now - 3 * 864e5, { said: 'my back hurts', round: 5 });
  assert.deepEqual([lately(), saidOf(undefined)], [undefined, undefined], 'three days ago is not this evening');
  flight(now - 6e4, { said: 'not tomorrow, my knee hurts', round: 5, also: ['leg day', 3] });
  assert.equal(saidOf(undefined), 'not tomorrow, my knee hurts');
  assert.equal(lately().also[0], 'leg day');
  assert.equal(saidOf({ said: 'Thursday at six' }), 'Thursday at six', 'what you said about that workout comes first');
  flight(now, { said: 'my mother is waiting', round: 2 });
  assert.equal(saidOf(undefined), undefined, 'who is waiting for you is nothing for a plan');
  clearLog();
});

test('fixed days: he rings and asks for two weeks, also when you do not come by, and in your calendar it is one entry that comes back', () => {
  clearLog();
  const now = when(12, 28, 9), link = 'https://x.y/', words = ['Workout.', 'why'];
  goWeekly([1, 3, 5], { at: when(12, 28, 18), hour: true }, now);
  fillWeek('murugan', now);
  const all = bells(now), rings = all.filter((b) => b.ring), asks = all.filter((b) => !b.ring);
  assert.deepEqual(rings.map((b) => b.at), [when(12, 28, 17, 30), when(12, 30, 17, 30), when(1, 1, 17, 30), when(1, 4, 17, 30), when(1, 6, 17, 30), when(1, 8, 17, 30), when(1, 11, 17, 30)]);
  assert.deepEqual(asks.map((b) => b.at), [when(12, 28, 21), when(12, 30, 21), when(1, 1, 21), when(1, 4, 21), when(1, 6, 21), when(1, 8, 21), when(1, 11, 21)]);
  tick(when(12, 28, 18), true);
  assert.equal(bells(when(12, 28, 20)).filter((b) => !b.ring)[0].at, when(12, 30, 21), 'whoever has ticked it is not asked');
  const plan = { at: when(12, 30, 18), hour: true };
  assert.match(workoutEntry(plan, link, words, words), /UID:workout-weekly@[\s\S]*RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR[\s\S]*UID:after-weekly@[\s\S]*RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR/);
  assert.match(decodeURIComponent(googleWorkout(plan, link, words)), /recur=RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR/);
  assert.match(ringingCall(plan, link, words), /UID:ring-weekly@[\s\S]*RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR/);
  assert.doesNotMatch(workoutEntry({ at: when(12, 31, 18), hour: true }, link, words), /RRULE/, 'one on another day is only that one');
  book(when(12, 30, 18), 'google');
  assert.equal(everyWeek().booked, 'google', 'all of them are in there');
  goWeekly([5], { at: when(1, 1, 23), hour: true }, now);
  assert.match(askingCall({ at: when(1, 1, 23), hour: true }, link, words), /DTSTART:20270102T010000[\s\S]*BYDAY=SA/, 'after midnight it is the next day');
  clearLog();
});

test('a workout that you have ticked is over, so the plan is about the next one', () => {
  clearLog();
  const now = when(12, 28, 19), moves = [['march', 1, 90], ['squat', 2, 8]];
  keepList({ moves, done: ['march'] }, { at: when(12, 28, 18), hour: true }, 'murugan');
  assert.equal(theNext(now).plan.at, when(12, 28, 18), 'in the middle of it the plan stays in reach');
  tick(when(12, 28, 18), true);
  assert.equal(theNext(now), undefined);
  clearLog();
  keepList({ moves, done: ['march'] }, { at: when(12, 28, 18), hour: true }, 'murugan');
  addFlight({ at: when(12, 28, 20), who: 'murugan', n: 1, seconds: 100, breaths: 12, said: 'good', round: 4, back: when(12, 28, 18), went: true });
  assert.equal(theNext(when(12, 28, 20, 5)), undefined, 'you have told them how it went, so it is over as well');
  clearLog();
});

test('what you tell them about your next workout is in the book at once, and only once after the landing', () => {
  clearLog();
  const now = Date.now(), at = now + 20 * 36e5, plan = { at, hour: true };
  const flown = (at, more) => ({ at, who: 'murugan', n: 1, seconds: 100, breaths: 12, start: 14, end: 8, ...more });
  jot(plan, 'murugan', now);
  assert.equal(upcoming(now)?.plan.at, at, 'before they land');
  addFlight(flown(now + 6e4, { plan }));
  assert.equal(workouts(now + 7e4).length, 1);
  assert.ok(!upcoming(now + 7e4).desk, 'it stands with the flight now');
  clearLog();
  jot(plan, 'murugan', now);
  keepJotted(); // you have left in the middle
  keepList({ where: 'gym', minutes: 20, easy: [], moves: [['squat', 2, 8]], by: '', done: [] }, plan, 'murugan');
  addFlight(flown(now + 6e4, { plan: { at: at + 48 * 36e5, hour: true } }));
  assert.equal(workouts(now + 7e4).length, 2, 'a later flight takes nothing away');
  assert.ok(upcoming(now + 7e4).plan.list, 'and the plan for it is still there');
  clearLog();
  jot(plan, 'murugan', now);
  jot({ at: at + 24 * 36e5, hour: true }, 'murugan', now + 1000); // no, Wednesday
  assert.deepEqual(workouts(now + 2000).map((w) => w.at), [at + 24 * 36e5]);
  jot(null);
  assert.equal(upcoming(now + 2000), undefined, 'there will be none');
  jot(plan, 'murugan', now);
  addFlight(flown(now + 6e4, {})); // your last answer was about something else
  assert.equal(upcoming(now + 7e4)?.plan.at, at);
  clearLog();
});

test('leg day, and a knee that hurts: that stays in the book when you get up before they land', () => {
  clearLog();
  const now = Date.now(), at = now + 20 * 36e5, plan = { at, hour: true }, words = { said: 'leg day tomorrow, but my knee hurts', round: 5, also: ['too much work', 1] };
  jot(plan, 'murugan', now, words);
  keepJotted(); // you are gone
  const entry = upcoming(now + 1000);
  assert.deepEqual([entry.said, entry.round, entry.also, entry.tapped], [words.said, 5, words.also, undefined]);
  keepList({ where: 'gym', minutes: 20, easy: ['knee'], moves: [['bridge', 2, 8]], by: '', done: [] }, plan, 'murugan');
  assert.equal(saidOf(theOneAt(at)), words.said, 'and it is still there when the plan is written');
  assert.equal(readLog().length, 0, 'but that was no flight');
  clearLog();
  jot(plan, 'murugan', now, words);
  addFlight({ at: now + 6e4, who: 'murugan', n: 1, seconds: 100, breaths: 12, said: words.said, round: 5, plan });
  assert.equal(workouts(now + 7e4).length, 1, 'they have landed, so it stands with the flight, and only once');
  clearLog();
  jot(plan, 'murugan', now); // a finger on a button says nothing
  assert.deepEqual([upcoming(now + 1000).said, upcoming(now + 1000).tapped], [undefined, true]);
  clearLog();
});

test('a day without an hour stands at noon in the book, and twelve o\'clock is an hour all the same', () => {
  clearLog();
  const noon = new Date(Date.now() + 2 * 864e5).setHours(12, 0, 0, 0);
  jot({ at: noon, hour: false }, 'murugan');
  keepJotted();
  moveList(noon, { at: noon, hour: true });
  assert.deepEqual([theOneAt(noon).plan.hour, theOneAt(noon).plan.sure], [true, true]);
  clearLog();
});

test('one evening, one workout: what you tell them takes over the list, and the hour when you name none', () => {
  clearLog();
  const now = Date.now(), day = (n, h) => new Date(now + n * 864e5).setHours(h, 0, 0, 0), noon = { at: day(2, 12) }, seven = { at: day(2, 19), hour: true };
  const list = { where: 'gym', minutes: 20, easy: [], moves: [['squat', 2, 8]], by: '', done: [] }, flown = (more) => ({ at: now + 6e4, who: 'murugan', n: 1, seconds: 100, breaths: 12, ...more });
  const book = () => workouts(now + 7e4).map((w) => [w.at, w.hour, w.list?.moves.length]), rings = () => bells(now + 7e4).filter((b) => b.ring).map((b) => b.plan.at);
  keepList(list, { at: day(2, 18), hour: true }, 'murugan'); // from the sheet
  jot(noon, 'murugan', now, { said: 'the day after tomorrow again', round: 4 });
  assert.deepEqual([book(), upcoming(now + 1).said], [[[day(2, 18), true, 1]], 'the day after tomorrow again'], 'they have named the day only, so it is still at six');
  jot(seven, 'murugan', now + 1, { said: 'at seven this time', round: 5 });
  assert.deepEqual(book(), [[day(2, 19), true, 1]], 'and now it is at seven, with the list');
  jot({ at: day(3, 12) }, 'murugan', now + 2, { said: 'no, one day later', round: 5 });
  assert.deepEqual(book(), [[day(2, 18), true, 1], [day(3, 12), undefined, undefined]], 'another day takes nothing away');
  jot(null);
  assert.deepEqual(book(), [[day(2, 18), true, 1]], 'you have changed your mind, and what was there before is back');
  jot(seven, 'murugan', now + 3, { said: 'at seven', round: 5 });
  addFlight(flown({ plan: seven, said: 'at seven', round: 5 }));
  assert.deepEqual([book(), rings()], [[[day(2, 19), true, 1]], [day(2, 19)]], 'they have landed, and the list is still there');
  keepList(list, { at: day(4, 18), hour: true }, 'murugan');
  assert.deepEqual(rings(), [day(2, 19), day(4, 18)], 'he rings before both of them, also when you do not open the page in between');
  markLast({ plan: { at: day(4, 12) } });
  assert.deepEqual(book(), [[day(4, 18), true, 1]], 'another day on the card, and the one that stood there comes together with it');
  clearLog();
});

test('fixed days without an hour: a day that you name with an hour is the one he rings on', () => {
  clearLog();
  const now = Date.now(), day = (n, h) => new Date(now + n * 864e5).setHours(h, 0, 0, 0), weekday = (n) => new Date(day(n, 12)).getDay();
  goWeekly([weekday(1), weekday(3)], { at: day(1, 12) }, now);
  fillWeek('murugan', now);
  assert.equal(upcoming(now).plan.hour, undefined);
  jot({ at: day(1, 19), hour: true }, 'murugan', now, { said: 'tomorrow at seven', round: 5 });
  addFlight({ at: now + 6e4, who: 'murugan', n: 1, seconds: 100, breaths: 12, said: 'tomorrow at seven', round: 5, plan: { at: day(1, 19), hour: true } });
  assert.deepEqual(bells(now + 7e4).filter((b) => b.ring).map((b) => b.plan.at), [day(1, 19)]);
  assert.equal(upcoming(now + 7e4).plan.at, day(1, 19));
  clearLog();
  goWeekly([weekday(1), weekday(3)], { at: day(1, 18), hour: true }, now);
  assert.deepEqual(asAlways({ at: day(3, 12) }), { at: day(3, 18), hour: true }, 'as always is at six');
  assert.deepEqual(asAlways({ at: day(3, 7), hour: true }), { at: day(3, 7), hour: true });
  clearLog();
});

test('another day for a workout takes the place of the one that had come into the book by itself', () => {
  clearLog();
  const now = Date.now(), day = (n, h) => new Date(now + n * 864e5).setHours(h, 0, 0, 0);
  goWeekly([new Date(day(2, 12)).getDay()], { at: day(2, 18), hour: true }, now);
  fillWeek('murugan', now);
  keepList(undefined, { at: day(1, 20), hour: true }, 'murugan');
  moveList(day(1, 20), { at: day(2, 20), hour: true });
  assert.deepEqual([upcoming(now).plan.at, workouts(now).length], [day(2, 20), 1]);
  assert.deepEqual(bells(now).filter((b) => b.ring).slice(0, 1).map((b) => b.plan.at), [day(2, 20)], 'and he rings before that one');
  clearLog();
});

test('two workouts on one day: the one you come from at noon does not tick the one at six, and on that evening somebody wants to know about it', () => {
  clearLog();
  const noon = when(12, 29, 11, 50), six = when(12, 29, 18), rows = (now, worked) => workouts(now, worked).map((w) => [w.at, w.went, w.ahead, w.open]);
  cameFromIt(noon);
  addFlight({ at: noon, who: 'murugan', n: 1, seconds: 120, winded: true, said: 'today at six', round: 5, plan: { at: six, hour: true }, back: 0 });
  assert.deepEqual(rows(noon, true), [[noon, true, false, false], [six, undefined, true, true]], 'on the card right after it');
  assert.deepEqual(rows(when(12, 29, 21)), [[noon, true, false, false], [six, undefined, false, true]], 'and that evening it has a question mark');
  tick(six, false);
  assert.deepEqual(rows(when(12, 29, 21)), [[noon, true, false, false], [six, false, false, true]], 'skipped, and noon still counts');
  tick(six, true);
  assert.deepEqual(workouts(when(12, 29, 21)).filter((w) => w.went).length, 2);
  clearLog();
});

test('one workout stays one line: whoever comes earlier than planned, later, or twice', () => {
  const six = when(12, 29, 18), said = { who: 'murugan', n: 1, seconds: 120, said: 'tomorrow at six', round: 5, plan: { at: six, hour: true } }, rows = (now) => workouts(now).map((w) => [w.at, w.went]);
  for (const [h, m] of [[15, 0], [17, 30], [18, 50], [20, 0]]) {
    clearLog();
    addFlight({ ...said, at: when(12, 28, 20) });
    cameFromIt(when(12, 29, h, m));
    addFlight({ at: when(12, 29, h, m), who: 'iqbal', n: 1, seconds: 120, winded: true, back: 0 });
    assert.deepEqual(rows(when(12, 29, 21)), [[six, true]], `at ${h}:${m}`);
  }
  clearLog();
  addFlight({ ...said, at: when(12, 28, 20) });
  addFlight({ at: when(12, 29, 11, 50), who: 'murugan', n: 2, seconds: 120, winded: true, back: six, went: true, said: 'I went at noon instead', round: 4 });
  assert.deepEqual(rows(when(12, 29, 21)), [[six, true]], 'six hours early, and you have told them that this was it');
  clearLog();
  addFlight({ ...said, at: when(12, 28, 20) });
  addFlight({ at: when(12, 29, 11, 50), who: 'murugan', n: 2, seconds: 120, winded: true, back: six, said: 'not yet, that was only a walk', round: 4 });
  assert.deepEqual(rows(when(12, 29, 21)), [[when(12, 29, 11, 50), true], [six, undefined]], 'and this was not');
  clearLog();
  addFlight({ ...said, at: when(12, 28, 20), said: 'tomorrow at ten', plan: { at: when(12, 29, 10), hour: true } });
  addFlight({ at: when(12, 29, 11), who: 'murugan', n: 2, seconds: 120, winded: true, back: when(12, 29, 10), went: true, said: 'today at six again', round: 5, also: ['it was good', 4], plan: { at: six, hour: true } });
  assert.deepEqual(rows(when(12, 29, 21)), [[when(12, 29, 10), true], [six, undefined]], 'ten o\'clock is what you came from, and six is the next one');
  clearLog();
  addFlight({ ...said, at: when(12, 28, 20) });
  addFlight({ ...said, at: when(12, 28, 21), who: 'iqbal', said: 'at ten in the morning', plan: { at: when(12, 29, 10), hour: true } });
  assert.equal(workouts(when(12, 28, 22)).length, 1, 'two hours for one day, and nothing has happened yet');
  tick(when(12, 29, 10), true);
  assert.deepEqual(workouts(when(12, 29, 21)).map((w) => w.went), [true, true], 'one tick is for the line, and eight hours apart they were two');
  clearLog();
  const real = Date.now;
  try { // the plan was there before, on that evening and not on the day on which somebody runs this
    Date.now = () => when(12, 28, 19);
    keepList({ moves: [['march', 1, 60]], done: [] }, { at: when(12, 29, 18, 30), hour: true }, 'murugan');
    Date.now = () => when(12, 28, 20);
    addFlight({ ...said, at: when(12, 28, 20) });
  } finally { Date.now = real; }
  tick(six, true);
  assert.equal(workouts(when(12, 29, 21)).length, 1);
  clearLog();
});

test('whatever you plan after you came from one is another one, also when it begins soon', () => {
  const half = when(12, 29, 17, 30), eight = when(12, 29, 20), rows = (now, worked) => workouts(now, worked).map((w) => [w.at, w.went, w.ahead]);
  clearLog();
  jot({ at: eight, hour: true }, 'murugan', half - 6e4, { said: 'tonight at eight, once more', round: 5 }); // said on the flight, so it is in the book before they land
  cameFromIt(half);
  assert.deepEqual(rows(half), [[eight, undefined, true]], 'nobody ticks what you have just told them');
  addFlight({ at: half, who: 'murugan', n: 1, seconds: 120, winded: true, said: 'tonight at eight, once more', round: 5, plan: { at: eight, hour: true }, back: 0 });
  assert.deepEqual(rows(half + 5000, true), [[half, true, false], [eight, undefined, true]], 'on the card');
  assert.deepEqual(rows(when(12, 29, 22, 30)), [[half, true, false], [eight, undefined, false]]);
  clearLog();
  // "Now", in the same minute in which they have landed
  const real = Date.now, landed = half + 40_000;
  addFlight({ at: landed, who: 'murugan', n: 1, seconds: 120, winded: true, back: 0 });
  try { Date.now = () => landed + 15_000; keepList({ moves: [['squat', 2, 8]], done: [] }, { at: half, hour: true }, 'murugan'); } finally { Date.now = real; }
  assert.deepEqual(rows(when(12, 29, 21)).map(([, went]) => went), [undefined, true], 'that evening somebody asks about it');
  tick(half, false);
  assert.deepEqual(rows(when(12, 29, 21)).map(([, went]) => went), [false, true]);
  clearLog();
});

test('seven in the morning did not happen, and it is going to be six in the evening', () => {
  clearLog();
  const seven = when(12, 29, 7), six = when(12, 29, 18);
  addFlight({ at: when(12, 28, 20), who: 'murugan', n: 1, seconds: 120, said: 'tomorrow at seven', round: 5, plan: { at: seven, hour: true } });
  tick(seven, false);
  keepList(undefined, { at: six, hour: true }, 'murugan');
  assert.deepEqual(workouts(when(12, 29, 9)).map((w) => [w.at, w.went, w.ahead]), [[seven, false, false], [six, undefined, true]]);
  tick(six, true);
  assert.deepEqual(workouts(when(12, 29, 21)).map((w) => [w.at, w.went]), [[seven, false], [six, true]], 'the morning stays as it was');
  tick(seven, true);
  assert.deepEqual(workouts(when(12, 29, 21)).map((w) => [w.at, w.went]), [[seven, true], [six, true]]);
  clearLog();
  // the same, only that you have told a passenger and not tapped
  addFlight({ at: when(12, 28, 20), who: 'murugan', n: 1, seconds: 120, said: 'tomorrow at seven', round: 5, plan: { at: seven, hour: true } });
  addFlight({ at: when(12, 29, 9), who: 'murugan', n: 2, seconds: 120, back: seven, went: false, said: 'today at six', round: 5, also: ['no, the bed won', 4], plan: { at: six, hour: true } });
  assert.deepEqual(workouts(when(12, 29, 21)).map((w) => [w.at, w.went, w.said]), [[seven, false, 'no, the bed won'], [six, undefined, undefined]]);
  clearLog();
});

test('fixed days said straight from a workout begin after today, also when today is one of them and the hour is still to come', () => {
  clearLog();
  const noon = when(12, 29, 11, 50), friday = when(1, 1, 18); // a Tuesday
  goWeekly([2, 5], { at: friday, hour: true }, noon, true);
  jot({ at: friday, hour: true }, 'murugan', noon, { said: 'every Tuesday and Friday at six', round: 5 });
  assert.equal(fillWeek('murugan', noon), false, 'whoever gets up before they land finds Friday in the book, and nothing else');
  assert.deepEqual(workouts(noon).map((w) => w.at), [friday]);
  assert.deepEqual(bells(noon).filter((b) => b.ring).slice(0, 2).map((b) => b.plan.at), [friday, when(1, 5, 18)], 'nobody rings today');
  assert.ok(isWeekly({ at: friday, hour: true }));
  clearLog();
  goWeekly([2, 5], { at: when(12, 29, 18), hour: true }, noon);
  assert.equal(fillWeek('murugan', noon), true);
  assert.deepEqual(workouts(noon).map((w) => w.at), [when(12, 29, 18)], 'and whoever has not been there yet begins today');
  clearLog();
});

test('in the middle of a workout is only who has ticked something just now, and the boxes that you try the evening before tick no workout', () => {
  const six = when(12, 30, 18), moves = [['march', 1, 60], ['squat', 2, 10], ['bridge', 2, 12], ['legsup', 1, 60]];
  const book = (last, done = ['march', 'squat'], plan = {}) => { clearLog(); addFlight({ at: when(12, 28, 20), who: 'murugan', n: 1, seconds: 120, said: 'Wednesday at six', round: 5, plan: { at: six, hour: true, list: { where: 'home', minutes: 20, moves, done, own: true, last }, ...plan } }); };
  book(when(12, 29, 21));
  for (const [h, m] of [[9, 0], [15, 30], [17, 35], [18, 20]]) assert.equal(midway(when(12, 30, h, m)), null, `ticked on the evening before, and now it is ${h}:${m}`);
  book(when(12, 30, 17, 50));
  assert.equal(midway(when(12, 30, 17, 55))?.at, six, 'whoever is ten minutes early is in the middle of it');
  assert.equal(midway(when(12, 30, 18, 55))?.at, six, 'also when there was no box to tick for an hour');
  assert.equal(midway(when(12, 30, 19, 30)), null, 'but later somebody asks how it went');
  book(when(12, 30, 19, 20));
  assert.equal(midway(when(12, 30, 19, 30))?.at, six, 'unless you have begun late and are still ticking');
  assert.equal(midway(when(12, 30, 21, 5)), null);
  book(when(12, 30, 15));
  assert.equal(midway(when(12, 30, 15, 5)), null, 'three hours before the time somebody only tries the boxes');
  book(when(12, 30, 18, 40), moves.map(([id]) => id));
  assert.equal(midway(when(12, 30, 18, 45)), null, 'with every box ticked it is done');
  book(when(12, 30, 18, 40));
  addFlight({ at: when(12, 30, 18, 50), who: 'murugan', n: 2, seconds: 25, short: true });
  assert.equal(midway(when(12, 30, 18, 51))?.at, six, 'three breaths are only in between');
  addFlight({ at: when(12, 30, 18, 55), who: 'murugan', n: 2, seconds: 120 });
  assert.equal(midway(when(12, 30, 18, 56)), null, 'but after a whole flight nobody offers you the same two minutes again');
  book(when(12, 30, 17, 24));
  const rung = (h, m) => bells(when(12, 30, h, m)).filter((b) => b.ring).map((b) => b.plan.at);
  assert.deepEqual([rung(17, 25), rung(17, 10)], [[], [six]], 'nobody rings about the shoes of somebody who has begun early');
  pretend(JSON.parse(store.get('seat14b.log')));
  assert.equal(midway(when(12, 30, 17, 55)), null, 'an evening that is only looked at begins with the question of that evening, whatever you have ticked today');
  clearLog();
  clearLog();
});

test('"tonight at six", said after some boxes were ticked in the morning, is another workout', () => {
  const now = when(12, 30, 10, 44), six = when(12, 30, 18), list = { where: 'home', minutes: 20, moves: [['march', 1, 60], ['squat', 2, 10], ['bridge', 2, 12]], done: ['march'], own: true, last: when(12, 30, 10, 38) };
  clearLog();
  addFlight({ at: when(12, 30, 10, 42), who: 'murugan', n: 1, seconds: 60, said: 'I go again tonight at six', round: 5, plan: { at: six, hour: true, list } });
  cameFromIt(now);
  assert.deepEqual(workouts(now).map((w) => w.at), [six]);
  clearLog();
});

test('whoever goes hours before the time and does half of the plan was there, and nobody rings in the evening', () => {
  const now = when(12, 30, 10, 40), six = when(12, 30, 18), moves = [['march', 1, 60], ['squat', 2, 10], ['bridge', 2, 12], ['legsup', 1, 60]];
  const book = (last) => { clearLog(); addFlight({ at: when(12, 28, 20), who: 'murugan', n: 1, seconds: 120, said: 'Wednesday at six', round: 5, plan: { at: six, hour: true, list: { where: 'home', minutes: 20, moves, done: ['march', 'squat'], own: true, last } } }); };
  book(when(12, 30, 10, 38));
  cameFromIt(now);
  assert.deepEqual(workouts(now).map((w) => [w.at, w.went, w.ahead]), [[now, true, false]], 'one workout, and it was now');
  assert.equal(bells(now).filter((b) => b.ring).length, 0);
  book(when(12, 29, 21));
  cameFromIt(now);
  assert.deepEqual(workouts(now).map((w) => [w.at, w.went, w.ahead]).at(-1), [six, undefined, true], 'but boxes from the evening before say nothing about this morning');
  clearLog();
});
