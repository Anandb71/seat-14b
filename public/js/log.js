// The flight log lives in this browser. Only what you told them on the last flight ever leaves it, see recall() in talk.js.
import { MOVES } from './moves.js';

const KEY = 'seat14b.log';
let spare = null; // private windows may refuse storage, so then the log lasts until the page is closed

export const KM_PER_SECOND = 0.225; // about 810 km an hour, an ordinary airliner

/** A plan with a move that nobody knows is no plan. */
const tidy = (f) => { const l = f.plan?.list; return !l || (Array.isArray(l.moves) && Array.isArray(l.done) && l.moves.every((m) => Object.hasOwn(MOVES, m?.[0]))) ? f : { ...f, plan: { ...f.plan, list: undefined } }; };
/** Whatever is in storage, this returns a clean list. Browsers, extensions and curious people all edit it. */
function everything() {
  if (spare) return spare;
  try {
    const l = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(l) ? l.filter((f) => f && typeof f === 'object' && Number.isFinite(f.at) && Number.isFinite(f.seconds) && typeof f.who === 'string').map(tidy) : [];
  } catch { return []; }
}
/** Your flights. A workout that you have planned at the counter, without flying, is in the same book, see keepList, but it is not a flight. */
export const readLog = () => everything().filter((f) => !f.desk);

const DRAWINGS = 30; // about 20 kB each, and a browser gives us five million letters

function save(all) {
  let left = DRAWINGS;
  const log = all.slice(-400).reverse().map((f) => (f.print && --left < 0 ? { ...f, print: undefined } : f)).reverse();
  if (made) { spare = log; return readLog(); }
  const keep = (l) => localStorage.setItem(KEY, JSON.stringify(l));
  try {
    try { keep(log); } catch { keep(log.map((f) => ({ ...f, print: undefined }))); } // full? Then the nights matter more than the drawings
    spare = null;
  } catch { spare = log; }
  return log.filter((f) => !f.desk);
}

/** A logbook that somebody has made up, for whoever wants to see that evening before they have one of their own. It is gone when the page is closed, and yours is not touched. */
let made = false, later = 0, hour = 0; // how many days later it is on the page than on your clock, and the moment at which they ask there
export function pretend(log) { spare = log; made = true; later = hour = 0; }
export const pretending = () => made;
/** And your own one on the evening after your next workout, or tomorrow evening when none is ahead of you, only to have a look. Nothing that happens there is kept either. */
export function thatEvening(now = Date.now()) {
  const next = upcoming(now), noon = (at) => evening(at).setHours(12, 0, 0, 0), days = later + (next ? Math.round((noon(next.plan.at) - noon(now)) / 864e5) : 1);
  const ask = next ? eveningAfter(next.plan) - (days - later) * 864e5 : 0;
  pretend(earlier(days - later));
  [made, later, hour] = ['own', days, ask];
}
/** It is your own logbook, and only the day is not today. */
export const looking = () => made === 'own';
/** That moment on the calendar of the page. Everything in the logbook has moved to the days before today, so on that evening a day is called what it is called then: the Tuesday that you spoke of is still a Tuesday. */
export const asCalled = (at) => { const d = new Date(at); d.setDate(d.getDate() + later); return d; };

export function clearLog() {
  spare = null;
  if (made) { made = false; later = hour = 0; return; } // then only that one is torn up
  days = null;
  try { for (const key of [KEY, WEEK, 'seat14b.gym', 'seat14b.links']) localStorage.removeItem(key); } catch {} // also what you told the agent about your knee, see plan.js
}

let jotted = 0, aside = null; // the line in the book that waits for them to land, and the one that it stands in for until then
const others = () => [...everything().filter((f) => !(jotted && f.desk && f.at === jotted)), ...(aside ? [aside] : [])];
/** That evening may stand in the book already, because you always go on that day or have planned it on the sheet. Then this is the one you are talking about: its list comes along, and its hour as well when you have named none.
 *  Two lines for one evening, and he would go by the wrong one. The other lines, the plan, and the line that is not needed any more. */
function room(lines, plan) {
  const old = plan && lines.find((f) => f.desk && !f.said && ahead(f) && typeof f.plan.went !== 'boolean' && evening(f.plan.at).toDateString() === evening(plan.at).toDateString());
  if (!old) return [lines, plan, null];
  const { at, hour, list, booked } = old.plan, now = plan.hour || !hour ? plan : { ...plan, at, hour };
  return [lines.filter((f) => f !== old), { ...now, ...(list && { list }), ...(booked && now.at === at && { booked }) }, old];
}
/** You have just told them when you go next. It is in the book at once, so it is not lost when you leave in the middle. Once they have landed it stands with that flight. No plan: you have changed your mind.
 *  words: { said, round, also, more } as on a flight. Whoever writes the plan and whoever asks that evening should know that it was leg day and that your knee hurts, also when you got up before they landed. */
