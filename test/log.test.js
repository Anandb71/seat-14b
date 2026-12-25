import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { if (store.full) throw new Error('quota'); store.set(k, v); }, removeItem: (k) => store.delete(k) };
const { addFlight, boardingCall, clearLog, forget, km, markLast, minutes, nights, paceWords, readLog, tonight } = await import('../public/js/log.js');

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
  addFlight({ at: 1, who: 'naina', seconds: 90, said: 'something heavy' });
  addFlight({ at: 2, who: 'iqbal', seconds: 90, said: 'only wind' });
  forget('something heavy');
  assert.deepEqual(readLog().map((f) => f.said), [null, 'only wind']);
});

test('a change of pace too small to feel is not reported as one', () => {
  assert.equal(paceWords(7.48, 7.52), 'a steady 7.5');
  assert.equal(paceWords(12.2, 7.4), '12.2 to 7.4');
  assert.equal(paceWords(null, 7.4), '');
});

test('the calendar entry leads back to the same passenger, in lines a calendar can read', () => {
  const ics = boardingCall({ id: 'naina', name: 'Naina' }, new Date('2030-01-01T16:30:00Z'), 'https://seat.example');
  assert.ok(ics.split('\r\n').every((l) => l.length <= 75));
  const whole = ics.replaceAll('\r\n ', '');
  assert.match(whole, /SUMMARY:Seat 14B\. Naina is boarding\./);
  assert.match(whole, /URL:https:\/\/seat\.example\/\?with=naina/);
  assert.match(whole, /DTSTART:20300101T163000Z/);
});
