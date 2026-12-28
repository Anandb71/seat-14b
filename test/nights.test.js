import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL, arc, arcWords, dayInShort, dayName, longDay, shortDay, twelve, unflown, weekDay } from '../public/js/nights.js';
import { nights, tonight } from '../public/js/log.js';
import { CAST_IDS, FLIGHTS } from '../public/js/cast.js';

const evening = (day) => new Date(2026, 11, day, 22, 10).getTime();
const on = (day, who, n, more = {}) => ({ at: evening(day), who, n, seconds: 120, ...more });

test('there are twelve flights: four people, three times each', () => {
  assert.equal(ALL, 12);
  assert.equal(twelve([]).length, 12);
  assert.ok(twelve([]).every((f) => !f.flown));
  const some = twelve([on(24, 'murugan', 1), on(25, 'murugan', 1), on(25, 'leela', 3)]);
  assert.deepEqual(some.filter((f) => f.flown).map((f) => `${f.who} ${f.n}`), ['murugan 1', 'leela 3'], 'the same flight twice is still one of the twelve');
});

test('one a night, and the evening on which the last one lands', () => {
  assert.equal(arc([], evening(25)).last.toDateString(), new Date(2027, 0, 5).toDateString(), 'tonight is the first of twelve');
  const debut = [on(25, 'murugan', 1)];
  assert.equal(arc(debut, evening(25)).last.toDateString(), new Date(2027, 0, 5).toDateString(), 'after tonight eleven are left');
  assert.equal(arc(debut, evening(27)).last.toDateString(), new Date(2027, 0, 6).toDateString(), 'a missed night only moves the end');
  const three = { ...on(25, 'murugan', 0), short: true };
  assert.equal(arc([three], evening(25)).last.toDateString(), new Date(2027, 0, 6).toDateString(), 'three breaths are not one of the twelve, and whoever leaves it at that starts tomorrow');
  assert.equal(arc([three], evening(25)).flown, 0);
  assert.match(arcWords(debut, evening(25)), /^1 of 12 flown\. One a night, and the last one lands on Tuesday,? 5 January\./);
  assert.match(longDay(new Date(2027, 0, 5)), /Tuesday/);
});

test('no browser has to know the days and months in Odia and Punjabi', () => {
  const [months, days] = [new Set(), new Set()];
  for (const [lang, letters] of [['or-IN', /^[\u0B00-\u0B7F]+$/], ['pa-IN', /^[\u0A00-\u0A7F]+$/]]) {
    for (let n = 0; n < 12; n++) { const [day, month] = shortDay(new Date(2027, n, 6), lang).split(' '); assert.equal(day, '6'); assert.match(month, letters); months.add(month); }
    for (let n = 1; n < 8; n++) { const day = longDay(new Date(2027, 0, n), lang).split(', ')[0]; assert.match(day, letters); days.add(day); }
  }
  assert.deepEqual([months.size, days.size], [24, 14]);
  assert.equal(longDay(new Date(2027, 0, 6), 'pa-IN'), 'ਬੁੱਧਵਾਰ, 6 ਜਨਵਰੀ');
  assert.equal(dayInShort(new Date(2027, 0, 6), 'pa-IN'), 'ਬੁੱਧਵਾਰ, 6 ਜਨਵਰੀ', 'also in the logbook');
  assert.match(dayInShort(new Date(2027, 0, 6), 'hi-IN'), /^बुध/);
});

test('twenty past midnight still belongs to the evening before', () => {
  const late = new Date(2026, 11, 27, 0, 20).getTime();
  const log = [on(25, 'murugan', 1), { ...on(26, 'murugan', 2), at: late }];
  assert.equal(nights(log), 2);
  assert.equal(tonight(log, evening(27)), 3, 'so the next evening is the third night and not the second');
  assert.equal(arc(log, late).last.toDateString(), arc(log, evening(26)).last.toDateString(), 'and the last landing does not move');
});

test('whoever starts in the middle of a story still gets the flights that were left out', () => {
  assert.equal(unflown([], 'murugan'), 1);
  assert.equal(unflown([on(25, 'murugan', 3)], 'murugan'), 1);
  assert.equal(unflown([on(25, 'murugan', 3), on(26, 'murugan', 1)], 'murugan'), 2);
  assert.equal(unflown([1, 2, 3].map((n) => on(24 + n, 'murugan', n)), 'murugan'), undefined);
  assert.equal(unflown([{ ...on(25, 'murugan', 0), short: true }], 'murugan'), 1, 'three breaths are not a flight');
});

test('when all twelve are flown nobody counts any more', () => {
  const all = CAST_IDS.flatMap((who, i) => Array.from({ length: FLIGHTS }, (_, n) => on(1 + i * FLIGHTS + n, who, n + 1)));
  assert.equal(arc(all).last, null);
  assert.match(arcWords(all), /keep your seat/);
});

test('a strange logbook does not break the map', () => {
  assert.equal(arc([{ at: 1, who: 'nobody', n: 7, seconds: 1 }, { at: 2, who: 'naina', seconds: 1 }, { at: 3, who: 'naina', n: '2', seconds: 1 }]).flown, 1);
});

test('the card can name tomorrow and the days after it in every language on board', () => {
  const monday = new Date(2026, 11, 28), sunday = new Date(2026, 11, 27, 22), name = (lang, narrow) => dayName(monday, lang, narrow, sunday);
  assert.deepEqual([name(), name('en-IN', true), dayName(sunday, 'en-IN', true, sunday), dayName(new Date(2026, 11, 29), 'en-IN', false, sunday)], ['Tomorrow', 'Mon', 'Today', 'Tue']);
  assert.equal(dayName(monday, 'en-IN', false, new Date(2026, 11, 28, 0, 30)), 'Today', 'at half past midnight it is already Monday, whatever the night feels like');
  assert.equal(weekDay(monday), 'Mon');
  assert.equal(name('pa-IN'), '\u0a15\u0a71\u0a32\u0a4d\u0a39', 'Chrome would write it in English');
  for (const lang of ['hi', 'bn', 'mr', 'gu', 'pa', 'or', 'te', 'kn', 'ta', 'ml'].map((l) => `${l}-IN`)) for (const word of [name(lang), dayName(sunday, lang, true, sunday), weekDay(monday, lang)]) assert.doesNotMatch(word, /[a-z]|^M\d/i, `${lang}: ${word}`);
});
