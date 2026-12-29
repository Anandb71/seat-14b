import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { anyOf, FAMILY, POLITE } from '../lib/tongues.js';
import { CAST, CAST_IDS, CREW, FLIGHTS, TONGUES, clipList, crewLines, flight, moveIn, onPage, tape, tapes } from '../public/js/cast.js';
import { MOVES } from '../public/js/moves.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { bodily } from '../public/js/doctor.js';
import { best, borrowed, prompt, looksAhead } from '../lib/reply.js';
import { sign } from '../lib/guard.js';
import reply from '../api/reply.js';
import voice from '../api/voice.js';

process.env.SARVAM_API_KEY ||= 'test-key';

const LETTERS = { hi: 'Devanagari', mr: 'Devanagari', bn: 'Bengali', gu: 'Gujarati', pa: 'Gurmukhi', or: 'Oriya', te: 'Telugu', kn: 'Kannada', ta: 'Tamil', ml: 'Malayalam' };
const DUBS = Object.keys(LETTERS);
const bare = (t) => t.replace(/14A|14B|\{[abc]\}|Sarvam( AI| Cowork| Voice Agents)?|Prism|Clef|Google Calendar|seat-14b\.ics|\bAI\b/g, ''); // names stay as they are
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const alien = (tongue) => new RegExp(`[^\\p{Script=${LETTERS[tongue]}}\\P{L}]`, 'u');
const foreigners = (tongue) => CAST_IDS.filter((id) => CAST[id].lang !== TONGUES[tongue].lang);

test('whoever speaks the language anyway is not dubbed, and everybody else has a tape of their own', () => {
  assert.deepEqual(tapes(''), ['murugan', 'iqbal', 'leela', 'naina', 'crew']);
  assert.deepEqual(tapes('bn'), ['murugan.bn', 'iqbal.bn', 'leela.bn', 'naina.bn', 'crew.bn']);
  assert.deepEqual(tapes('ta'), ['murugan', 'iqbal.ta', 'leela.ta', 'naina.ta', 'crew.ta']);
  assert.deepEqual(tapes('en'), ['murugan.en', 'iqbal.en', 'leela.en', 'naina', 'crew']);
  assert.equal(tape('murugan'), 'murugan');
  assert.deepEqual(flight('murugan', 1, 'ta').lines, flight('murugan', 1).lines);
  assert.equal(flight('murugan', 1, 'ta').dubbed, '');
});

test('in a dub the language, the lines and the sketch change, and the person, the story and the English do not', () => {
  for (const id of CAST_IDS) for (const tongue of [...DUBS, 'en']) for (let n = 1; n <= FLIGHTS; n++) {
    const [own, dub] = [flight(id, n), flight(id, n, tongue)];
    if (CAST[id].lang === TONGUES[tongue].lang) continue;
    assert.equal(dub.lang, TONGUES[tongue].lang);
    assert.equal(dub.dubbed, tongue);
    assert.deepEqual([dub.name, dub.plan, dub.voice, dub.fear, dub.note], [own.name, own.plan, own.voice, own.fear, own.note]);
    assert.deepEqual(Object.keys(dub.lines), Object.keys(own.lines));
    for (const [k, l] of Object.entries(dub.lines)) {
      assert.equal(l.clip, own.lines[k].clip);
      assert.equal(tongue === 'en' ? l.text : l.en, own.lines[k].en || own.lines[k].text, `${id}.${tongue} ${n} ${k}`);
    }
    assert.ok(dub.persona.includes(`speaks ${TONGUES[tongue].langName}`), dub.persona);
    if (own.langName !== 'English') assert.ok(!dub.persona.replace(/Tamil Nadu/g, '').includes(own.langName), dub.persona);
  }
});

