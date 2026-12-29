import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import bell from '../api/bell.js';
import dueNow from '../api/due.js';
import { due, halves, known, knock } from '../lib/bell.js';

const D = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' }).d;
const HOME = 'https://fcm.googleapis.com/fcm/send/abc:DEF_1-2';
const MINUTE = 6e4;

/** Runs something with these settings and this answer from the world outside, and returns every request that went out. */
async function outside(env, answer, doing) {
  const [real, before, loud] = [globalThis.fetch, { ...process.env }, console.error], sent = [];
  for (const k of ['BELL_KEY', 'VERCEL', 'VERCEL_REGION', 'VERCEL_DEPLOYMENT_ID']) delete process.env[k];
  Object.assign(process.env, env);
  console.error = () => {};
  globalThis.fetch = async (url, o = {}) => { sent.push({ url: String(url), ...o }); return new Response(null, { status: typeof answer === 'function' ? answer(String(url)) : answer }); };
  try { return { out: await doing(), sent }; } finally { globalThis.fetch = real; console.error = loud; for (const k of Object.keys(process.env)) if (!(k in before)) delete process.env[k]; Object.assign(process.env, before); }
}
async function ask(route, body, headers = {}) {
  let out = '';
  const res = { headersSent: false, setHeader() {}, end(t) { out = t; } };
  await route({ method: 'POST', headers: { origin: 'http://a', host: 'a', 'x-forwarded-for': `198.51.100.${Math.floor(Math.random() * 250)}`, 'x-vercel-oidc-token': 'pass', ...headers }, body }, res);
  return { status: res.statusCode, ...JSON.parse(out) };
}

test('a knock is empty, and it carries a mark that only our key can make and everybody can check', async () => {
  const now = Date.now();
  const { out, sent: [r] } = await outside({ BELL_KEY: D }, 201, () => knock(HOME, now + 25 * MINUTE, now));
  assert.equal(out, true);
  assert.equal(r.url, HOME);
  assert.equal(r.body, undefined, 'whoever carries it learns nothing');
  assert.equal(r.headers.TTL, '1500', 'after that it is too late for the shoes');
  const [, claim, mark, open] = /^vapid t=([\w-]+\.[\w-]+)\.([\w-]+), k=([\w-]+)$/.exec(r.headers.Authorization);
  assert.equal(open, halves(D).open);
  const point = Buffer.from(open, 'base64url');
  assert.ok(point.length === 65 && point[0] === 4);
  const key = crypto.createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: point.subarray(1, 33).toString('base64url'), y: point.subarray(33).toString('base64url') } });
  assert.ok(crypto.verify('sha256', Buffer.from(claim), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(mark, 'base64url')));
  const { aud, exp, sub } = JSON.parse(Buffer.from(claim.split('.')[1], 'base64url'));
  assert.equal(aud, 'https://fcm.googleapis.com');
  assert.ok(exp > now / 1000 && exp < now / 1000 + 86400 && /^https:/.test(sub));
});

test('we only knock at doors that a maker of browsers has given out', () => {
  for (const to of [HOME, 'https://updates.push.services.mozilla.com/wpush/v2/gAAA', 'https://web.push.apple.com/QGx', 'https://wns2-pn1p.notify.windows.com/w/?token=BQY']) assert.ok(known(to), to);
  for (const to of ['http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.evil.example/x', 'https://evil.example/fcm.googleapis.com', 'https://a@fcm.googleapis.com/x', 'https://fcm.googleapis.com:8443/x', 'https://notify.windows.com.evil.example/', 'https://localhost/', 'nonsense', '', null, undefined, 7, `${HOME}${'x'.repeat(1000)}`]) assert.ok(!known(to), String(to));
});

test('without a key nobody offers to ring, and with one the browser gets the open half and never the other', async () => {
  assert.equal((await outside({}, 201, () => ask(bell, {}))).out.key, undefined);
  const { out } = await outside({ BELL_KEY: D }, 201, () => ask(bell, {}));
  assert.equal(out.key, halves(D).open);
  assert.ok(!JSON.stringify(out).includes(D));
});

test('a copy says what it has no key for, and with all of them it says nothing about that', async () => {
  const all = { BELL_KEY: D, SARVAM_API_KEY: 'k', SARVAM_COWORK_AGENT_ID: 'a', SARVAM_COWORK_KEY: 'k', SARVAM_VOICE_AGENTS_KEY: 'k', SARVAM_ORG_ID: 'o', SARVAM_WORKSPACE_ID: 'w', SARVAM_VOICE_AGENT_MURUGAN: 'm' };
  const none = async (gone) => (await outside({ ...all, ...Object.fromEntries(gone.map((k) => [k, ''])) }, 201, () => ask(bell, {}))).out.bare;
  assert.equal(await none([]), undefined, 'on our own site');
  assert.deepEqual(await none(['SARVAM_API_KEY', 'SARVAM_VOICE_AGENT_MURUGAN', 'SARVAM_COWORK_KEY']), ['answers', 'phone', 'agent']);
  assert.deepEqual(await none(['SARVAM_COWORK_KEY']), ['agent']);
});

