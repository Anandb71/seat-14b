import test from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { if (store.full) throw new Error('quota'); store.set(k, v); }, removeItem: (k) => store.delete(k) };
const { addFlight, readLog, noteLast, clearLog, nights, km } = await import('../public/js/log.js');

test('flights are kept, notes are attached, nights only count once', () => {
  clearLog();
  const at = new Date(2026, 11, 25, 22).getTime();
  addFlight({ at, who: 'murugan', seconds: 110 });
  addFlight({ at: at + 600_000, who: 'leela', seconds: 100 });
  const log = noteLast('Loud day. Better now.');
  assert.equal(log.at(-1).note, 'Loud day. Better now.');
  assert.equal(log[0].note, undefined);
  assert.equal(nights(readLog()), 1);
  assert.equal(km(100), 23);
});

test('a damaged logbook is read as an empty one, not an error', () => {
  for (const bad of ['{', '"x"', 'null', '{"a":1}', '[1,null,{"at":"x"}]']) {
    store.set('seat14b.log', bad);
    assert.deepEqual(readLog(), []);
  }
});

test('a full or refused storage does not stop a landing', () => {
  clearLog();
  store.full = true;
  assert.equal(addFlight({ at: 1, who: 'naina', seconds: 90 }).length, 1);
  store.full = false;
});