test('every dub is complete, in its own letters, short enough for one breath, and nothing in it sounds like somebody in trouble', () => {
  for (const tongue of DUBS) {
    const fair = (t, what) => {
      assert.ok(new RegExp(`\\p{Script=${LETTERS[tongue]}}`, 'u').test(t), `${what} is missing: ${t}`);
      assert.ok(!alien(tongue).test(bare(t)), `${what} has a letter of another script: ${t}`);
      assert.ok(!/\p{N}|[—–"“”«»()[\]<>]/u.test(bare(t)), `${what} has a digit, a dash or a quote: ${t}`);
      assert.ok(!inTrouble(t) && !maybeTrouble(t), `${what} would stop the story: ${t}`);
    };
    for (const id of foreigners(tongue)) {
      for (const c of clipList(`${id}.${tongue}`)) {
        fair(c.text, `${id}.${tongue} ${c.file}`);
        assert.ok(c.en, `${id}.${tongue} ${c.file} has no English`);
        assert.ok(c.text.split(/\s+/).length <= 10, `${id}.${tongue} ${c.file} is too long: ${c.text}`);
      }
      for (let n = 1; n <= FLIGHTS; n++) {
        const f = flight(id, n, tongue);
        for (const r of [...f.replies, ...f.replies2, ...f.repliesDid, ...f.repliesNext]) { fair(r.text, `${id}.${tongue} ${n} answer`); assert.ok(r.en); assert.ok(borrowed(id, r.text, tongue)); }
        for (const [, line, en] of f.remembers) { fair(line, `${id}.${tongue} remembers`); assert.ok(en); }
      }
    }
    for (const l of Object.values(crewLines(tongue))) { fair(l.text, `crew.${tongue} ${l.clip}`); assert.ok(l.en && l.clip.startsWith(`crew.${tongue}/`)); }
    for (const id of CAST_IDS) for (const k of ['asleep', 'slept', 'resting', 'goal', 'note1', 'note2', 'note3']) fair(onPage(tongue, `${id}.${k}`), `${tongue} page ${id}.${k}`);
    for (const id of CAST_IDS) for (const k of ['knows', 'deal', 'eve']) { const t = onPage(tongue, `${id}.${k}`); if (t) fair(t.replace('{a}', ''), `${tongue} page ${id}.${k}`); } // only where nobody says it about them as about everybody else
    for (const k of ON_PAGE) {
      const t = onPage(tongue, k);
      assert.ok(new RegExp(`\\p{Script=${LETTERS[tongue]}}`, 'u').test(t), `${tongue} page ${k} is missing: ${t}`);
      assert.ok(!alien(tongue).test(bare(t)), `${tongue} page ${k} has a letter of another script: ${t}`);
      assert.ok(!/[—–"“”‘’«»()[\]<>]/u.test(t.replace(/(?<=\p{Script=Oriya})’(?=\p{Script=Oriya})/gu, '')), `${tongue} page ${k} has a dash or a quote: ${t}`); // in Odia it is part of the word for what
      assert.ok(!/(?![0-9])\p{N}/u.test(t), `${tongue} page ${k} has digits that nobody dials: ${t}`);
    }
    for (const k of ON_PAGE) assert.equal([...onPage(tongue, k).matchAll(/\{(\w)\}/g)].map((m) => m[1]).sort().join(''), FILLED[k] || '', `${tongue} ${k} has other gaps than the English`);
    for (const k of ['how_touch', 'how_space', 'worked_touch', 'worked_space']) assert.equal(onPage(tongue, k).match(/\*[^*]+\*/g)?.length, 2, `${tongue} ${k} does not show what the hand does`);
    for (const [, k] of html.matchAll(/data-w="(\w+)"/g)) assert.ok(onPage(tongue, k), `${tongue} ${k} is on the page and stays English`);
    for (const k of ['person', 'closer']) assert.ok(onPage(tongue, k).includes('14416'), `${tongue} ${k} has no number to call`);
    for (const k of ['plan_doctor', 'h_doctor']) assert.ok(onPage(tongue, k).includes('112') && bodily(onPage(tongue, k)), `${tongue} ${k} has no number to call, or doctor.js does not know its words`);
  }
  assert.equal(crewLines()[Object.keys(CREW.lines)[0]].clip.split('/')[0], 'crew');
});
const ON_PAGE = ['easy', 'easy_go', 'whom', 'deal_he', 'deal_she', 'eve_he', 'eve_she', 'see_now', 'photo', 'board', 'three', 'belly', 'worked', 'first', 'seats', 'calm', 'hear', 'five', 'gently', 'person', // the ticket
  'how_touch', 'how_space', 'worked_touch', 'worked_space', 'copies_he', 'copies_she', 'follow', 'listen', 'lying', 'lost', // the hints
  'ask_how', 'speak', 'type', 'say', 'borrow', 'closer', // the question
  'pace', 'cooled', 'whisper_he', 'whisper_she', 'changed', 'felt', 'felt_tight', 'felt_same', 'felt_loose', 'felt_easy', 'again', 'whole', 'remind', 'bed', 'night',
  'c_fear', 'c_you', 'c_off', 'you', 'silent', 'exercise', 'flight', 'night_no', 'nth', 'beside', 'time', 'minutes', 'speaks', 'belly_why', 'twelve', 'last_time', 'arc',
  'arc_all', 'practice', 'so_far', 'pack', 'packing', 'packed', 'pack_no', 'notes_more', // the ticket
  'sound', 'words', 'leave', 'let_go', 'awake', 'long', 'writing', 'by', 'by_on', 'any', 'wait', 'listening', 'nothing',
  'loud', 'no_mic', 'failed', 'photo_again', 'offline', 'ways', 'dinner', 'treadmill', // in the air
  'rest', 'watched', 'listened', 'few', 'longer', 'pressed', 'next1', 'next2', 'next3', 'next_other', 'remembers', 'asks_he', 'asks_she', 'workout', 'sit', 'cal',
  'cal1', 'google', 'ics', 'call', 'call_why', 'reminded', 'other', 'save', 'send', 'note', 'note_how', 'keep', 'kept', 'noted',
  'thanks', 'three_ways', 'shaky', 'plain', 'hushed', 'picked_way', 'heard_way', 'tonight', 'week', 'flown', 'fiction', 'still_shaky',
  'still_plain', 'slower', // the card once more
  'h_title', 'h_breathe', 'h_doctor', 'h_person', 'h_hurt', 'h_call', 'h_112', 'ok_back', // when somebody needs help
  'last_pace', 'under', 'under_last', 'today', 'unvoiced', 'knows_he', 'knows_she', 'log', 'film', 'tear', 'tear_sure', 'log_fine', 'shut', // coming back
  'keep_touch', 'slow', 'stub', 'recorder', 'workouts', 'went_yes', 'went_no', 'went_open', 'went_ahead', 'sample', 'own', 'is_evening', 'back_today', // your workouts, the evening that is made up, and the one that you only have a look at
  'plan', 'plan_next', 'plan_mine', 'plan_what', 'plan_go', 'plan_wait', 'when', 'now', 'where', 'home', 'gym', 'outside', 'length', 'min', 'hurts', 'knee', 'back', 'shoulder', 'wrist', 'ankle', 'about', 'seconds', 'each',
  'plan_by', 'plan_late', 'plan_stop', 'plan_sets', 'plan_first', 'plan_rest', 'plan_spared', 'plan_doctor', 'plan_kg', 'grown', 'cal_other', 'plan_off', 'plan_new', 'plan_again', 'plan_same', 'which_hour', 'other_hour', 'carry', 'carry_how', 'carry_copy', 'carry_here', 'plan_edit', 'plan_done', 'plan_cool', 'weekly', 'done_nth', 'no_matter', 'instead', 'kind', 'day_all', 'day_legs', 'day_push', 'day_pull', // the plan for your next workout
  'ring', 'ring_title', 'ring_what', 'ring_none', 'ring_now', 'ring_then', 'ring_open', 'ring_in', 'ring_yes', 'ring_no', 'ring_wait', 'ring_on', 'ring_off', 'ring_over', 'ring_today', 'ring_lost', 'ring_busy', 'ring_mic', 'ring_type', 'ring_fine', 'bell', 'bell_on', 'bell_off', 'bell_try', 'bell_go', 'bell_no', 'bell_shoes', // the telephone
]; // the card

// what is filled in later: a number, a name, a date
const FILLED = { done_nth: 'a', which_hour: 'a', eve_he: 'a', eve_she: 'a', packing: 'ab', bell: 'b', bell_on: 'ab', bell_try: 'a', bell_go: 'a', bell_shoes: 'b', c_fear: 'a', few: 'ab', pace: 'ab', cooled: 'ab', nth: 'a', minutes: 'a', twelve: 'a', last_time: 'a', arc: 'ab', so_far: 'abc', by: 'a', by_on: 'a', next_other: 'a', sit: 'a', cal: 'ab', cal1: 'b', picked_way: 'a', heard_way: 'a', h_hurt: 'ab', last_pace: 'ab', under: 'a', under_last: 'a', call: 'a', asks_he: 'a', asks_she: 'a', min: 'a', about: 'a', seconds: 'a', plan_by: 'a', plan_cool: 'a', plan_spared: 'a', plan_sets: 'aabb', ring: 'a', ring_title: 'a', ring_in: 'a', ring_over: 'a' };

test('every move in a plan has a name and a how-to in every language, and no two moves have the same name', () => {
  for (const tongue of DUBS) {
    for (const id of Object.keys(MOVES)) {
      const [name, how] = moveIn(tongue, id) || [];
      for (const t of [name, how]) {
        assert.ok(new RegExp(`\\p{Script=${LETTERS[tongue]}}`, 'u').test(t || ''), `${tongue} ${id} is missing: ${t}`);
        assert.ok(!alien(tongue).test(t) && !/[—–"“”‘’«»()[\]<>!-]/u.test(t), `${tongue} ${id}: ${t}`);
      }
      assert.ok([...name].length < 45 && [...how].length < 190, `${tongue} ${id} is too long: ${name} ${how}`);
    }
    assert.equal(new Set(Object.keys(MOVES).map((id) => moveIn(tongue, id)[0])).size, Object.keys(MOVES).length, tongue);
  }
});

test('a dub that nobody has fetched yet, or that does not exist, changes nothing on the page', () => {
  assert.equal(onPage('', 'board'), '');
  assert.equal(onPage('en', 'board'), '');
  assert.equal(onPage('fr', 'iqbal.note1'), '');
});

test('nobody is called uncle or sister in a dub, unless they spoke of one', async () => {
  assert.ok(anyOf(['दादा']).test('अहो दादा, इकडे बघा.') && !anyOf(['दादा']).test('दादागिरी नको.'), 'only as a whole word');
  for (const tongue of DUBS) assert.ok(FAMILY[TONGUES[tongue].lang], tongue);
});

const chat = (o) => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(o) } }] }));
async function ask(body, line) {
  const real = globalThis.fetch;
  let told = '';
  globalThis.fetch = async (url, o) => {
    const { questions, messages, response_format: form } = JSON.parse(o.body);
    if (form?.json_schema.name === 'reading') return chat({ english: 'fine', danger: 'no' });
    if (form?.json_schema.name === 'mistakes') return chat({});
    if (!questions) { told = messages[0].content; return chat(line); }
    return new Response(JSON.stringify({ answers: Object.fromEntries(Object.keys(questions).map((k) => [k, { noul: questions.soothing ? (k === 'sense' ? 0.95 : 0.05) : /sense|same|detail/.test(k) ? 0.9 : 0.02 }])) }));
  };
  let out = '';
  const res = { headersSent: false, setHeader() {}, end(t) { out = t; } };
  try { await reply({ method: 'POST', headers: { origin: 'http://a', host: 'a', 'x-forwarded-for': `198.51.100.${Math.floor(Math.random() * 250)}` }, body: { who: 'murugan', flight: 1, ...body } }, res); } finally { globalThis.fetch = real; }
  return { ...JSON.parse(out), told };
}

