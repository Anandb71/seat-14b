// POST { who, photo } (a small JPEG in base64) -> { text, kind } or { mood }
// The photo is looked at once and is not kept anywhere by us. What stays is an ink drawing of it in your own browser.
import { route, json, picture, spend } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { look } from '../lib/look.js';
import { CAST } from '../public/js/cast.js';

export default route({ name: 'look', perMinute: 6, max: 500_000 }, async ({ who, photo }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const jpeg = picture(photo);
  spend();
  return json(res, 200, await look(jpeg));
});
