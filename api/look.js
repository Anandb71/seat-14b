// POST { who, photo } (a small JPEG in base64) -> { text, seen, title, kind, gentle } or { mood }
// The photo is looked at once and is not kept anywhere by us. What stays is an ink drawing of it in your own browser.
import { route, json, picture, spend } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { look } from '../lib/look.js';
import { hurting } from '../lib/reply.js';
import { maybeTrouble } from '../public/js/care.js';
import { CAST } from '../public/js/cast.js';

export default route({ name: 'look', perMinute: 30, max: 500_000 }, async ({ who, photo }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const jpeg = picture(photo);
  spend();
  const { written, ...seen } = await look(jpeg);
  // a page is read to the end, with the same care as a line for the logbook. The one sentence about it may leave out what matters
  if (written && seen.kind === 'page') {
    const care = await hurting(written, maybeTrouble(written)).catch(() => 'gentle');
    if (care === 'stop') return json(res, 200, { mood: 'distress' });
    if (care) { seen.gentle = true; delete seen.title; }
  }
  return json(res, 200, seen);
});
