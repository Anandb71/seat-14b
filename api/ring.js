// POST { who, tongue, when, where, first, minutes, easy, said, last } -> { url, start }: the address for one telephone call, and what the passenger knows when they ring you before your workout
// POST { heard, asked, grows } -> { mood, gentle }: every sentence that you say on the phone is read with the same care as an answer on a flight. mood 'distress' hangs up and opens the help card
// POST { speak, tongue } -> { audio }: for whoever types instead of talking. It is said by a voice, a wav with 16,000 samples a second, and your browser sends it up the line, see line.js
//   grows: it was heard and not typed, so it may be only the beginning, see soFar in lib/ring.js
//   asked: what they had said before it. "I am at the door" is good news here, and in another place it may be a goodbye
//   flew: false when the two of them have never sat next to each other. when "today, Tuesday 29 December, at 6 pm", in English. where: home, gym or outside. first: the moves of your flight plan, by their ids, and minutes: how long they take together. easy: what hurts, so that he knows that the plan spares it already. said: what you said about that workout
//   last: { when, went, said }, how the one before it went
import { allow, json, route, spend, stillCares } from '../lib/guard.js';
import { SarvamError } from '../lib/sarvam.js';
import { hurting } from '../lib/reply.js';
import { address, aloud, knows, onThePhone, rings, soFar, start } from '../lib/ring.js';
import { CAST, TONGUES, moveIn } from '../public/js/cast.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { MOVES, PARTS, PLACES } from '../public/js/moves.js';

const line = (s, most = 160) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, most);
/** Only calm words go to the agent. */
const calm = (s) => { const t = line(s); return maybeTrouble(t) ? '' : t; };

export default route({ name: 'ring', perMinute: 240, perDay: 4000, max: 5000 }, async (ask, res, req) => { // a call needs one of these for every second in which you talk
  if (ask.heard !== undefined) {
    const said = line(ask.heard, 5000).slice(-400), text = ask.grows === true ? soFar(said) : said; // the end of it. The beginning was read while your sentence grew
    if (!text) return json(res, 200, { mood: 'ok' });
    if (inTrouble(text)) return json(res, 200, { mood: 'distress' });
    stillCares();
    const care = await hurting(text, maybeTrouble(text), false, onThePhone(line(ask.asked, 300)));
    return json(res, 200, { mood: care === 'stop' ? 'distress' : 'ok', ...(care === 'gentle' && { gentle: true }) });
  }
  if (ask.speak !== undefined) {
    const text = line(ask.speak);
    if (!/[\p{L}\p{N}]/u.test(text)) throw new SarvamError(400, 'Nobody can say that');
    if (inTrouble(text)) return json(res, 200, { mood: 'distress' });
    if (!allow(req, 'speak', 60) || !allow(req, 'speak today', 2000, 864e5)) return json(res, 429, { error: 'Too many calls at once' });
    spend();
    return json(res, 200, { audio: (await aloud(text, Object.hasOwn(TONGUES, ask.tongue) ? TONGUES[ask.tongue].lang : undefined)).toString('base64') });
  }
  const { who, tongue, when, where, first, minutes, easy, said, last, flew } = ask;
  if (!Object.hasOwn(CAST, who) || !rings(who)) throw new SarvamError(404, 'This passenger has no phone');
  if ([said, last?.said].some((s) => inTrouble(line(s)))) return json(res, 200, { mood: 'distress' });
  if (!allow(req, 'dial', 12) || !allow(req, 'dial today', 300, 864e5)) return json(res, 429, { error: 'Too many calls at once' });
  stillCares(); // nobody is rung who could not be listened to
  spend();
  const todo = (Array.isArray(first) ? first : []).filter((id) => Object.hasOwn(MOVES, id)).slice(0, 8).map((id) => moveIn(tongue, id)?.[0] || MOVES[id].name.toLowerCase()); // by the names that stand on their list
  const went = typeof last?.went === 'boolean' && `${line(last.when, 40)}: ${last.went ? 'they went' : 'they did not go'}.${calm(last.said) ? ` They said: "${calm(last.said)}"` : ''}`;
  const speaks = Object.hasOwn(TONGUES, tongue) ? TONGUES[tongue] : TONGUES.en; // on the plane there is English below their own language, on the phone there is not. They follow you into any other one
  return json(res, 200, {
    url: await address(who),
    start: start(who, speaks, { workout: line(when, 60), place: { home: 'at home', gym: 'at the gym', outside: 'outside' }[PLACES.includes(where) ? where : ''], plan: knows(todo, minutes, PARTS.filter((p) => Array.isArray(easy) && easy.includes(p)), tongue, Boolean(line(when)) && !/^(in |right now|today)/.test(line(when)), PLACES.includes(where) ? where : undefined), said: calm(said), last: went, flew: flew !== false }),
  });
});