test('in a dub the answer is written in that language, and one in another script is not said', async () => {
  const bangla = { heard: 'potholes', answer_en: 'Potholes? My bus knows them all.', answer: 'গর্ত? আমার বাস সব চেনে।', later_en: 'Potholes...', later: 'গর্ত...' };
  const yes = await ask({ said: 'our road has more potholes', tongue: 'bn' }, bangla);
  assert.equal(yes.answer.text, bangla.answer);
  assert.ok(yes.told.includes('Write in Bengali in its own script') && !/Tamil/.test(yes.told), yes.told);
  assert.equal((await ask({ said: 'our road has more potholes' }, bangla)).answer, undefined, 'in his own language he does not suddenly speak Bengali');
  const nobody = await ask({ said: 'our road has more potholes', tongue: '__proto__' }, bangla);
  assert.ok(nobody.told.includes('Write in Tamil'), 'a language we do not have is his own');
});

test('a line with a wrong word in it has to be much better than the others to be said', async () => {
  const real = globalThis.fetch;
  const loud = console.error; console.error = () => {};
  const line = (answer, en) => ({ answer: { text: answer, en }, by: answer });
  const needle = line('இப்போ என்னோட ஊசில சுவாசிச்சிட்டு இருக்கீங்க.', 'You are breathing together with me now.');
  const good = line('நாமளும் இப்போ சேர்ந்து சுவாசிக்கிறோம்.', 'We are breathing together now.');
  /** first and second: what the two proofreaders find in the first line. prism: how sure Prism is of a wrong word there. likes: how much more people like it */
  const pick = async ({ first = '', second = '', prism = 0.02, likes = 0.4, tongue = '', who = 'murugan', lines = [needle, good], plus } = {}) => {
    const asked = [];
    globalThis.fetch = async (url, o) => {
      const { questions, model, response_format: form, messages } = JSON.parse(o.body);
      if (form) { asked.push([model, messages[0].content]); return first === null ? new Response('no', { status: 400 }) : chat({ line_1: model.startsWith('deepseek') ? first : second, line_2: '' }); }
      if (questions.retell) return new Response(JSON.stringify({ answers: Object.fromEntries(Object.keys(questions).map((k) => [k, { probabilities: k === 'weakest' ? {} : { line_1: 0.5 + likes / 2, line_2: 0.5 - likes / 2 } }])) }));
      asked.push(Object.keys(questions));
      return new Response(JSON.stringify({ answers: Object.fromEntries(Object.keys(questions).map((k) => [k, { noul: /^line_1_(word|other)$/.test(k) ? prism : /sense|same/.test(k) ? 0.9 : 0.02 }])) }));
    };
    try { return { ...(await best(who, lines, 'hello', undefined, undefined, '', tongue, undefined, plus)), asked }; } finally { globalThis.fetch = real; }
  };
  try {
    assert.equal((await pick()).by, needle.by, 'nobody has found anything');
    assert.equal((await pick({ first: 'ஊசில' })).by, needle.by, 'one doubt is not enough');
    assert.equal((await pick({ first: 'ஊசில', second: 'ஊசில' })).by, good.by, 'two are');
    assert.equal((await pick({ first: 'ஊசில', prism: 0.7 })).by, good.by, 'and so are one of them and Prism');
    assert.equal((await pick({ first: 'வேற', second: 'வேற' })).by, needle.by, 'a word that is not in the line is no mistake in it');
    assert.equal((await pick({ first: 'ஊசில', second: 'ஊசில', likes: 1 })).by, needle.by, 'a much better line may still win');
    assert.equal((await pick({ first: null })).by, needle.by, 'when nobody can check, people decide as before');
    const alone = await pick({ first: 'ஊசில', second: 'ஊசில', prism: 0.9, lines: [needle] });
    assert.equal(alone.by, needle.by, 'and one doubtful line is better than none');
    // after a skipped workout
    const [rest, run] = [line('என் பஸ்ஸும் ஓய்வு எடுக்கும்.', 'My bus also takes a rest day.'), line('பஸ்ஸும் நிக்கும், நாளைக்கு மறுபடி ஓடும்.', 'The bus stops, too, and runs again tomorrow.')], skipped = { lines: [rest, run], plus: looksAhead };
    assert.equal((await pick({ ...skipped, plus: undefined, likes: 0.15 })).by, rest.by);
    assert.equal((await pick({ ...skipped, likes: 0.15 })).by, run.by, 'the one that looks ahead wins when they are liked about the same');
    assert.equal((await pick({ ...skipped, likes: 0.9 })).by, rest.by, 'and not when the other one is liked much more');
    const english = await pick({ who: 'naina', lines: [line('Then we breathe together.', ''), line('Same here.', '')] });
    assert.ok(!english.asked.some((x) => typeof x[1] === 'string' && x[1].startsWith('You grew up')) && !english.asked.flat().includes('line_1_word'), 'nobody proofreads the English of the writers');
  } finally { console.error = loud; }
});

