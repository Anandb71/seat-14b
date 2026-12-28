// Vercel's queue calls this when a minute has come, and nobody else can: see "experimentalTriggers" in vercel.json. If it fails, the queue tries again, twice.
import { body, json } from '../lib/guard.js';
import { due, handled } from '../lib/bell.js';

export default async (req, res) => {
  if (!process.env.VERCEL || req.headers['ce-type'] !== 'com.vercel.queue.v2beta') return json(res, 404, {});
  try {
    await due(await body(req, 3000), req);
    await handled(req);
    json(res, 200, {});
  } catch (e) {
    console.error('due', e.detail || e.message);
    json(res, 500, {});
  }
};
