// POST { when, where, minutes, easy, fine, focus, spent, said, also, before, last, again, seen, tongue } -> { moves: [[id, rounds, count], ...], easy, why, by, same, ms } or { rest: true } or { rest: true, doctor: true } or { mood: 'distress' }
// What will you do there? An agent made in Sarvam Cowork writes the flight plan for your next workout, from our own list of moves.
//   when    "Saturday 6 pm", in English
//   where   home, gym or outside. minutes: 10, 20 or 40. easy: the parts of the body that hurt, as you have tapped them. fine: those that you have tapped off again, although you had spoken of them
//   focus   legs, push or pull, when you have picked a leg day, a chest day or a back day
//   spent   the same, when that is what your last workout was for, a day or two before this one. Then there is little of it in this plan
//   said    what you said about that workout. also: what else you have said that evening. It is only read for what hurts, and the agent does not get it. before: your last few evenings, the newest first, each { when, days, went, said }, days: how long ago
//   last    what you ticked the last time, [[id, rounds, count, how many days ago], ...]. Those moves come back with a little more, see next in moves.js
//   again   the moves of a plan that you want once more. Then no agent is asked: it is that plan with a little more, see repeat in moves.js, and what hurts by now is gone. same says so. When too much of it is gone the agent writes a new one
//   seen    the moves of the plan that you have in front of you when you want another one. Most of them stay away from it, see others in moves.js
// What hurts in your own words is spared as well, see lib/aches.js, and easy comes back with all of it. doctor: chest pain or fainting, so there is no plan.
// With hurts: true nothing is written yet. Then only your words are read, and { easy } comes back, so that your knee is pressed already when you get to that question.
// Without an agent, or when it is late, the plan comes from the same list by a simple rule, and the page says so.
import { route, json, spend } from '../lib/guard.js';
import { SarvamError, busy } from '../lib/sarvam.js';
import { TONGUES } from '../public/js/cast.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { DAYS, LENGTHS, PARTS, PLACES, allowed, others, repeat, ticked } from '../public/js/moves.js';
import { planned } from '../lib/cowork.js';
import { aches } from '../lib/aches.js';

const line = (s, most = 160) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, most);
/** What somebody said about a workout goes to the agent only when nothing in it sounds like trouble. */
const calm = (s) => { const t = line(s); return maybeTrouble(t) ? '' : t; };
const FRESH = 4; // days. What hurt before that has hopefully stopped

export default route({ name: 'plan', perMinute: 30, max: 9000 }, async ({ hurts, when, where, minutes, easy, fine, focus, spent, said, also, before, last, again, seen, tongue }, res) => {
  if (!PLACES.includes(where) || !LENGTHS.includes(minutes)) throw new SarvamError(400, 'Where, and for how long?');
  const past = (Array.isArray(before) ? before : []).slice(0, 4);
  if ([said, also, ...past.map((x) => x?.said)].some((s) => inTrouble(line(s, 480)))) return json(res, 200, { mood: 'distress' });
  const t = performance.now();
  const rich = spend({ soft: true });
  const told = [...new Set([line(said || '', 240), line(also || '', 480), line((!(past[0]?.days > FRESH) && past[0]?.said) || '')])].filter(Boolean);
  const sore = rich ? await aches(told).catch((e) => { console.error('aches', e.detail || e.message); return null; }) : null; // null: nobody could read it. Then our list of words has to do
  if (hurts === true) return json(res, 200, { easy: PARTS.filter((p) => sore?.includes(p)), ...(sore?.includes('doctor') && { doctor: true }), ms: Math.round(performance.now() - t) });
  if (sore ? sore.includes('doctor') : told.some(maybeTrouble)) return json(res, 200, { rest: true, doctor: true });
  const spared = PARTS.filter((p) => (Array.isArray(easy) && easy.includes(p)) || (sore?.includes(p) && !(Array.isArray(fine) && fine.includes(p))));
  const once = again && repeat(again, { where, minutes, focus, easy: spared, last: ticked(last) });
  if (once) return json(res, 200, { moves: once, same: true, easy: spared, ms: Math.round(performance.now() - t) });
  const dub = Object.hasOwn(TONGUES, tongue) ? tongue : '';
  const wish = {
    when: line(when, 40), where, minutes, said: calm(said), easy: spared, ...(DAYS.includes(focus) && { focus }), ...(DAYS.includes(spent) && spent !== focus && { spent }),
    before: past.map((x) => ({ when: line(x?.when, 40), went: typeof x?.went === 'boolean' ? x.went : null, said: calm(x?.said) })),
    last: ticked(last).filter(([id], _, all) => allowed(where, spared, all).includes(id)),
    language: dub ? TONGUES[dub].langName : 'English',
  };
  if (seen) wish.gone = others(seen, wish);
  const plan = await planned(wish, TONGUES[dub || 'en'].lang, rich && !busy());
  return json(res, 200, { ...plan, easy: spared, ms: Math.round(performance.now() - t) });
});
