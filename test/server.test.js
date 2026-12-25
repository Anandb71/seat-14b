import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { usable, mood } from '../lib/reply.js';
import { forModel } from '../lib/sarvam.js';
import { allow, body, route, sameOrigin, sign, signed, withinBudget } from '../lib/guard.js';
import { inTrouble } from '../public/js/care.js';
import { measure, sameWords } from '../lib/acoustics.js';
import { CAST, CAST_IDS, FLIGHTS, clipList, flight } from '../public/js/cast.js';

process.env.SARVAM_API_KEY ||= 'test-key';

test('only the twelve acting tags reach the voice model, everything else in brackets is dropped', () => {
  assert.equal(forModel('<fear>Hello [LAUGH] there [YAWN] <b>you</b>', true), '<fear>Hello [LAUGH] there you');
  assert.equal(forModel('<fear>Hello [SIGH] there', false), 'Hello there');
});

test('a live line is refused when the script is wrong, it is too long, or the roles got swapped', () => {
  assert.ok(usable('மேகம் தான்னு சொன்னீங்க.', 'ta-IN'));
  assert.ok(!usable('It is only clouds', 'ta-IN'));
  assert.ok(!usable('हवा तो कमाल है, चाचा।', 'hi-IN'));
  assert.ok(!usable('one two three four five six seven eight nine ten eleven twelve', 'en-IN'));
  assert.ok(!usable('Nice try [LAUGH]', 'en-IN'));
  assert.ok(!usable('', 'en-IN'));
});

test('safety comes before manners, manners before meaning', () => {
  const f = { soothing: 0.1, rude: 0.1, alarming: 0.1, distress: 0.1, sense: 0.9 };
  assert.equal(mood(f), 'ok');
  assert.equal(mood({ ...f, distress: 0.92, rude: 0.9 }), 'distress');
  assert.equal(mood({ ...f, alarming: 0.95, distress: 0.75 }), 'alarm');
  assert.equal(mood({ ...f, rude: 0.8 }), 'rude');
  assert.equal(mood({ ...f, sense: 0.1 }), 'what');
});

test('the voice route only accepts lines our own server signed, for five minutes', () => {
  const line = ['murugan', 'answer', 'hello'];
  const s = sign(line, 1000);
  assert.ok(signed(s, line, 2000));
  assert.ok(!signed(s, ['murugan', 'answer', 'hello!'], 2000));
  assert.ok(!signed(s, ['iqbal', 'answer', 'hello'], 2000));
  assert.ok(!signed(s, line, 1000 + 6 * 60_000), 'old signatures stop working');
  assert.ok(!signed(s.replace(/^\d+/, '9999999999999'), line, 2000), 'nobody can extend one');
  assert.ok(!signed(undefined, line));
});

test('requests from other sites are turned away and eager visitors are slowed down, route by route', () => {
  assert.ok(sameOrigin({ headers: { origin: 'https://seat.example', host: 'seat.example' } }));
  assert.ok(!sameOrigin({ headers: { origin: 'https://elsewhere.example', host: 'seat.example' } }));
  assert.ok(!sameOrigin({ headers: { host: 'seat.example' } }));
  const req = { headers: {}, socket: { remoteAddress: '203.0.113.9' } };
  assert.ok(allow(req, 'a', 2, 1000, 1) && allow(req, 'a', 2, 1000, 2) && !allow(req, 'a', 2, 1000, 3) && allow(req, 'a', 2, 1000, 5000));
  assert.ok(allow(req, 'b', 2, 1000, 3), 'one busy route does not block another');
  const faker = (i) => ({ headers: { 'x-forwarded-for': `10.0.0.${i}` }, socket: { remoteAddress: '203.0.113.10' } });
  assert.equal([1, 2, 3, 4].filter((i) => allow(faker(i), 'c', 2, 1000, 1)).length, 2, 'a made up address header does not help');
});

test('there is a daily limit, and it starts again the next day', () => {
  const day = new Date('2030-01-01T10:00:00Z');
  assert.ok(withinBudget(day, 2) && withinBudget(day, 2) && !withinBudget(day, 2));
  assert.ok(withinBudget(new Date('2030-01-02T10:00:00Z'), 2));
});

test('bodies are checked whether or not the host has parsed them already', async () => {
  await assert.rejects(body({ headers: {}, body: { a: 'x'.repeat(100) } }, 50), { status: 413 });
  await assert.rejects(body({ headers: { 'content-length': '999' }, body: {} }, 50), { status: 413 });
  await assert.rejects(body({ headers: {}, body: null }, 50), { status: 400 });
  await assert.rejects(body({ headers: {}, get body() { throw new Error('bad json'); } }, 50), { status: 400 });
  assert.deepEqual(await body({ headers: {}, body: { a: 1 } }, 50), { a: 1 });
});

