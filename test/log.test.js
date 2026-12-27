import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { if (store.full) throw new Error('quota'); store.set(k, v); }, removeItem: (k) => store.delete(k) };
const { addFlight, boardingCall, clearLog, forget, googleCall, howLongAgo, km, markLast, minutes, nextEvening, nights, paceWords, readLog, tonight } = await import('../public/js/log.js');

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
  assert.equal(paceWords(7.48, 7.52), 'a steady 7.5');
  assert.equal(paceWords(12.2, 7.4), '12.2 to 7.4');
  assert.equal(paceWords(null, 7.4), '');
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

test('the same entry as a link for Google Calendar', () => {
  const u = new URL(googleCall(11, new Date(2030, 0, 1, 22, 5), 'https://seat.example/'));
  assert.equal(u.origin + u.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(u.searchParams.get('dates'), '20300101T220500/20300101T221000');
  assert.equal(u.searchParams.get('recur'), 'RRULE:FREQ=DAILY;COUNT=11');
  assert.match(u.searchParams.get('details'), /https:\/\/seat\.example\/$/);
});