export function jot(told, who, now = Date.now(), words = {}) {
  const [rest, plan, old] = room(others(), told), add = Boolean(plan) && !rest.some((f) => f.plan?.at === plan.at);
  jotted = add ? now : 0;
  aside = add ? old : null; // you may still change your mind
  return save(add ? [...rest, { at: now, who, n: 0, desk: true, seconds: 0, breaths: 0, ...(words.said ? words : { tapped: true }), plan }] : [...rest, ...(old ? [old] : [])]);
}
/** They will not land any more, or they have, and then it stays as it is. */
export const keepJotted = () => { jotted = 0; aside = null; };

export function addFlight(f) {
  const [rest, plan] = f.plan ? room(others(), f.plan) : [everything()];
  keepJotted();
  return save([...rest, plan ? { ...f, plan } : f]);
}

/** Things you add after landing: how you feel, and the one line you leave for yourself. */
export function markLast(more) {
  const last = readLog().at(-1);
  if (!last) return [];
  const [rest, plan] = room(everything(), more.plan);
  return save(rest.map((f) => (f.at === last.at && !f.desk ? { ...f, ...more, ...(plan && { plan }) } : f)));
}

/** The last flight, when it was this evening. "Not tomorrow, my knee hurts" has no day in it, so it stands next to no workout, and a plan has to know it all the same. */
export function lately(now = Date.now()) {
  const f = readLog().at(-1);
  return f && evening(f.at).toDateString() === evening(now).toDateString() ? f : undefined;
}
/** What you have said about your next workout: when you named its day, or else this evening. */
export const saidOf = (entry) => { const f = lately(); return entry?.said || (f?.round === 5 && f.said) || undefined; };

/** Some words should not be repeated to anybody on another flight. */
export function forget(said) {
  return save(everything().map((f) => { if (f.said !== said) return f; const { print, title, also, more, plan, ...rest } = f; return { ...rest, said: null, ...(f.tapped && { plan }) }; }));
}

/** Every flight was a day earlier, or a few of them. moved: how many days. */
const earlier = (days, ms = days * 864e5) => everything().map((f) => ({ ...f, at: f.at - ms, moved: Number(f.moved || 0) + days, ...(f.plan && { plan: { ...f.plan, at: f.plan.at - ms } }), ...(f.back && { back: f.back - ms }) }));

export const km = (seconds) => Math.round(seconds * KM_PER_SECOND);

// a flight where nobody breathed along is a nice story, but it is not practice
const practice = (log, now, days) => log.filter((f) => !f.alone && now - f.at < days * 864e5);

/** The evening a moment belongs to. Twenty past midnight is still tonight. */
export const evening = (at) => new Date(at - 5 * 36e5);

/** Hours and nights since then, and what the clock and the calendar say now. So nobody talks about tomorrow when it is over. */
export function howLongAgo(at, now = Date.now()) {
  const day = (t) => evening(t).setHours(12, 0, 0, 0);
  return [Math.max(0, Math.round((now - at) / 36e5)), Math.max(0, Math.round((day(now) - day(at)) / 864e5)), new Date(now).getHours(), evening(now).getDay()];
}
/** The hour and the day of the week, for whoever has to find out how far away your Thursday is. */
export const today = (now = +asCalled(Date.now())) => howLongAgo(now, now).slice(2);

/** Your next workout as a moment on your own clock, from what the server has read in your answer: { days, time, either }. Null when that
 *  makes no sense for a calendar, or is over. hour: you named one. either: it could be morning or evening, so you may still turn it around. */
export function theDay({ days, time, either } = {}, now = Date.now()) {
  const [, h, m] = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time) || [];
  if (!Number.isInteger(days) || days < 0 || days > 7 || (!days && !h)) return null;
  const d = evening(now);
  d.setDate(d.getDate() + days);
  d.setHours(...(h ? [+h, +m] : [12, 0]), 0, 0); // without an hour it is a whole day, and noon stands for it
  if (d <= now && !days && new Date(now).getHours() < 5) d.setDate(d.getDate() + 1); // "today at six", said at one in the morning
  if (d <= now && either && d.getHours() < 12) { d.setHours(d.getHours() + 12); either = false; } // tonight at nine
  if (d <= now) return null;
  return { at: +d, ...(h && { hour: true, ...(either && (d.getHours() < 12 || d - 432e5 > now) && { either: true }) }) };
}
/** When somebody is going to ask how it went: at nine on that evening, or two hours after it began if that is later. */
export const eveningAfter = ({ at, hour }) => Math.max(new Date(at).setHours(21, 0, 0, 0), hour ? at + 2 * 36e5 : 0);
/** Six in the evening instead of six in the morning, or the other way round. sure: you have said so yourself now, and may still change your mind. */
export const otherHalf = (plan) => ({ ...plan, at: plan.at + (new Date(plan.at).getHours() < 12 ? 432e5 : -432e5), sure: true });
/** What your clock says. For a flight that thatEvening has moved or somebody has made up it is at least nine in the evening, because that is what the ticket says, or two hours after a late workout. */
const clockFor = (f, now) => (f.moved || made ? Math.max(now, evening(now).setHours(21, 0, 0, 0), hour) : now);
/** Is that workout still ahead of you? It takes an hour, and without an hour you have time for it until seven in the evening, as on the server.
 *  worked: you come straight from one. Then today's is behind you, whatever the clock says. */
