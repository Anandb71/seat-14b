import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { if (store.full) throw new Error('quota'); store.set(k, v); }, removeItem: (k) => store.delete(k) };
const { addFlight, ahead, askAgain, backThen, beats, boardingCall, calmAfter, clearLog, comparable, dayBack, eveningAfter, forget, googleCall, googleWorkout, howLongAgo, km, knownTo, lastTold, markLast, minutes, nextEvening, nights, otherHalf, paceWords, readLog, theDay, tonight, workout, workoutEntry } = await import('../public/js/log.js');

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
  dayBack();
  assert.deepEqual(howLongAgo(readLog()[0].at, now), [24, 1, 22, 5]);
  assert.equal(tonight(readLog(), now), 2);
  assert.deepEqual([readLog()[0].said, readLog()[0].moved], ['tomorrow at six', 1], 'and it does not count as somebody who came back');
  clearLog();
  addFlight({ at: now, who: 'murugan', n: 1, seconds: 120, said: 'tomorrow at six', round: 5, plan: theDay({ days: 1, time: '06:00' }, now) });
  assert.equal(askAgain(readLog()[0], now), false, 'it is still ahead of you, so nobody asks for another one');
  dayBack();
  assert.equal(new Date(readLog()[0].plan.at).toString().slice(0, 21), 'Fri Dec 25 2026 06:00', 'the workout comes a day earlier as well');
  assert.equal(askAgain(readLog()[0], now), true);
  clearLog();
  assert.equal(dayBack().length, 0);
});

test('after that link it is tomorrow evening for them, and the Monday you spoke of is still a Monday', () => {
  clearLog();
  const now = +new Date(2026, 11, 27, 15, 5), six = +new Date(2026, 11, 28, 18); // a Sunday, five past three
  addFlight({ at: now - 3e5, who: 'murugan', n: 1, seconds: 120, said: 'Monday at six, with my daughter', round: 5, plan: theDay({ days: 1, time: '18:00' }, now) });
  const told = () => backThen(readLog()[0], now);
  assert.deepEqual(told(), { ago: [0, 0, 15, 0], plan: { at: six, hour: true }, days: 1, hour: 18, over: false });
  dayBack();
  assert.deepEqual(told(), { ago: [30, 1, 21, 1], plan: { at: six, hour: true }, days: 1, hour: 18, over: true }, 'at nine on Monday evening six is over, whatever the clock on your wall says');
  assert.ok(askAgain(lastTold(readLog(), now), now));
  dayBack();
  assert.deepEqual([readLog()[0].moved, told().ago, told().plan.at], [2, [54, 2, 21, 2], six], 'and once more');
  clearLog();
  addFlight({ at: now - 864e5, who: 'murugan', n: 1, seconds: 120, said: 'My mother', round: 1 });
  assert.deepEqual(told(), { ago: [24, 1, 15, 0] }, 'nothing about a workout, when nobody spoke of one');
  assert.equal('hour' in backThen({ at: now, plan: { at: six, hour: true, either: true } }, now), false, 'at six, and nobody knows which one');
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

test('they come back to the workout that was since then, also when you have flown and talked in between', () => {
  const at = (d, h, m = 0) => +new Date(2026, 11, d, h, m);
  const sunday = { at: at(27, 21), said: 'My interview is tomorrow at nine', round: 1, tapped: true, plan: { at: at(30, 18), hour: true } };
  const monday = { at: at(28, 21), said: 'My mother is waiting', round: 1 }, wednesday = { at: at(30, 21), said: 'My legs hurt', round: 4 };
  assert.equal(lastTold([sunday, monday], at(29, 21)), monday, 'it is still ahead of you');
  assert.equal(lastTold([sunday, monday], at(30, 18, 30)), monday, 'half an hour after it began you may be in the middle of it');
  assert.equal(lastTold([sunday, monday], at(30, 21)), sunday);
  assert.equal(lastTold([sunday, monday, wednesday], at(31, 21)), wednesday, 'they have asked, and once is enough');
  assert.equal(lastTold([{ at: at(27, 21) }, { at: at(28, 21), said: null }]), undefined);
  const day = { at: at(27, 21), tapped: true, plan: { at: at(28, 12) } };
  assert.deepEqual([14, 19].map((h) => [ahead(day, at(28, h)), askAgain(day, at(28, h))]), [[true, false], [false, true]], 'without an hour you have time until seven in the evening');
  assert.equal(ahead({ at: at(27, 21), said: 'my knee hurts', round: 5 }, at(28, 9)), false);
});

test('somebody new has heard at the gate that you had a workout, and nothing else about you', () => {
  clearLog();
  const at = (d, h, m = 0) => +new Date(2026, 11, d, h, m);
  const fly = (more) => { addFlight({ seconds: 120, ...more }); return readLog().at(-1); };
  assert.equal(knownTo('iqbal', 1, at(28, 21)), null, 'your first flight of all');
  const leg = fly({ at: at(27, 21), who: 'murugan', n: 3, said: 'leg day, tomorrow at six', round: 5, plan: { at: at(28, 18), hour: true } });
  assert.deepEqual(knownTo('iqbal', 1, at(28, 21)), leg);
  assert.equal(knownTo('iqbal', 1, at(28, 17)), null, 'it is still ahead of you, and whoever has only just met you does not bring that up');
  assert.deepEqual(knownTo('murugan', 3, at(28, 21)), leg, 'and he remembers it himself');
  fly({ at: at(28, 21), who: 'iqbal', n: 1, seconds: 20, short: true, said: null });
  assert.deepEqual(knownTo('iqbal', 1, at(28, 22)), leg, 'three breaths were no flight');
  fly({ at: at(28, 22), who: 'iqbal', n: 1, said: 'It went well', round: 4 });
  assert.equal(knownTo('leela', 1, at(29, 21)), null, 'one of them has asked already');
  assert.equal(knownTo('iqbal', 1, at(29, 21)), null, 'and nobody meets you for the first time twice');
  fly({ at: at(29, 21), who: 'iqbal', n: 2, said: 'My mother is waiting', round: 1 });
  assert.equal(knownTo('leela', 1, at(30, 21)), null, 'who is waiting for you is between you and him');
  fly({ at: at(30, 21), who: 'iqbal', n: 3, said: 'My knee hurts', round: 1, tapped: true, plan: { at: at(31, 7), hour: true } });
  assert.equal(knownTo('leela', 1, at(31, 21)).who, 'iqbal', 'a day that you only tapped counts as well');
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

test('they ask again when you go only when the last one you told them about is not ahead of you any more', () => {
  const now = +new Date(2026, 11, 28, 21);
  const told = (more) => askAgain({ said: 'tomorrow at six', round: 5, ...more }, now);
  assert.equal(told({ plan: { at: now - 5e7 } }), true);
  assert.equal(told({ plan: { at: now + 5e7 } }), false);
  assert.equal(told({}), true, 'when the sofa lets me go');
  assert.equal(told({ round: 2 }), false);
  assert.equal(told({ said: null }), false);
  assert.equal(askAgain(undefined, now), false);
});

test('the same entry as a link for Google Calendar', () => {
  const u = new URL(googleCall(11, new Date(2030, 0, 1, 22, 5), 'https://seat.example/'));
  assert.equal(u.origin + u.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(u.searchParams.get('dates'), '20300101T220500/20300101T221000');
  assert.equal(u.searchParams.get('recur'), 'RRULE:FREQ=DAILY;COUNT=11');
  assert.match(u.searchParams.get('details'), /https:\/\/seat\.example\/$/);
});
