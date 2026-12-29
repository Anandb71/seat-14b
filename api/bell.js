// POST {} -> { key, bare } : the open half of our key, for the browser. Without it nobody can ring while the page is closed. bare: what this copy of the app has no key for, so that the page does not
// offer it: 'answers', 'phone', 'agent'. On our own site it is missing, because everything is there.
// POST { to, times: [[at, until]] } -> { waiting } : an address that your browser has handed out, and the minutes at which we shall knock there. See lib/bell.js
import { route, json } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { halves, known, putAside } from '../lib/bell.js';
import { hired } from '../lib/cowork.js';
import { rings } from '../lib/ring.js';
import { CAST_IDS } from '../public/js/cast.js';

const bare = () => [!process.env.SARVAM_API_KEY && 'answers', !CAST_IDS.some(rings) && 'phone', !hired() && 'agent'].filter(Boolean);

export default route({ name: 'bell', perMinute: 30, max: 3000 }, async ({ to, times }, res, req) => {
  const ours = halves();
  if (!ours || to === undefined) { const none = bare(); return json(res, 200, { ...(ours && { key: ours.open }), ...(none.length && { bare: none }) }); }
  const now = Date.now();
  if (!known(to)) throw new SarvamError(400, 'That is not the address of a browser');
  if (!Array.isArray(times) || !times.length || times.length > 4 || !times.every((t) => Array.isArray(t) && t.every(Number.isFinite) && t[0] > now - 6e4 && t[0] < now + 60 * 864e5 && t[1] > t[0] && t[1] < t[0] + 864e5)) throw new SarvamError(400, 'That is not a time to ring');
  await Promise.all(times.map(([at, until]) => putAside({ to, at, until }, req, now)));
  json(res, 200, { waiting: times.length });
});