export const ahead = (f, now = Date.now(), worked = false) => Boolean(f?.plan) && f.plan.at + (f.plan.hour ? 1 : 7) * 36e5 > clockFor(f, now)
  && !(worked && evening(f.plan.at).toDateString() === evening(clockFor(f, now)).toDateString());
/** The flight on which you spoke of your next workout, if it is still ahead of you. With two of them the one that comes first. One that is ticked is behind you, whatever the clock says. */
export const upcoming = (now = Date.now(), worked = false) => everything().filter((f) => ahead(f, now, worked) && typeof f.plan.went !== 'boolean').sort((a, b) => a.plan.at - b.plan.at)[0];
/** Have you told anybody about one that is still ahead? Then nobody has to ask when you go again. */
export const planned = (now, worked) => Boolean(upcoming(now, worked));

const told = (f) => Boolean(f.said || (f.tapped && f.plan));
/** Has somebody asked you how that workout went? heard: you have ticked it on the ticket, and they have said something to that. back: on every flight the moment of the workout they came
 *  back to, or 0. Whoever has heard of one does not ask about those before it any more. A flight from before 27 December 2026 has no back. There it counts when you had told the same passenger something new by then. */
const settled = (f, all) => all.some((g) => (g.plan?.heard && g.plan.at >= f.plan.at) || (g.at > f.at && !g.desk && (Number.isFinite(g.back) ? g.back >= f.plan.at : g.who === f.who && told(g) && !ahead(f, g.at, g.winded))));

/** One evening is one workout, so it has one line. Only what is over stands apart from another one on that day: you came from the gym at noon and go again at six, or seven did not happen and it is going to be six.
 *  Which line something belongs to. at: its moment. went: what is known about it. Nothing means that you came straight from one at that moment. That can have been the one that was planned for two hours later,
 *  but not one that you have planned only after that. */
const HOUR = 36e5, night = (at) => evening(at).toDateString();
function lines(all) {
  const hours = all.filter((f) => f.plan?.hour && Number.isFinite(f.plan.at));
  const another = (at, went) => ({ at: written, plan: p }) => Math.abs(p.at - at) < 24 * HOUR && night(p.at) === night(at) && (p.at - at > 3 * HOUR || (went === undefined ? written >= at : p.at > at && (written >= at || p.went !== went)));
  const over = (at, went) => night(at) + (hours.some(another(at, went)) ? ', before' : '');
  const planned = ({ at, went = all.find((g) => g.back === at && typeof g.went === 'boolean')?.went }) => (typeof went === 'boolean' ? over(at, went) : night(at));
  return { over, planned };
}

/** Your workouts, one for each evening, the oldest first: { at, hour, went, ahead, open, said, list }. went is true when you came straight from it or told them so, false when you told
 *  somebody that you had not gone, and undefined as long as nobody knows. A box you have ticked yourself counts more than anything they have understood. open: only you can tell.
 *  said: your own words about it. list: the plan for it. worked: you come straight from one. */
export function workouts(now = Date.now(), worked = false) {
  const days = {}, all = everything(), { over, planned: line } = lines(all), came = worked && all.findLast((f) => f.winded && night(f.at) === night(now))?.at;
  const on = (key, at) => (days[key] ??= { at });
  for (const f of all) {
    if (Number.isFinite(f.plan?.at)) {
      const d = Object.assign(on(line(f.plan), f.plan.at), { at: f.plan.at, hour: f.plan.hour, ahead: ahead(f, now, worked && !(f.plan.hour && (f.plan.at - now > 3 * HOUR || f.at >= came))), told: true });
      if (listOf(f)) d.list = { ...f.plan.list, done: did(f, all) };
      if (typeof f.plan.went === 'boolean') d.sure = f.plan.went;
    }
    const it = f.back && all.find((g) => g.plan?.at === f.back)?.plan; // the one that they have asked you about
    if (f.winded) Object.assign(on(it && f.went === true ? line(it) : over(f.moved === undefined ? clockFor(f, f.at) : f.at), f.at), { went: true, said: workout(f) || undefined }); // you have told them that it was that one, so it does not matter how early you went
    if (f.back && typeof f.went === 'boolean') { const d = on(it ? line(it) : over(f.back, f.went), f.back); d.went ||= f.went; d.said = answered(f, 4) || d.said; }
  }
  return Object.values(days).map(({ sure, told: by, ...d }) => { const went = sure ?? d.went; return { ...d, went, ahead: Boolean(d.ahead) && went === undefined, open: Boolean(by) }; }).sort((x, y) => x.at - y.at);
}

/** You tick a box yourself, or take the tick away again. */
export function tick(at, went) {
  const all = everything(), { planned: line } = lines(all), mine = line(all.find((f) => f.plan?.at === at)?.plan || { at });
  return save(all.map((f) => (Number.isFinite(f.plan?.at) && line(f.plan) === mine ? { ...f, plan: { ...f.plan, went } } : f)));
}

