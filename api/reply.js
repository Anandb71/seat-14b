// POST { who, flight, tongue, said, round, first, only, recalled, wondered, worked, heavy } -> { mood, feel, ms, answer: { text, en, sig }, later: { text, en, sig } }
// The passenger asks twice, and first is what you told them the first time. Round 2 is their second question. After a workout they ask
// something else: what did you do today is round 3, and when is your next workout is round 5. recalled is [text, sig] of the line with which
// they remembered you on this flight. When that was a question, how did your race go, your answer to it is round 4, and with every other
// answer wondered says that they had asked it.
// worked: you come straight from a workout. heavy: it was a photo, and whoever looked at it was a little worried.
// only: on the first evening they ask one thing, and that is round 5. So the writers must not hear about a question before it.
// asks in the answer to round 5: you have named no day, so that line asks once more. Your next answer comes with pushed, [text, sig] of that line, and first is the excuse.
// tongue is the language everybody speaks tonight, or nothing when each speaks their own.
// now: [hour, day] by your clock and your calendar, with round 5, and with round 4 when they had asked about a workout. Then plan in the answer says when your next
// one is: { days, time, either }, see booked() in lib/reply.js, and also every, the days of the week on which you always go, see always() there. And went says whether you were at the last one, see reported() there. It is missing when nobody can tell.
// POST { who, flight, tongue, said, also, asked, panting, days, hour, over, again: [flight, round, hours, nights, hour, day] }: said is what you told them back then, that many
// hours and nights ago. hour and day are what your clock and your calendar say now. The answer is them remembering it.
// also is [text, round] of the other thing you told them on that flight. They ask about the one that was still ahead of you.
// asks in the answer: that line is a question.
// asked is how they had put it, when one of the two was round 4. panting: you come straight from a workout now.
// days, hour and over: what your calendar says about the workout, see backThen in log.js. Then nobody has to guess the day once more.
// from: you had told somebody else about it, and who has only heard about it at the gate.
// POST { who, flight, tongue, breaths: [first, last, hour, day], worked }: you said nothing when they asked, and that is fine. first and last are how many
// seconds a breath of yours took at first and takes now. The answer is them noticing it.
import { route, json, sign, signed, spend, stillCares } from '../lib/guard.js';
import { SarvamError, busy } from '../lib/sarvam.js';
import { CAST, FLIGHTS, SKIPPED, TONGUES, flight as seat } from '../public/js/cast.js';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { always, answer, askedBy, asksAgain, best, booked, borrowed, excuses, inKilometres, judge, looksAhead, notice, remember, reported, sight, spared, worthAsking } from '../lib/reply.js';
import { honest } from '../lib/honest.js';

const clock = () => { const t = performance.now(); return () => Math.round(performance.now() - t); };

/** Only lines with a signature are spoken, see voice.js */
const written = (who, dub, lines) => Object.fromEntries(['answer', 'later'].filter((as) => lines[as]).map((as) => [as, { ...lines[as], sig: sign([who, dub, as, lines[as].text]) }]));

const PLAIN = 'How did it go?';

/** Somebody who only breathes. No word of theirs is in this, so there is nothing to judge. And nobody waits for it, so it is the first thing that goes when it is crowded. */
async function silence(who, n, dub, breaths, sport, alone) {
  const [first, last, hour, day] = breaths;
  const breath = (x) => Number.isInteger(x) && x > 1 && x < 20;
  if (!breath(first) || !breath(last) || !(Number.isInteger(hour) && hour >= 0 && hour < 24) || !(Number.isInteger(day) && day >= 0 && day < 7)) throw new SarvamError(400, 'Nobody breathes like that');
  if (busy() || !spend({ soft: true })) return { mood: 'ok' };
  const seen = { first, last, hour, day };
  const ms = {};
  const took = clock();
  const tries = await notice(who, n, seen, dub, sport, alone).catch(() => []);
  ms.written = took();
  const check = clock();
  const top = await best(who, tries, sight(seen), askedBy(who, n, sport ? 3 : alone ? 5 : 1), undefined, '', dub).catch((e) => { console.error('picking', e.detail || e.message); return {}; });
  ms.checked = check();
  return { mood: 'ok', tries: tries.length, ms, ...(top.by && { by: top.by }), ...written(who, dub, top) };
}