test('a line that was written for one language is not spoken in another', async () => {
  const quiet = console.error;
  console.error = () => {};
  const speak = async (body) => { const res = { headersSent: false, setHeader() {}, end() {} }; await voice({ method: 'POST', headers: { origin: 'http://a', host: 'a', 'x-forwarded-for': '198.51.100.251' }, body }, res); return res.statusCode; };
  try {
    const sig = sign(['murugan', 'bn', 'answer', 'গর্ত?']);
    assert.equal(await speak({ who: 'murugan', as: 'answer', text: 'গর্ত?', sig }), 403);
    assert.equal(await speak({ who: 'murugan', tongue: 'hi', as: 'answer', text: 'গর্ত?', sig }), 403);
  } finally { console.error = quiet; }
});

test('the examples for the writer are in the language of the dub too', () => {
  const messages = prompt('murugan', 1, 'hello', undefined, 'en');
  const shown = messages.filter((m) => m.role === 'assistant').map((m) => JSON.parse(m.content).answer).join(' ');
  assert.ok(/^[\p{Script=Latin}\P{L}]+$/u.test(shown), shown);
  assert.ok(messages[0].content.includes('Write in English, plain and warm'));
});

test('nobody on board is on familiar terms with a stranger, not in a recording and not in a live line', () => {
  for (const tongue of DUBS) {
    const { you, sleep, familiar } = POLITE[TONGUES[tongue].lang];
    assert.ok(!familiar.test(you) && !familiar.test(sleep), tongue);
    for (const id of foreigners(tongue)) for (const c of clipList(`${id}.${tongue}`)) assert.ok(!familiar.test(c.text), `${id}.${tongue} ${c.file}: ${c.text}`);
    const system = (id, words) => prompt(id, 1, words, undefined, tongue)[0].content;
    assert.ok(foreigners(tongue).every((id) => system(id, 'x').includes(you) && system(id, 'x').includes(sleep)), tongue);
  }
  assert.ok(POLITE['te-IN'].familiar.test('నిద్రపో... అంతా బాగుంటుంది...') && !POLITE['te-IN'].familiar.test('నిద్రపోండి...'));
  assert.ok(!prompt('murugan', 1, 'x')[0].content.includes('polite')); // in their own language they have always known how to talk to you
});