/** You said that you come straight from it. So the box of today is ticked, and nobody asks whether the shoes are on. One that begins hours later is still ahead of you: that was another one. And so is the one that you have just told them about. */
export function cameFromIt(now = Date.now()) {
  const next = upcoming(now), list = next && listOf(next);
  if (next?.plan.hour && next.plan.at - now > 3 * HOUR && night(next.plan.at) === night(now) && list?.done.length && now - (list.last ?? 0) < 3 * HOUR && next.at < list.last) moveList(next.plan.at, { at: Math.floor(now / 6e4) * 6e4, hour: true }, true); // you went hours before the time, and boxes of it are ticked. So it was this one, unless you have told them about it after that: then you go once more
  const all = everything(), clock = clockFor({}, now);
  const mine = ({ at, desk, plan }) => Number.isFinite(plan?.at) && typeof plan.went !== 'boolean' && night(plan.at) === night(now) && !(plan.hour && plan.at - clock > 3 * HOUR) && !(jotted && desk && at === jotted) && !all.some((g) => g.back === plan.at && typeof g.went === 'boolean');
  if (all.some(mine)) save(all.map((f) => (mine(f) ? { ...f, plan: { ...f.plan, went: true } } : f)));
}

/** Something about the workout at that very moment. */
const about = (at, more) => save(everything().map((f) => (f.plan?.at === at ? { ...f, plan: { ...f.plan, ...more } } : f)));
/** You have ticked it, and whoever sits there has said something to it. So nobody asks you half a minute later whether it has happened. w: one of workouts() */
export const heardOf = ({ at }) => about(at, { heard: true });
/** The telephone has rung for that workout, so it does not ring by itself again. */
export const rang = (at) => about(at, { rang: true });
/** You have put it into a calendar. how: 'google' or 'file', or 'call' when it is the entry that lets the telephone ring. With a fixed day all of them are in there now. */
export const book = (at, how) => { if (fixed(at)) keepWeek({ ...everyWeek(), booked: how }); return about(at, { booked: how }); };

const listOf = (f) => f.plan?.list || null;
/** You have said how it went, on the ticket or on a flight. */
const been = (f, all) => f.plan.went ?? all.find((g) => g.back === f.plan.at && typeof g.went === 'boolean')?.went;
/** What you did of it: the boxes you have ticked. Whoever has been there and has not touched any box did all of it, as far as anybody knows. own: you have touched one. */
export const did = (f, all = everything()) => { const l = listOf(f); return !l ? [] : l.done.length || l.own || !been(f, all) ? l.done : l.moves.map(([id]) => id); };
/** Is all of it done? */
export const finished = (f) => { const l = listOf(f); if (!l) return false; const done = did(f); return l.moves.every(([id]) => done.includes(id)); };
/** The line in the book that your flight plan belongs to: the next workout that is not over. In the middle of it the plan has to stay in reach, so it is over
 *  after three hours, or when you have sat down next to somebody afterwards, or when you have said yourself that it is. One that is all ticked lets the one after it go first. */
export const theNext = (now = Date.now()) => everything().filter((f) => Number.isFinite(f.plan?.at) && f.plan.at + (f.plan.hour ? 3 : 14) * 36e5 > clockFor(f, now) && ((typeof f.plan.went !== 'boolean' && !readLog().some((g) => g.back === f.plan.at && typeof g.went === 'boolean')) || finished(f))
  && !readLog().some((g) => g.winded && g.at > f.plan.at)).sort((a, b) => finished(a) - finished(b) || a.plan.at - b.plan.at)[0];
/** The same, but one that is all ticked is behind you. Then the next one still has to be planned, and nobody rings you for the last. */
export const toCome = (now = Date.now()) => { const f = theNext(now); return f && !finished(f) ? f : undefined; };
const JUST = 40 * 6e4; // whoever is early begins half an hour before the time, but not three
/** The workout that you are in the middle of: some of its boxes are ticked, but not all, and that was just now. Whoever tries the boxes the evening before is not in the middle of anything, and neither is
 *  whoever has sat next to somebody since then. An hour after it has begun they ask how it went, unless you are still ticking. */
export function midway(now = Date.now()) {
  const f = !made && theNext(now), last = f && (listOf(f)?.last ?? 0); // an evening that is only looked at is over already
  if (!f || night(f.plan.at) !== night(now) || !did(f).length || finished(f) || readLog().some((g) => !g.short && g.at > last)) return null;
  return Math.max(f.plan.hour ? f.plan.at - now : 0, now - last) < JUST || (f.plan.at <= now && ahead(f, now) && now - last < 3 * HOUR) ? f.plan : null;
}
/** When somebody rings or asks although the page is closed, see bell.js: half an hour before every workout that stands in the book, and on the evening after the next one, but never in the night. Nobody asks about one
 *  that somebody has heard about by then, or that you have ticked yourself. Each of them stays on the list until it is too late for it. Whoever has begun early is not rung about the shoes. Whoever goes on fixed days is rung and asked
 *  for two weeks, also when they do not come by in between, and after that he is quiet. */