test('a whole office behind one address may open the page at once, and only setting bells has a small limit', async () => {
  const from = { 'x-forwarded-for': '203.0.113.77' }, at = Date.now() + 90 * MINUTE, times = [[at, at + 30 * MINUTE]];
  const { out } = await outside({ BELL_KEY: D, VERCEL: '1', VERCEL_REGION: 'bom1', VERCEL_DEPLOYMENT_ID: 'dpl_1' }, 201, async () => {
    const visits = [], bells = [];
    for (let i = 0; i < 120; i++) visits.push((await ask(bell, {}, from)).status);
    for (let i = 0; i < 40; i++) bells.push((await ask(bell, { to: HOME, times }, from)).status);
    return { visits, bells };
  });
  assert.ok(out.visits.every((s) => s === 200));
  assert.deepEqual([out.bells.filter((s) => s === 200).length, out.bells.at(-1)], [30, 429]);
});

test('until its minute comes an address waits in the queue, with nothing about you next to it', async () => {
  const at = Date.now() + 90 * MINUTE, times = [[at, at + 30 * MINUTE], [at + 240 * MINUTE, at + 420 * MINUTE]];
  const { out, sent } = await outside({ BELL_KEY: D, VERCEL: '1', VERCEL_REGION: 'bom1', VERCEL_DEPLOYMENT_ID: 'dpl_1' }, 201, () => ask(bell, { to: HOME, times, name: 'somebody', said: 'leg day' }));
  assert.deepEqual(out, { status: 200, waiting: 2 });
  assert.equal(sent.length, 2);
  for (const [i, r] of sent.entries()) {
    assert.equal(r.url, 'https://bom1.vercel-queue.com/api/v3/topic/bell');
    assert.deepEqual(JSON.parse(r.body), { to: HOME, at: times[i][0], until: times[i][1] });
    const left = Number(r.headers['Vqs-Delay-Seconds']);
    assert.ok(Math.abs(left - (times[i][0] - Date.now()) / 1000) < 3);
    assert.equal(Number(r.headers['Vqs-Retention-Seconds']), left + 1800, 'half an hour later the queue has forgotten it');
    assert.equal(r.headers.Authorization, 'Bearer pass');
    assert.equal(r.headers['Vqs-Deployment-Id'], 'dpl_1');
  }
  assert.notEqual(sent[0].headers['Vqs-Idempotency-Key'], sent[1].headers['Vqs-Idempotency-Key']);
  const again = await outside({ BELL_KEY: D, VERCEL: '1' }, 201, () => ask(bell, { to: HOME, times }));
  assert.equal(again.sent[0].headers['Vqs-Idempotency-Key'], sent[0].headers['Vqs-Idempotency-Key'], 'the same minute twice is one knock');
});

test('a time that makes no sense and an address of somebody else are refused', async () => {
  const at = Date.now() + 5 * MINUTE, ok = [[at, at + MINUTE]];
  for (const body of [{ to: 'https://evil.example/', times: ok }, { to: HOME }, { to: HOME, times: [] }, { to: HOME, times: [[at]] }, { to: HOME, times: [[at, at]] }, { to: HOME, times: [['soon', at]] }, { to: HOME, times: [[at - 60 * MINUTE, at]] }, { to: HOME, times: [[at + 90 * 864e5, at + 90 * 864e5 + MINUTE]] }, { to: HOME, times: [[at, at + 3 * 864e5]] }, { to: HOME, times: Array(5).fill(ok[0]) }, { to: HOME, times: null }]) {
    const { out, sent } = await outside({ BELL_KEY: D, VERCEL: '1' }, 201, () => ask(bell, body));
    assert.equal(out.status, 400, JSON.stringify(body));
    assert.equal(sent.length, 0);
  }
  assert.equal((await outside({ BELL_KEY: D, VERCEL: '1' }, 503, () => ask(bell, { to: HOME, times: ok }))).out.status, 502, 'and nobody promises to ring when the queue says no');
});

test('more than a week ahead it is put aside twice, too late is too late, and nobody at home is not an error', async () => {
  const now = Date.now(), far = { to: HOME, at: now + 10 * 864e5, until: now + 10 * 864e5 + 30 * MINUTE };
  const first = await outside({ BELL_KEY: D, VERCEL: '1' }, 201, () => ask(bell, { to: HOME, times: [[far.at, far.until]] }));
  const { 'Vqs-Delay-Seconds': wait, 'Vqs-Retention-Seconds': kept } = first.sent[0].headers;
  assert.ok(Number(wait) < Number(kept) && Number(kept) <= 7 * 86400, 'the queue keeps nothing longer than a week');
  const second = await outside({ BELL_KEY: D, VERCEL: '1' }, 201, () => due(far, { headers: {} }, now + wait * 1000));
  assert.ok(second.sent.length === 1 && second.sent[0].url.includes('vercel-queue.com') && Number(second.sent[0].headers['Vqs-Delay-Seconds']) < 4 * 86400);
  assert.equal((await outside({ BELL_KEY: D }, 201, () => due({ to: HOME, at: now - 40 * MINUTE, until: now - 10 * MINUTE }, {}, now))).sent.length, 0);
  assert.equal((await outside({ BELL_KEY: D }, 410, () => knock(HOME, now + MINUTE))).out, false);
  await assert.rejects(outside({ BELL_KEY: D }, 500, () => knock(HOME, now + MINUTE)), 'and then the queue tries again');
});

