// POST { who, tongue, when, where, first, said, last } -> { url, start }: the address for one telephone call, and what the passenger knows when they ring you before your workout
// POST { heard, asked } -> { mood, gentle }: every sentence that you say on the phone is read with the same care as an answer on a flight. mood 'distress' hangs up and opens the help card
//   asked: what they had said before it. "I am at the door" is good news here, and in another place it may be a goodbye
//   when "today at 6 pm", in English. where: home, gym or outside. first: the moves of your flight plan, by their ids. said: what you said about that workout
//   last: { when, went, said }, how the one before it went
import { allow, json, route, spend, stillCares } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { hurting } from '../lib/reply.js';
import { address, rings, start } from '../lib/ring.js';
import { CAST, TONGUES } from '../public/js/cast.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { MOVES, PLACES } from '../public/js/moves.js';

const line = (s, most = 160) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, most);
/** Only calm words go to the agent. */
const calm = (s) => { const t = line(s); return maybeTrouble(t) ? '' : t; };

const onThePhone = (asked) => ({ asked: asked || 'Your workout is soon. Are your shoes on?', scene: `A friend rings somebody shortly before their workout, to get them out of the door, and has just said: "${asked || 'Are your shoes on?'}" The person on the phone answers.` });

export default route({ name: 'ring', perMinute: 60, max: 3000 }, async (ask, res, req) => {
  if (ask.heard !== undefined) {
    const text = line(ask.heard, 400);
    if (!text) return json(res, 200, { mood: 'ok' });
    if (inTrouble(text)) return json(res, 200, { mood: 'distress' });
    stillCares();
    const care = await hurting(text, maybeTrouble(text), false, onThePhone(line(ask.asked, 300)));
    return json(res, 200, { mood: care === 'stop' ? 'distress' : 'ok', ...(care === 'gentle' && { gentle: true }) });
  }
  const { who, tongue, when, where, first, said, last } = ask;
  if (!Object.hasOwn(CAST, who) || !rings(who)) throw new SarvamError(404, 'This passenger has no phone');
  if ([said, last?.said].some((s) => inTrouble(line(s)))) return json(res, 200, { mood: 'distress' });
  if (!allow(req, 'dial', 6) || !allow(req, 'dial today', 60, 864e5)) return json(res, 429, { error: 'Too many calls at once' });
  spend();
  const todo = (Array.isArray(first) ? first : []).filter((id) => Object.hasOwn(MOVES, id)).slice(0, 8).map((id) => MOVES[id].name.toLowerCase());
  const went = typeof last?.went === 'boolean' && `${line(last.when, 40)}: ${last.went ? 'they went' : 'they did not go'}.${calm(last.said) ? ` They said: "${calm(last.said)}"` : ''}`;
  const speaks = Object.hasOwn(TONGUES, tongue) ? TONGUES[tongue] : TONGUES.en; // on the plane there is English below their own language, on the phone there is not. They follow you into any other one
  return json(res, 200, {
    url: await address(who),
    start: start(who, speaks, { workout: line(when, 40), place: { home: 'at home', gym: 'at the gym', outside: 'outside' }[PLACES.includes(where) ? where : ''], plan: todo.join(', then '), said: calm(said), last: went }),
  });
});