export function bells(now = Date.now()) {
  const all = everything().filter((f) => !f.short), w = everyWeek(), full = taken(all), soonest = (a, b) => a.at - b.at, sameNight = (a, b) => evening(a.at).toDateString() === evening(b.at).toDateString();
  const next = all.filter((f) => ahead(f, now) && typeof f.plan.went !== 'boolean').map((f) => f.plan).sort(soonest).filter((x, i, them) => !i || !sameNight(x, them[i - 1])); // the page may stay closed until after the second one
  const week = w ? slots(w, begun(w, now), now + TWO_WEEKS).filter((at) => !full(at)).map((at) => ({ at, ...timed(w) })) : [];
  const awake = (t) => { const d = new Date(t), h = d.getHours(); if (h > 5 && h < 23) return t; d.setDate(d.getDate() + (h > 5 ? 1 : 0)); return d.setHours(9, 0, 0, 0); };
  const open = all.filter((f) => f.plan && told(f) && typeof f.plan.went !== 'boolean' && !settled(f, all)).map((f) => f.plan);
  const ask = [...open, ...week].map((plan) => ({ at: awake(eveningAfter(plan)), plan })).map((x) => ({ ...x, until: x.at + 108e5 })).filter((x) => x.until > now).sort(soonest);
  const mid = midway(now)?.at, ring = [...next, ...week].filter((x) => x.hour && x.at > now && x.at !== mid).sort(soonest).map((plan) => ({ ring: true, at: plan.at - 18e5, until: plan.at, plan }));
  return [...ring, ...(w ? ask : ask.slice(0, 1))];
}
/** The one at that very moment, when you are just looking at it. */
export const theOneAt = (at) => everything().find((f) => f.plan?.at === at);

/** What you did the last time, see did: { squat: { move: ['squat', 2, 8], kg: undefined, at }, ... }. before: only workouts before that moment.
 *  A weight stays until you write down another one. first: the first time instead, to see how far you have come. */
export function lastTime(before = Infinity, first = false) {
  const out = {};
  const book = everything(), all = book.filter((f) => listOf(f) && f.plan.at < before).sort((a, b) => (first ? b.plan.at - a.plan.at : a.plan.at - b.plan.at));
  for (const f of all) { const { at, list } = f.plan, done = did(f, book); for (const m of list.moves) if (done.includes(m[0])) out[m[0]] = { move: m, kg: list.kg?.[m[0]] ?? out[m[0]]?.kg, at }; }
  return out;
}

/** What you will do there: { where, minutes, easy, moves, why, by, done }, see plan.js. It goes to the workout at that moment, or becomes a line of its own when you had
 *  told nobody about one. who: whoever sits at the gate with you, and is going to ask how it went. No list: you only said that you are going, see ring.js */
export function keepList(list, plan, who) {
  const all = everything();
  if (all.some((f) => f.plan?.at === plan.at)) return save(all.map((f) => (f.plan?.at === plan.at ? { ...f, plan: { ...f.plan, ...plan, list } } : f)));
  return save([...all, { at: Date.now(), who, n: 0, desk: true, seconds: 0, breaths: 0, tapped: true, plan: { ...plan, list } }]);
}
const WEEK = 'seat14b.week';
let days = null; // for private windows
/** The days of the week on which you always go: { days: [2, 5], h: 18, m: 0, since, off, booked }, and 0 is a Sunday. Null as long as you have not said so.
 *  h and m are missing when you have named no hour. Then nobody can ring, but they ask on each of these evenings all the same.
 *  off: single ones that you have moved to another day. booked: they are in your calendar, see book */
export function everyWeek() {
  if (made === true) return null;
  let w = days;
  try { w = JSON.parse(localStorage.getItem(WEEK)) ?? days; } catch {}
  const whole = (x, top) => Number.isInteger(x) && x >= 0 && x <= top;
  return Array.isArray(w?.days) && w.days.length && w.days.every((d) => whole(d, 6)) && ((whole(w.h, 23) && whole(w.m, 59)) || (w.h ?? w.m) == null) && Number.isFinite(w.since) ? { ...w, off: (Array.isArray(w.off) ? w.off : []).map((t) => t - later * 864e5) } : null;
}
function keepWeek(w) {
  if (made) return;
  days = null; // only where nothing can be kept. Otherwise this page would bring back what you have changed in another one
  try { if (w) localStorage.setItem(WEEK, JSON.stringify(w)); else localStorage.removeItem(WEEK); } catch { days = w; }
}
/** The next morning, when the evening that goes on now is over. */
const morning = (now) => { const d = evening(now); d.setDate(d.getDate() + 1); return d.setHours(5, 0, 0, 0); };
/** From now on you go on these days, at the hour of that workout if it has one. No days: only this once. What had come into the book by itself and does not fit any more goes out again.
 *  worked: you come straight from a workout, so the first of them is not today. */
