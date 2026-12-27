// POST { when, where, minutes, easy, said, before, tongue } -> { moves: [[id, rounds, count], ...], why, by, ms } or { rest: true } or { mood: 'distress' }
// What will you do there? An agent made in Sarvam Cowork writes the flight plan for your next workout, from our own list of moves.
//   when    "Saturday 6 pm", in English
//   where   home, gym or outside. minutes: 10, 20 or 40. easy: the parts of the body that hurt
//   said    what you said about that workout. before: your last few evenings, each { when, went, said }
// Without an agent, or when it is late, the plan comes from the same list by a simple rule, and the page says so.
import { route, json, spend } from '../lib/guard.js';
import { SarvamError, busy } from '../lib/sarvam.js';
import { TONGUES } from '../public/js/cast.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { LENGTHS, PARTS, PLACES, plain } from '../public/js/moves.js';
import { planned } from '../lib/cowork.js';

const line = (s, most = 160) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, most);
/** What somebody said about a workout goes to the agent only when nothing in it sounds like trouble. */
const calm = (s) => { const t = line(s); return maybeTrouble(t) ? '' : t; };

export default route({ name: 'plan', perMinute: 12, max: 4000 }, async ({ when, where, minutes, easy, said, before, tongue }, res) => {
  if (!PLACES.includes(where) || !LENGTHS.includes(minutes)) throw new SarvamError(400, 'Where, and for how long?');
  const past = (Array.isArray(before) ? before : []).slice(0, 4);
  if ([said, ...past.map((x) => x?.said)].some((s) => inTrouble(line(s)))) return json(res, 200, { mood: 'distress' });
  const dub = Object.hasOwn(TONGUES, tongue) ? tongue : '';
  const wish = {
    when: line(when, 40), where, minutes, said: calm(said),
    easy: PARTS.filter((p) => Array.isArray(easy) && easy.includes(p)),
    before: past.map((x) => ({ when: line(x?.when, 40), went: typeof x?.went === 'boolean' ? x.went : null, said: calm(x?.said) })),
    language: dub ? TONGUES[dub].langName : 'English',
  };
  if (busy() || !spend({ soft: true })) { const moves = plain(wish); return json(res, 200, moves ? { moves } : { rest: true }); }
  const t = performance.now();
  const plan = await planned(wish, TONGUES[dub || 'en'].lang);
  return json(res, 200, { ...plan, ms: Math.round(performance.now() - t) });
});