test('only the queue can send us knocking, and it hears when that is done', async () => {
  const now = Date.now(), message = { to: HOME, at: now, until: now + 30 * MINUTE };
  const from = { 'ce-type': 'com.vercel.queue.v2beta', 'ce-vqsqueuename': 'bell', 'ce-vqsconsumergroup': 'api/due.js', 'ce-vqsreceipthandle': 'a/b=', 'ce-vqsregion': 'bom1' };
  for (const [env, headers] of [[{ BELL_KEY: D }, from], [{ BELL_KEY: D, VERCEL: '1' }, {}]]) {
    const { out, sent } = await outside(env, 201, () => ask(dueNow, message, headers));
    assert.ok(out.status === 404 && !sent.length);
  }
  const { out, sent } = await outside({ BELL_KEY: D, VERCEL: '1' }, 201, () => ask(dueNow, message, from));
  assert.equal(out.status, 200);
  assert.deepEqual(sent.map((r) => [r.method, r.url]), [['POST', HOME], ['DELETE', 'https://bom1.vercel-queue.com/api/v3/topic/bell/consumer/api%2Fdue.js/lease/a%2Fb%3D']]);
  const down = await outside({ BELL_KEY: D, VERCEL: '1' }, (url) => (url === HOME ? 503 : 204), () => ask(dueNow, message, from));
  assert.ok(down.out.status === 500 && down.sent.length === 1, 'not done, so the queue comes back');
});

/** sw.js with a box, a page and a screen that only look like those of a browser. */
async function knocked(notes, page = []) {
  const on = {}, shown = [], went = [];
  let kept = notes && JSON.stringify(notes);
  const box = { match: async () => (kept ? new Response(kept) : undefined), put: async (_, r) => { kept = await r.text(); } };
  vm.runInNewContext(fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), {
    addEventListener: (k, f) => { on[k] = f; }, caches: { open: async () => box }, URL, Response, console,
    registration: { showNotification: async (title, o) => shown.push({ title, ...o }) },
    clients: { matchAll: async () => page, openWindow: async (url) => went.push(url) },
  });
  const tell = async (k, e = {}) => { let done; on[k]({ waitUntil: (p) => { done = p; }, ...e }); await done; };
  await tell('push');
  return { shown, went, tell, again: () => tell('push') };
}

test('an empty knock shows what lies in the box for that minute, once, and nothing at all when the page is in front of you', async () => {
  const now = Date.now(), ring = { at: now - 2000, until: now + 28 * MINUTE, ring: true, title: 'Murugan is calling', text: 'Are the shoes on?', yes: 'Answer', no: 'Not now', go: '/?call&bell', lang: 'en-IN' };
  const ask = { at: now + 200 * MINUTE, until: now + 380 * MINUTE, title: 'Murugan', text: 'How was it?', go: '/?bell', lang: 'en' };
  const { shown, again, tell, went } = await knocked([ring, ask]);
  assert.deepEqual([shown[0].title, shown[0].body, shown[0].tag, shown[0].requireInteraction, shown[0].actions.map((a) => a.title).join()], ['Murugan is calling', 'Are the shoes on?', 'ring', true, 'Answer,Not now']);
  await again();
  assert.equal(shown.length, 1, 'the queue may bring the same knock twice');
  const closed = [], notification = { data: ring.go, close: () => closed.push(1) };
  await tell('notificationclick', { action: 'no', notification });
  assert.deepEqual([closed.length, went.length], [1, 0]);
  await tell('notificationclick', { action: '', notification });
  assert.deepEqual(went, ['/?call&bell']);
  assert.equal((await knocked([ring], [{ visibilityState: 'visible', url: 'https://a/' }])).shown.length, 0, 'there the telephone rings by itself');
  assert.equal((await knocked([{ ...ring, trial: true }], [{ visibilityState: 'visible', url: 'https://a/' }])).shown.length, 1, 'whoever tries it out wants to see it');
  assert.equal((await knocked([ring], [{ visibilityState: 'hidden', url: 'https://a/' }])).shown.length, 1);
  for (const box of [undefined, [], [ask], [{ ...ring, until: now - 1 }]]) assert.equal((await knocked(box)).shown.length, 0, 'you have changed your plans, so nobody rings');
  const evening = await knocked([{ ...ask, at: now }]);
  assert.deepEqual([evening.shown[0].tag, evening.shown[0].requireInteraction, evening.shown[0].actions], ['asks', false, undefined]);
});