export function goWeekly(list, by, now = Date.now(), worked = false) {
  const { at, hour } = by || {};
  const d = new Date(at), old = everyWeek(), when = hour ? { h: d.getHours(), m: d.getMinutes() } : {}, same = old && old.h === when.h && old.m === when.m;
  keepWeek(list.length ? { days: [...new Set(list)].sort(), ...when, since: worked ? morning(now) : now, ...(same && { off: old.off.filter((t) => t !== at) }) } : null);
  const w = everyWeek();
  save(everything().filter((f) => !f.auto || f.plan.list || f.plan.at <= now || (w && slots(w, f.plan.at, f.plan.at + 1).length)));
}
/** All of them from one moment until just before another. */
function slots(w, from, to) {
  const out = [], d = new Date(from);
  d.setHours(w.h ?? 12, w.m ?? 0, 0, 0); // without an hour noon stands for the whole day, as in theDay
  for (; d < to; d.setDate(d.getDate() + 1)) if (d >= from && w.days.includes(asCalled(d).getDay()) && !w.off.includes(+d)) out.push(+d);
  return out;
}
const timed = (w) => (w.h == null ? {} : { hour: true }), lasting = (w) => (w.h == null ? 7 : 1) * HOUR; // as in ahead
/** A workout that began less than an hour ago is still the one of today, and one without an hour until the evening. But not when you said only after that on which days you go. */
const begun = (w, now) => Math.max(w.since, now - lasting(w));
/** Is that moment one of yours? */
const fixed = (at) => { const w = everyWeek(); return Boolean(w) && slots(w, at, at + 1).length > 0; };
/** Is this workout one of those that you do every week? */
export const isWeekly = (plan) => Boolean(plan) && fixed(plan.at) && Boolean(plan.hour) === (everyWeek().h != null);
/** Evenings that have a workout in the book already. */
const taken = (all) => { const full = new Set(all.flatMap((f) => [f.plan?.at, f.winded && f.at]).filter(Number.isFinite).map((t) => evening(t).toDateString())); return (at) => full.has(evening(at).toDateString()); };
const SOON = 8 * 864e5, TWO_WEEKS = 15 * 864e5;
/** Whoever goes on fixed days has nothing to enter. The last one that is over comes into the book by itself, so that somebody asks about it, and so does the next one.
 *  who: whoever sits at the gate with you. True when there is something new. */
export function fillWeek(who, now = Date.now()) {
  const w = !made && everyWeek();
  if (!w) return false;
  const all = everything(), full = taken(all), first = upcoming(now)?.plan.at ?? Infinity;
  const last = slots(w, Math.max(w.since, now - SOON), now - lasting(w)).at(-1);
  const next = slots(w, begun(w, now), now + SOON).find((at) => !full(at) && at < first);
  const fresh = [last && !full(last) && !all.some((f) => f.plan?.at > last && f.plan.at < now) ? last : 0, next].filter(Boolean);
  if (fresh.length) save([...all, ...fresh.map((at) => ({ at: Math.min(now, at - 864e5), who, n: 0, desk: true, auto: true, seconds: 0, breaths: 0, tapped: true, plan: { at, ...timed(w), ...(w.booked && { booked: w.booked }) } }))]);
  return fresh.length > 0;
}

/** "Tuesday and Friday, as always." You have named no hour, but your days have one. */
export const asAlways = (plan) => { const w = everyWeek(); return plan.hour || w?.h == null ? plan : { ...plan, at: new Date(plan.at).setHours(w.h, w.m, 0, 0), hour: true }; };

/** This one time you go on another day than always. */
export function notThisTime(at) {
  if (fixed(at)) { const w = everyWeek(); keepWeek({ ...w, off: [...w.off, at].slice(-9) }); }
}

/** Another day or another hour for a workout. What you have told somebody on a flight stays as you said it, and only the moment is a new one. No calendar knows about that yet.
 *  extra: you have done it before its day. Whoever goes on fixed days goes on that day all the same. */
export function moveList(from, { at, hour }, extra = false) {
  if (at === from && Boolean(hour) === Boolean(theOneAt(from)?.plan.hour)) return; // a whole day stands at noon, and twelve o'clock is an hour
  if (!extra) notThisTime(from);
  const there = (f) => f.auto && f.plan.at !== from && !f.plan.list && typeof f.plan.went !== 'boolean' && evening(f.plan.at).toDateString() === evening(at).toDateString(); // that evening had come into the book by itself
  save(everything().filter((f) => !there(f)).map(({ auto, ...f }) => (f.plan?.at === from ? { ...f, plan: { at, ...(hour && { hour, sure: true }), ...(f.plan.list && { list: f.plan.list }) } } : { ...f, ...(auto && { auto }) })));
}

/** Everything you have told them on one flight, each as [words, round]. */
const answers = (f) => [[f.said, f.round], f.also, ...(Array.isArray(f.more) ? f.more : [])].filter(Array.isArray);
/** What you answered to one of their questions, by its number, when it was words and is short enough to stand next to a box. */
function answered(f, round) {
  const [said] = answers(f).find(([, r]) => r === round) || [];
  return typeof said === 'string' && !said.startsWith('(') && said.length < 60 ? said.trim() : '';
}

/** What tonight's passenger comes back to: the workout that is over and that nobody has asked you about yet, whoever you had told, because they all wait
 *  at the same gate. Or else the last thing you told them yourself. Who meets you for the first time has nothing else. worked: you come straight from one. */
export function knownTo(id, n, now = Date.now(), worked = false) {
  const all = everything().filter((f) => !f.short), mine = all.filter((f) => f.who === id && !f.desk);
  if (n === 1 && mine.length) return null; // their story begins again, and in it they do not know you
  const due = all.filter((f) => f.plan && told(f) && !ahead(f, now, worked) && !settled(f, all)).sort((a, b) => a.plan.at - b.plan.at).at(-1);
  const last = n > 1 && mine.filter(told).at(-1);
  return due || (last && !(last.plan && settled(last, all)) ? last : null); // whoever got no answer to that question does not ask it twice
}

