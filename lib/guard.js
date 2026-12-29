// The public demo spends one shared key, so every route checks where a request came from, how big it is,
// how often it comes, and how much has been spent today.
//
// Counts live in memory. They reset when a function instance restarts and are not shared between instances,
// so this slows people down and is not a hard ceiling. The real ceiling is the credit balance of the key.

import crypto from 'node:crypto';
import { SarvamError } from './sarvam.js';

const hits = new Map();
const spent = { day: '', calls: 0 };
const cared = { day: '', calls: 0 };
const used = new Map(); // signatures that have been performed, until they run out

/** Our own server.js marks its requests as direct, so there the socket is the visitor and a header can be made up.
 *  On a host like Vercel the socket is only the host, and the host writes the header itself. */
function visitor(req) {
  const from = req.direct ? req.socket?.remoteAddress : req.headers['x-forwarded-for'] || req.headers['x-real-ip'];
  return String(from || 'somebody').split(',')[0].trim();
}

export function sameOrigin(req) {
  const from = req.headers.origin || req.headers.referer;
  if (!from) return req.headers['sec-fetch-site'] === 'same-origin';
  try {
    return new URL(from).host === req.headers.host;
  } catch {
    return false;
  }
}

/** A whole office, a hostel or a gym can be one address, so the limits are for thirty people and not for one. */
export function allow(req, name, limit, windowMs = 60_000, now = Date.now()) {
  const k = `${visitor(req)}|${name}`;
  const recent = (hits.get(k) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(k, recent);
  return true;
}

const limit = () => (process.env.DAILY_CALLS ? Number(process.env.DAILY_CALLS) : 1000); // 0 switches live answers off

export function withinBudget(now = new Date(), most = limit(), purse = spent) {
  const day = new Date(now.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10); // a day begins at midnight in India
  if (purse.day !== day) { purse.day = day; purse.calls = 0; }
  if (purse.calls >= most) return false;
  purse.calls++;
  return true;
}

const resting = () => new SarvamError(429, 'The live voice is resting for today');

/** Every route says this right before it uses Sarvam, after its own checks, so junk requests cannot use up the day. */
export function spend({ soft = false } = {}) {
  const ok = withinBudget();
  if (!ok && !soft) throw resting();
  return ok;
}

/** Listening for people in trouble has a purse of its own, so it goes on when everything else has stopped. */
export function stillCares() {
  if (limit() === 0 || !withinBudget(new Date(), Math.max(4000, 4 * limit()), cared)) throw resting(); // on the phone every sentence is read, and there are up to thirty in a call
}

/** A recording from a browser, told by its first bytes and not by what the sender claims. */
export function recording(audio) {
  const buf = Buffer.from(String(audio || ''), 'base64');
  if (buf.length < 800) return { buf, type: '' };
  const head = buf.toString('latin1', 0, 12);
  const type = head.startsWith('\x1aE\xdf\xa3') ? 'audio/webm' : head.startsWith('OggS') ? 'audio/ogg' : head.slice(4, 8) === 'ftyp' ? 'audio/mp4' : head.startsWith('RIFF') ? 'audio/wav' : null;
  if (!type) throw new SarvamError(415, 'That is not a recording');
  return { buf, type };
}

/** A photo from a browser, always a JPEG, because our page has made a small copy of whatever you picked. */
export function picture(photo) {
  const buf = Buffer.from(String(photo || ''), 'base64');
  if (buf.length < 800 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) throw new SarvamError(415, 'That is not a photo');
  return buf.toString('base64');
}

const tooBig = () => new SarvamError(413, 'That is too much to send at once');
const notJson = () => new SarvamError(400, 'Expected JSON');

export async function body(req, max) {
  if (Number(req.headers['content-length']) > max) throw tooBig();
  let b;
  try {
    b = req.body; // Vercel may have parsed it already, and may throw while doing so
  } catch {
    throw notJson();
  }
  if (b === undefined) {
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      size += c.length;
      if (size > max) throw tooBig();
      chunks.push(c);
    }
    b = Buffer.concat(chunks).toString('utf8');
  }
  if (Buffer.isBuffer(b)) b = b.toString('utf8');
  if (typeof b === 'string') {
    if (b.length > max) throw tooBig();
    try {
      b = JSON.parse(b);
    } catch {
      throw notJson();
    }
  } else if (JSON.stringify(b)?.length > max) throw tooBig();
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw notJson();
  return b;
}

export function json(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

/** Wraps a handler with the checks above and turns errors into plain words. */
export function route({ name, perMinute = 20, perDay = 2000, max = 20_000 }, fn) {
  return async (req, res) => {
    try {
      if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
      if (!sameOrigin(req)) return json(res, 403, { error: 'This only answers its own page' });
      if (!allow(req, name, perMinute)) return json(res, 429, { error: 'Give the passenger a moment, then try again' });
      if (!allow(req, `${name} today`, perDay, 864e5)) return json(res, 429, { error: 'That is a lot of flying for one day' });
      return await fn(await body(req, max), res, req);
    } catch (e) {
      const known = e instanceof SarvamError;
      console.error(name, known ? `${e.status} ${e.detail || e.message}` : e);
      if (!res.headersSent) return json(res, known ? e.status : 500, { error: known ? e.message : 'Something broke on our side' });
      res.end();
    }
  };
}

const mac = (parts) => {
  const secret = crypto.createHash('sha256').update(`seat14b|${process.env.SARVAM_API_KEY || ''}`).digest();
  return crypto.createHmac('sha256', secret).update(parts.join('\u0000')).digest('base64url').slice(0, 27);
};

/** The voice route only speaks lines this server wrote, and only for a few minutes. The signature is how it knows. */
export function sign(parts, now = Date.now(), life = 5 * 60_000) {
  const until = String(now + life);
  return `${until}.${mac([until, ...parts])}`;
}

export function signed(sig, parts, now = Date.now()) {
  const [, until, got] = (typeof sig === 'string' && sig.match(/^(\d+)\.([\w-]{27})$/)) || []; // to the letter, because once() below knows it by its letters
  if (!got || !(Number(until) > now) || !parts.every((p) => typeof p === 'string')) return false;
  const want = Buffer.from(mac([until, ...parts]));
  const have = Buffer.from(got);
  return want.length === have.length && crypto.timingSafeEqual(want, have);
}

/** A signed line may be performed one time. On several servers this is once for each of them. */
export function once(sig, now = Date.now()) {
  for (const [k, until] of used) if (until < now) used.delete(k);
  if (used.has(sig)) return false;
  used.set(sig, Number(String(sig).split('.')[0]));
  return true;
}