export default route({ name: 'reply', perMinute: 60, max: 4000 }, async ({ who, flight, tongue, said, also, asked, round, first, only, pushed, recalled, wondered, again, breaths, worked, heavy, panting, days, hour: oclock, over, from, now }, res) => {
  if (!Object.hasOwn(CAST, who)) throw new SarvamError(400, 'Nobody by that name is on this flight');
  const number = (x) => Math.min(FLIGHTS, Math.max(1, Math.trunc(Number(x)) || 1));
  const n = number(flight);
  const dub = Object.hasOwn(TONGUES, tongue) ? tongue : '';
  const alone = only === true && n === 1 && worked !== true; // on the first evening they ask one thing, and that is when you go next
  if (Array.isArray(breaths)) return json(res, 200, await silence(who, n, dub, breaths, worked === true, alone));
  const which = (x) => ([2, 3, 4, 5].includes(x) ? x : 1);
  const tidy = (x) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 240);
  let words = tidy(said);
  const theirs = Array.isArray(recalled) && signed(recalled[1], [who, dub, 'answer', recalled[0]]); // only a line that this server wrote
  const earlier = theirs ? recalled[0] : which(round) === 4 || wondered === true ? PLAIN : ''; // a phone that lay in a pocket for five minutes has an old signature, and the answer is still no answer to another question
  const asks = which(round) === 4 ? earlier : which(round); // a number, or the words of a question that has none
  const calm = (x) => !maybeTrouble(x) && !inTrouble(x);
  const push = asks === 5 && Array.isArray(pushed) && signed(pushed[1], [who, dub, 'answer', pushed[0]]) ? pushed[0] : ''; // they have asked once more, because there was no day in what you said
  const before = (asks === 2 || (asks === 5 && !alone) || first !== undefined) && calm(tidy(first)) ? tidy(first) || 'nothing' : undefined;
  if (inTrouble(words)) return json(res, 200, { mood: 'distress' }); // no model has to agree
  if (!/\p{L}/u.test(words) && /\p{Extended_Pictographic}/u.test(words)) words = '(smiles and nods)';
  if (!/\p{L}/u.test(words)) return json(res, 200, { mood: 'what' });

  // when the day is used up nothing new is written, but somebody still listens for trouble. And when the words are
  // worrying in themselves, only the verdict is wanted, quickly, and a recorded line answers instead of a new one.
  const doubtful = maybeTrouble(words);
  const open = spend({ soft: true });
  const rich = open && !heavy && (!doubtful || worked === true); // after a workout "I cannot breathe" is mostly just true, so somebody starts writing while the others make sure
  if (!rich) stillCares();

  const ms = {};
  const once = (x) => (which(x) === 4 ? (calm(tidy(asked)) && tidy(asked)) || PLAIN : which(x));
  const then = Array.isArray(again) && [number(again[0]), once(again[1])]; // the flight and the question that this was an answer to
  const teller = again && Object.hasOwn(CAST, from) && from !== who ? from : ''; // they have only heard about it, from the one you had told
  const [hours, nights, hour, day] = Array.isArray(again) ? again.slice(2, 6).map((x) => (Number.isFinite(x) ? Math.min(9999, Math.max(0, Math.round(x))) : NaN)) : [];
  const ago = { hours, nights, hour, day };
  const other = then && Array.isArray(also) ? tidy(also[0]) : '';
  const due = Number.isInteger(days) && days >= 0 && days <= 7 ? days : undefined; // from their own calendar, and only for the next workout
  let plan;
  if (rich && /\p{L}/u.test(other) && calm(other)) {
    const told = [[other, also[1]], [words, again[1]]].map(([x, r]) => ({ said: x, round: which(r), asked: askedBy(teller || who, then[0], once(r)), ...(which(r) === 5 && { days: due }) }));
    const it = await worthAsking(told, ago);
    [words, then[1], plan] = [it.said, once(it.round), it.plan];
  }
  const sport = worked === true && asks !== 1; // they have asked about the workout, or are going to
  const clear = inKilometres(words, worked === true);
  const wonder = asks === earlier ? 'now' : wondered === true && earlier ? 'before' : '';
  const write = () => (again ? remember(who, n, clear, then ? askedBy(teller || who, ...then) : undefined, dub, ago, plan, then?.[1] === 5 ? { next: true, back: panting === true, days: due, hour: Number.isInteger(oclock) && oclock >= 0 && oclock < 24 ? oclock : undefined, over: typeof over === 'boolean' ? over : undefined, teller } : {}) : answer(who, n, clear, before, dub, earlier, sport, wonder, asks, sure ? { today: at, pushed: push } : {}));
  const [thisHour, thisDay] = Array.isArray(now) ? now : [];
  const sure = rich && !again && Number.isInteger(thisHour) && thisHour >= 0 && thisHour < 24 && Number.isInteger(thisDay) && thisDay >= 0 && thisDay < 7;
  const at = { hour: thisHour, day: thisDay };
  const reading = !sure ? null : asks === 5 ? async () => { const [next, week, sore] = await Promise.all([booked(clear, { ...at, heard: push }), always(clear, { ...at, worked: worked === true }).catch(() => null), spared(clear).catch(() => true)]); return { next: week || next, sore }; } : which(round) === 4 ? () => reported(clear, earlier, at) : null;
  const slot = reading && (async () => { const took = clock(); const it = await reading().catch(() => null); ms.booked = took(); return it; })();
  const writing = rich ? (async () => { const took = clock(); const tries = await write().catch(() => []); ms.written = took(); return tries; })() : null;
  const took = clock();
  const ours = borrowed(who, words, dub);
  const j = ours ? { mood: 'ok' } : await judge(teller || who, then ? then[0] : n, words, then ? then[1] : asks, worked === true);
  const f = j.feel;
  if (!ours) ms.judged = took();
  if (j.english) ms.english = j.translated;
  if (j.prism) ms.prism = j.prism;
  if (j.read) ms.read = j.read;
  const out = { mood: j.mood, feel: f, ours, ms, ...(!open && { resting: true }), ...(j.gentle && { gentle: true }), ...(j.english && { english: j.english }) };
  if (out.mood !== 'ok' || !rich || j.doubtful) return json(res, 200, out); // nobody in trouble should wait for a joke to be written

  let kept = await writing;
  if (!again) {
    if (kept.some((t) => inTrouble(t.heard))) return json(res, 200, { mood: 'distress' }); // the writer noted down what it had understood, and that is one more pair of ears
    if (f?.distress >= 0.2) for (const t of kept) delete t.later; // nobody wants to hear a heavy thing mumbled back at them
    const check = clock();
    const question = askedBy(who, n, asks);
    // that you are all right is known by now. When Prism has no time to read the new lines, a recorded one answers, and nobody says "What did you say?"
    // no day in it, and no good reason? Then the line that asks once more goes first
    const slip = asks === 5 && slot && await Promise.race([slot, new Promise((ok) => setTimeout(ok, 400))]);
    const dodged = Boolean(slip) && !push && !slip.sore && !(slip.next?.days >= 0) && heavy !== true && !j.gentle && !(f?.distress >= 0.1);
    const pick = (lines) => best(who, lines, clear, question, before, j.english, dub, asks !== 5 ? undefined : (l) => (dodged ? Number(asksAgain(l, thisDay)) : -Number(l.text.includes('?'))), words === SKIPPED ? looksAhead : undefined).catch((e) => { console.error('picking', e.detail || e.message); return { late: true }; });
    if (busy()) out.crowded = true; // then nobody votes, and nobody looks for wrong words
    const top = await pick(kept);
    // neither of them any good? Then there is time for one more round, they are still saying "hmm"
    const enough = top.answer || top.refused || top.honest || top.late || busy();
    if (!enough) kept = [...kept, ...(await write().catch(() => []))];
    out.tries = kept.length;
    kept = enough ? top : await pick(kept);
    ms.checked = check();
    if (slip && !slip.sore && !(slip.next?.days >= 0) && kept.later && excuses(words, j.english, kept.later)) delete kept.later; // then they fall asleep with a line of their own
    if (push && slip?.next?.none) kept = {}; // no twice is no. Then they say what is recorded: let us breathe together
    if (kept.honest) kept = { honest: (out.honest = true), answer: honest(seat(who, n, dub).lang) }; // are you real? Nobody makes that one up
  }
  if (kept.refused) out.mood = 'what'; // whatever led to a line like that is best not heard over the engine
  if (kept.by) out.by = kept.by; // whose line it was, for the flight recorder
  if (kept.asks) out.asks = true; // they want to know something, so there has to be a way to answer
  const when = slot && await Promise.race([slot, new Promise((ok) => setTimeout(ok, 400))]); // it began together with the writers, so it is mostly here long before them
  if (when?.sore && !(when.next?.days >= 0)) out.plan = { none: true }; // whoever is ill, hurt or in grief is not asked by the card either
  else if (when?.next) out.plan = when.next;
  if (when?.went !== undefined) out.went = when.went;
  return json(res, 200, { ...out, ...written(who, dub, kept) });
});