/** The same as the server wants to know it. ago: see howLongAgo. days: how many after that evening the workout was going to be, hour: and when, if you named one that is no riddle. over: it is behind you.
 *  When you only have a look at it the whole evening is a day later, so the Monday that you spoke of is still a Monday. plan: its day as asCalled has it. */
export function backThen(f, now = Date.now(), worked = false) {
  const moved = Number(f.moved || 0) * 864e5, noon = (t) => new Date(t).setHours(12, 0, 0, 0);
  return {
    ago: howLongAgo(f.at + moved, clockFor(f, now) + moved),
    ...(f.plan && { plan: { ...f.plan, at: f.plan.at + moved - later * 864e5 }, days: Math.round((noon(f.plan.at) - noon(evening(f.at))) / 864e5), ...(f.plan.hour && (!f.plan.either || f.plan.sure) && { hour: new Date(f.plan.at).getHours() }), over: !ahead(f, now, worked) }),
  };
}

/** Nights flown, in local time. Missing a night costs nothing, so this only ever goes up. */
export function nights(log, now = Date.now(), days = Infinity) {
  return new Set(practice(log, now, days).map((f) => evening(f.at).toDateString())).size;
}

export const minutes = (log, now = Date.now(), days = Infinity) => Math.round(practice(log, now, days).reduce((a, f) => a + f.seconds, 0) / 60);

export const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/** Which night this one is, if you fly now. */
export function tonight(log, now = Date.now()) {
  return nights([...log, { at: now }], now);
}

/** Your pace at first and by the end, in whole numbers. Less than half a breath apart is the same: the guide is 7.5 a minute, and nobody feels 7.49 turn into 7.51. */
export const paces = (start, end) => { const b = Math.round(end); return [Math.abs(start - end) < 0.5 ? b : Math.round(start), b]; };

/** Your pace in words. In whole numbers, because nobody knows a tenth of a breath from a thumb. */
export function paceWords(start, end) {
  if (!Number.isFinite(start) || !Number.isFinite(end)) return '';
  const [a, b] = paces(start, end);
  return a === b ? `a steady ${b}` : `${a} to ${b}`;
}

/** The breaths of a flight, small enough to keep: a second and a pace, again and again. */
export const beats = (cycles) => cycles.flatMap((c) => [Math.round(c.at), Math.round(600 / c.total) / 10]);
export const pairs = (b) => (Array.isArray(b) ? b.flatMap((x, i) => (i % 2 || ![x, b[i + 1]].every(Number.isFinite) ? [] : [[x, b[i + 1]]])) : []);

export const RESTED = 12; // breaths a minute. Most people at rest take twelve to twenty
/** Seconds after take off until you breathed no faster than that, and it stayed so. Null when it did not, or when you came in like that. */
export function calmAfter(b) {
  const all = pairs(b);
  if (all.length < 5 || (all[0][1] + all[1][1]) / 2 < RESTED + 3) return null;
  let at = null;
  for (const [t, pace] of all.reverse()) {
    if (pace > RESTED + (at === null ? 0 : 2)) break; // one breath that is a little quicker does not undo it
    if (pace <= RESTED) at = t;
  }
  return at;
}

/** The last flight whose numbers can stand next to these: after a workout one that was after a workout, too. Without worked: the last one with numbers. */
export const comparable = (log, worked) => log.filter((f) => !f.short && !f.alone && !f.listened && Number.isFinite(f.start) && Number.isFinite(f.end) && (worked === undefined || Boolean(f.winded) === worked)).at(-1);

/** What you did before a flight, as you told them or as it stands under your photo, when it is short enough for a ticket. Anything else you said stays in the logbook. */
export function workout(f) {
  const [said] = answers(f).find(([, round]) => round === 3) || [];
  const all = typeof said !== 'string' ? '' : !said.startsWith('(') ? said : said === f.said || !String(f.said).startsWith('(') ? f.title : ''; // a photo comes in brackets, see PHOTO in look.js
  if (typeof all !== 'string') return '';
  const what = [all, all.split(/[.।!?]\s/)[0]].find((x) => x.length < 37) || ''; // the whole of it, or its first sentence
  return what.trim().replace(/[.।!\s]+$/, '');
}

/** The calendar format wants lines of 75 bytes at most, and a letter of an Indian script takes three. */
function fold(line) {
  let out = '', n = 0;
  for (const c of line) {
    const bytes = c < '\x80' ? 1 : c < '\u0800' ? 2 : c.length > 1 ? 4 : 3;
    if (n + bytes > 74) { out += '\r\n '; n = 1; }
    out += c;
    n += bytes;
  }
  return out;
}
const plain = (text) => text.replace(/[\\;,]/g, '\\$&'); // these three mean something else in there

