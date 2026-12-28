// POST {} -> { key } : the open half of our key, for the browser. Without a key nobody can ring, and then there is only {}
// POST { to, times: [[at, until]] } -> { waiting } : an address that your browser has handed out, and the minutes at which we shall knock there. See lib/bell.js
import { route, json } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { halves, known, putAside } from '../lib/bell.js';

export default route({ name: 'bell', perMinute: 30, max: 3000 }, async ({ to, times }, res, req) => {
  const ours = halves();
  if (!ours || to === undefined) return json(res, 200, ours ? { key: ours.open } : {});
  const now = Date.now();
  if (!known(to)) throw new SarvamError(400, 'That is not the address of a browser');
  if (!Array.isArray(times) || !times.length || times.length > 4 || !times.every((t) => Array.isArray(t) && t.every(Number.isFinite) && t[0] > now - 6e4 && t[0] < now + 60 * 864e5 && t[1] > t[0] && t[1] < t[0] + 864e5)) throw new SarvamError(400, 'That is not a time to ring');
  await Promise.all(times.map(([at, until]) => putAside({ to, at, until }, req, now)));
  json(res, 200, { waiting: times.length });
});