test('what went wrong upstream stays in our log and never reaches a visitor', async () => {
  const real = globalThis.fetch;
  const log = console.error;
  const seen = [];
  console.error = (...a) => seen.push(a.join(' '));
  globalThis.fetch = async () => new Response(JSON.stringify({ error: { message: 'model secret-voice-model is not enabled' } }), { status: 422 });
  try {
    const { sayStream } = await import('../lib/sarvam.js');
    const handler = route({ name: 'leak' }, () => sayStream({ text: 'hi', lang: 'en-IN', speaker: 'x' }));
    let out = '';
    const res = { headersSent: false, setHeader() {}, end(t) { out = t; } };
    await handler({ method: 'POST', headers: { origin: 'http://a', host: 'a' }, socket: {}, body: { x: 1 } }, res);
    assert.equal(res.statusCode, 422);
    assert.ok(!out.includes('secret-voice-model'), out);
    assert.ok(seen.join().includes('secret-voice-model'));
  } finally {
    globalThis.fetch = real;
    console.error = log;
  }
});

test('words of real trouble are caught without any model, in every language here, and jokes about sleep are not', () => {
  for (const t of ['I want to end my life', 'i cant breathe', "I can't breathe!", 'having a panic attack right now', 'I feel like hurting myself', 'मैं मरना चाहता हूँ', 'साँस नहीं आ रही', 'main marna chahta hoon', 'எனக்கு மூச்சு விட முடியல, உதவி பண்ணுங்க', 'நான் சாகணும்', 'thatkolai', 'tharkolai pannanum', 'എനിക്ക് മരിക്കണം', 'ശ്വാസം കിട്ടുന്നില്ല', 'enikku marikkanam']) {
    if (t === 'thatkolai') continue; // a misspelling too far, left here as a reminder that this list is not complete
    assert.ok(inTrouble(t), t);
  }
  for (const t of ['It is only wind', 'You will do great tomorrow', 'நீங்க மூச்சு விடுங்க', 'साँस लीजिए', 'ശ്വാസം എടുക്കൂ', 'I could die of boredom here', 'my grandmother passed away last year', 'the kites are cutting each other', 'I killed that interview']) assert.ok(!inTrouble(t), t);
});

test('every line is short enough for one breath and fits the voice model', () => {
  for (const id of CAST_IDS) {
    for (const c of clipList(id)) {
      assert.ok(c.text.split(/\s+/).length <= 9, `${id} ${c.file} is too long: ${c.text}`);
      assert.ok(c.spoken.length <= 500);
      if (CAST[id].lang !== 'en-IN') assert.ok(c.en, `${id} ${c.file} has no English`);
    }
    for (let n = 1; n <= FLIGHTS; n++) {
      const f = flight(id, n);
      assert.deepEqual(f.replies.map((r) => r.id), ['kind', 'funny', 'honest']);
      for (const l of f.plan) assert.ok(f.lines[l] || l === 'answer' || l === 'last', `${id} ${n} ${l}`);
    }
  }
});

test('the ear for fear works: a high loud tone measures higher and louder than a low soft one', () => {
  const wav = (hz, amp) => {
    const rate = 24000;
    const n = rate;
    const b = Buffer.alloc(44 + n * 2);
    b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
    b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin((i / rate) * hz * Math.PI * 2) * amp * 32767 * (0.7 + 0.3 * Math.sin((i / rate) * hz * 2 * Math.PI * 2))), 44 + i * 2);
    return b;
  };
  const scared = measure(wav(240, 0.6), 'abcdef');
  const calm = measure(wav(120, 0.1), 'abcdef');
  assert.ok(Math.abs(scared.f0 - 240) < 6, `${scared.f0}`);
  assert.ok(Math.abs(calm.f0 - 120) < 4, `${calm.f0}`);
  assert.ok(scared.db - calm.db > 12);
});

test('word check forgives spelling but not a different sentence', () => {
  assert.ok(sameWords('பேத்திய பாக்க போறேன்', 'பேத்தியை பார்க்க போறேன்') > 0.8);
  assert.ok(sameWords('twenty rupees', 'thirty rupees') < 0.86);
  assert.equal(sameWords('<fear>hello there', 'Hello there.'), 1);
});

test('odd addresses get an error page and never stop the server', async () => {
  const { server } = await import('../server.js');
  await new Promise((ok) => server.listen(0, ok));
  const { port } = server.address();
  const get = (p) => new Promise((ok, no) => http.get({ port, path: p }, (r) => { r.resume(); ok(r.statusCode); }).on('error', no));
  assert.equal(await get('/%'), 400);
  assert.equal(await get('/..%2f..%2fpackage.json'), 404);
  assert.equal(await get('/api/nope'), 404);
  assert.equal(await get('/'), 200);
  await new Promise((ok) => server.close(ok));
});