const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
const wall = (d) => z(new Date(d.getTime() - d.getTimezoneOffset() * 6e4)).slice(0, -1); // the time on your own clock, also after it changes in spring
const five = (when) => [when, new Date(when.getTime() + 3e5)].map(wall); // five minutes of an evening
const lasts = ([from, to], day = ':') => [`DTSTART${day}${from}`, `DTEND${day}${to}`];
const [CALL, WHY] = ['Seat 14B. Your neighbour is boarding.', 'Two slow minutes next to somebody who is afraid of flying.'];

/** The same time tomorrow, when that is an evening or you come from the gym. Everybody else gets ten in the evening:
 *  nobody is on the way to bed at eleven in the morning, and nobody wants to be woken at three. */
export function nextEvening(now = Date.now(), trained = false) {
  const d = new Date(now + 864e5);
  const hour = d.getHours();
  if (hour < 5) d.setDate(d.getDate() - 1);
  if (hour < (trained ? 5 : 17)) d.setHours(22, 0, 0, 0);
  return d;
}

/** The same entry as a link, for people whose phone does not know what to do with a calendar file. Nothing is sent before they tap it. */
const googleLink = (text, details, dates, more) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text, details: details.trim(), dates: dates.join('/'), ...more })}`;
export const googleCall = (left, when, link = `${location.origin}/`, [call, why] = [CALL, WHY]) => googleLink(call, `${why} ${link}`, five(when), { recur: `RRULE:FREQ=DAILY;COUNT=${left}` });

/** One entry. early: how long before it your phone says something, or nothing when it is a whole day. */
const entry = (id, times, link, [title, why], early) => ['BEGIN:VEVENT', `UID:${id}@seat14b`, `SEQUENCE:${Math.floor(Date.now() / 60000)}`, `DTSTAMP:${z(new Date())}`, ...times, `SUMMARY:${plain(title)}`, `DESCRIPTION:${`${plain(why)} ${link}`.trim()}`, `URL:${link}`, ...(early ? ['BEGIN:VALARM', `TRIGGER:${early}`, 'ACTION:DISPLAY', 'DESCRIPTION:Boarding', 'END:VALARM'] : []), 'END:VEVENT'];
/** And the file for your calendar, with one of them or two. */
const file = (...entries) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Seat 14B//EN', ...entries.flat(), 'END:VCALENDAR'].map((l) => `${fold(l)}\r\n`).join('');

/** A repeating calendar entry for the flights that are left, so they are in your own calendar and not in our database. */
export const boardingCall = (left, when, link = `${location.origin}/`, words = [CALL, WHY]) => // whoever is next is waiting there, also when you have missed a night
  file(entry('tonight', [...lasts(five(when)), `RRULE:FREQ=DAILY;COUNT=${left}`], link, words, 'PT0M'));

/** Whoever goes on fixed days needs only one entry, and it comes back every week. when: the moment of that entry, which can be after midnight. */
const again = (plan, when = plan.at) => (isWeekly(plan) ? `RRULE:FREQ=WEEKLY;BYDAY=${everyWeek().days.map((d) => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][(d + new Date(when).getDay() - new Date(plan.at).getDay() + 7) % 7]).join(',')}` : '');
const dated = (name, plan, from) => `${name}-${isWeekly(plan) ? 'weekly' : from.slice(0, 8)}`; // the next file replaces the old entry and does not stand next to it
const often = (plan, when) => { const rule = again(plan, when); return rule ? { recur: rule } : {}; };

/** The evening after your workout, when somebody wants to know how it went. Only that one, or every week. */
const after = (plan, link, words) => { const at = eveningAfter(plan), when = five(new Date(at)); return entry(dated('after', plan, when[0]), [...lasts(when), ...[again(plan, at)].filter(Boolean)], link, words, 'PT0M'); };
export const askingCall = (plan, link, words) => file(after(plan, link, words));
export const googleAsking = (plan, link, [title, why]) => googleLink(title, `${why} ${link}`, five(new Date(eveningAfter(plan))), often(plan, eveningAfter(plan)));

/** Half an hour before your workout, so that somebody can ring you. */
const before = (plan) => five(new Date(plan.at - 18e5));
export const ringingCall = (plan, link, words) => file(entry(dated('ring', plan, before(plan)[0]), [...lasts(before(plan)), ...[again(plan, plan.at - 18e5)].filter(Boolean)], link, words, 'PT0M'));
export const googleRinging = (plan, link, [title, why]) => googleLink(title, `${why} ${link}`, before(plan), often(plan, plan.at - 18e5));

/** Your next workout, once or every week: an hour of it, or the whole day when you named no hour. */
const span = ({ at, hour }) => (hour ? [at, at + 36e5].map((t) => wall(new Date(t))) : [at, at + 864e5].map((t) => wall(new Date(t)).slice(0, 8)));
export const googleWorkout = (plan, link, [title, why]) => googleLink(title, `${why} ${link}`, span(plan), often(plan));
/** asking: the words for that evening, when somebody is going to ask. Then the file has both. */
export function workoutEntry(plan, link, words, asking) {
  const day = span(plan);
  return file(entry(dated('workout', plan, day[0]), [...lasts(day, plan.hour ? ':' : ';VALUE=DATE:'), ...[again(plan)].filter(Boolean)], link, words, plan.hour && '-PT30M'), ...(asking ? [after(plan, link, asking)] : []));
}
