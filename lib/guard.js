// The public demo spends one shared key, so every route checks where the request came from, how often and how big.
// Counts live in memory: they reset when a function instance restarts and are not shared between instances.

import crypto from 'node:crypto';
import { SarvamError } from './sarvam.js';

const hits = new Map();

export function sameOrigin(req) {
  const from = req.headers.origin || req.headers.referer;
  if (!from) return req.headers['sec-fetch-site'] === 'same-origin';
  try {
    return new URL(from).host === (req.headers['x-forwarded-host'] || req.headers.host);
  } catch {
    return false;
  }
}

export function allow(req, limit, windowMs = 60_000, now = Date.now()) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'local').split(',')[0].trim();
  const k = `${ip}|${limit}`;
  const recent = (hits.get(k) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(k, recent);
  return recent.length <= limit;
}

export async function body(req, max) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  const chunks = [];
  let size = 0;
  for await (const c of req) {
    size += c.length;
    if (size > max) throw new SarvamError(413, 'That is too much to send at once');
    chunks.push(c);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch {
    throw new SarvamError(400, 'Expected JSON');
  }
}

export function json(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

/** Wraps a handler with the checks above and turns errors into plain words. */
export function route({ perMinute = 20, max = 20_000 }, fn) {
  return async (req, res) => {
    try {
      if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
      if (!sameOrigin(req)) return json(res, 403, { error: 'This only answers its own page' });
      if (!allow(req, perMinute)) return json(res, 429, { error: 'Give the passenger a moment, then try again' });
      return await fn(await body(req, max), res, req);
    } catch (e) {
      const status = e.status >= 400 && e.status < 600 ? e.status : 500;
      if (!(e instanceof SarvamError)) console.error(e);
      if (!res.headersSent) return json(res, status, { error: e instanceof SarvamError ? e.message : 'Something broke on our side' });
      res.end();
    }
  };
}

const secret = () => crypto.createHash('sha256').update(`seat14b|${process.env.SARVAM_API_KEY || ''}`).digest();

/** The voice route only speaks lines this server wrote. The signature is how it knows. */
export const sign = (...parts) => crypto.createHmac('sha256', secret()).update(parts.join('\u0000')).digest('base64url').slice(0, 27);
export const signed = (sig, ...parts) => {
  const want = Buffer.from(sign(...parts));
  const got = Buffer.from(String(sig || ''));
  return want.length === got.length && crypto.timingSafeEqual(want, got);
};
