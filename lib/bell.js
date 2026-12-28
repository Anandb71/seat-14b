// Somebody can ring although the page is closed. Your browser has given us an address at its maker, Google, Mozilla, Microsoft or Apple, and at the right minute we knock there.
// The knock is empty. Who rings, and why, lies in a box in your own browser, see public/js/bell.js, so nobody on the way learns a word about your workout.
// Until that minute the address waits in a queue at Vercel, and soon afterwards it is gone from there. So there is still no database.
import crypto from 'node:crypto';
import { SarvamError } from './sarvam.js';

const HOME = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'seat-14b.vercel.app'}`; // whoever runs the push services may want to know who is knocking
const LONGEST = 600_000; // seconds. The queue keeps nothing for more than a week, so what is further away is put aside twice
const text = (x) => Buffer.from(x).toString('base64url');

/** Both halves of our key. A browser gets the open one before it hands out an address, and after that only the other half can wake it. Null without a key, and then nobody offers to ring. */
export function halves(d = process.env.BELL_KEY) {
  if (!d) return null;
  const pair = crypto.createECDH('prime256v1');
  pair.setPrivateKey(Buffer.from(d, 'base64url'));
  const open = pair.getPublicKey(); // 65 bytes: a four, and then x and y
  return { open: text(open), key: crypto.createPrivateKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', d, x: text(open.subarray(1, 33)), y: text(open.subarray(33)) } }) };
}

/** An address that one of the makers of browsers has handed out. Nothing else, because whatever stands here gets a request from our server. */
export function known(to) {
  try {
    const { protocol, hostname, port, username } = new URL(to);
    return String(to).length < 1000 && protocol === 'https:' && !port && !username && /^(fcm\.googleapis\.com|jmt17\.google\.com|([\w-]+\.)+(push\.services\.mozilla|notify\.windows|push\.apple)\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com)$/.test(hostname);
  } catch { return false; }
}

/** Knocks, once. False when nobody lives there any more. until: a phone that is switched off hears of it later, but not after that. */
export async function knock(to, until, now = Date.now()) {
  const { open, key } = halves();
  const claim = [{ typ: 'JWT', alg: 'ES256' }, { aud: new URL(to).origin, exp: Math.floor(now / 1000) + 3600, sub: HOME }].map((o) => text(JSON.stringify(o))).join('.');
  const mark = crypto.sign('sha256', Buffer.from(claim), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  const r = await fetch(to, { method: 'POST', headers: { Authorization: `vapid t=${claim}.${mark}, k=${open}`, TTL: String(Math.max(60, Math.round((until - now) / 1000))), Urgency: 'high' }, signal: AbortSignal.timeout(8000) });
  if (r.status === 404 || r.status === 410) return false;
  if (!r.ok) throw new SarvamError(502, 'Nobody opened the door', `${r.status} ${(await r.text()).slice(0, 200)}`);
  return true;
}

/** Every call of a function comes with a pass for Vercel's own services. */
const pass = (req) => ({ Authorization: `Bearer ${req?.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN || ''}`, ...(process.env.VERCEL_DEPLOYMENT_ID && { 'Vqs-Deployment-Id': process.env.VERCEL_DEPLOYMENT_ID }) });
const queue = (path, region = process.env.VERCEL_REGION) => `https://${/^[a-z]{2,5}\d{1,2}$/.test(region) ? region : 'bom1'}.vercel-queue.com/api/v3/topic/${path}`;

/** Puts it aside until then. On Vercel that is a queue. Anywhere else a clock in this program is enough. message: { to, at, until } */
export async function putAside(message, req, now = Date.now()) {
  const left = Math.min(LONGEST, Math.max(0, Math.round((message.at - now) / 1000)));
  if (!process.env.VERCEL) { setTimeout(() => due(message).catch((e) => console.error('bell', e.detail || e.message)), left * 1000).unref(); return; }
  const r = await fetch(queue('bell'), {
    method: 'POST', body: JSON.stringify(message), signal: AbortSignal.timeout(8000),
    headers: { ...pass(req), 'Content-Type': 'application/json', 'Vqs-Delay-Seconds': String(left), 'Vqs-Retention-Seconds': String(left + 1800), 'Vqs-Idempotency-Key': crypto.createHash('sha256').update(`${message.to} ${message.at} ${left === LONGEST ? now : ''}`).digest('hex') }, // the same minute twice is one knock
  });
  if (!r.ok) throw new SarvamError(502, 'Nobody can ring just now', `queue ${r.status} ${(await r.text()).slice(0, 200)}`);
}

/** The minute has come, or only the end of the longest wait. */
export async function due({ to, at, until }, req, now = Date.now()) {
  if (at - now > 9e4) return putAside({ to, at, until }, req, now);
  if (now < until) await knock(to, until, now);
}

/** Tells the queue that it is done, or it comes back. */
export async function handled(req) {
  const h = (k) => encodeURIComponent(req.headers[`ce-vqs${k}`] || '');
  const r = await fetch(queue(`${h('queuename')}/consumer/${h('consumergroup')}/lease/${h('receipthandle')}`, req.headers['ce-vqsregion']), { method: 'DELETE', headers: pass(req), signal: AbortSignal.timeout(8000) });
  if (!r.ok) console.error('bell', `lease ${r.status} ${(await r.text()).slice(0, 200)}`);
}
