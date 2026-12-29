// Your plan on another screen. You write it on the laptop, and it is the phone that goes to the gym with you. So the whole plan stands in a link, behind the #, and a browser never sends
// that part to any server. Your phone reads it off a small square (square.js), or it waits in your calendar. Whatever is in such a link, only our own moves and sensible numbers come out of it.
import { DAYS, LENGTHS, MOVES, PARTS, PLACES, ticked } from './moves.js';
import { evening, everyWeek, goWeekly, isWeekly, keepList, lastTime, moveList, pretending, theOneAt, workouts } from './log.js';

const MINUTE = 6e4, HOUR = 36e5;
const short = (n) => Math.round(n).toString(36);
const FITS = 230; // what the square can hold

/** "p=hinp7c0.gym.20.legs.knee.135.bike18c.press2d_68": the minute it begins (h with an hour, d for a whole day), where, how long (and an a when the agent wrote it, or an s when it is the same again), what kind of day, what hurts, the days of every week, and
 *  then the moves with their rounds, their count and the weight of the last time in steps of a hundred grams.
 *  calendar: it begins with a c, and what hurts, what you lift and the days of every week are not in it, because whoever keeps your calendar can read it. */
export function packed(plan, { kilos = true, calendar = false } = {}) {
  const { at, hour, list } = plan, heavy = kilos && !calendar, last = heavy ? lastTime(at) : {};
  const moves = list.moves.map(([id, rounds, count]) => { const kg = heavy && MOVES[id].kg && (list.kg?.[id] ?? last[id]?.kg ?? list.was?.[id]); return `${id}${rounds}${short(count)}${kg ? `_${short(kg * 10)}` : ''}`; });
  const yours = calendar ? ['', ''] : [(list.easy || []).join('-'), isWeekly(plan) ? everyWeek().days.join('') : ''];
  return `${calendar ? 'c' : 'p'}=${[`${hour ? 'h' : 'd'}${short(at / MINUTE)}`, list.where, `${list.minutes}${list.by ? 'a' : list.same ? 's' : ''}`, list.focus || '', ...yours, ...moves].join('.')}`;
}
/** The link to it. Without the weights when it gets too long for the square. */
export function linkTo(plan, home, calendar = false) {
  const long = home.length + 1 + packed(plan, { calendar }).length > FITS, hash = `#${packed(plan, { calendar, kilos: !long })}`;
  if (!pretending()) seen(hash);
  return home + hash;
}
const LINKS = 'seat14b.links';
/** Has this browser made that link itself, or opened it before? Then it has nothing to learn from it: whatever stands in the book by now is newer. */
export function seen(hash) {
  let all = [];
  try { all = [JSON.parse(localStorage.getItem(LINKS)) ?? []].flat(); } catch {}
  if (all.includes(hash)) return true;
  try { localStorage.setItem(LINKS, JSON.stringify([...all, hash].slice(-40))); } catch {}
  return false;
}

/** And back again: { plan, list, week, calendar }, or null when it is something else, or over since yesterday. */
export function unpacked(hash, now = Date.now()) {
  const [, kind, whole = ''] = /^#?([pc])=([\w.-]+)$/.exec(hash) || [], [when, where, long, focus, easy, week, ...moves] = whole.split('.'), minutes = parseInt(long, 10);
  const at = parseInt(/^[hd]([0-9a-z]{5,7})$/.exec(when)?.[1], 36) * MINUTE, hour = when?.[0] === 'h';
  if (!(at > now - 14 * HOUR && at < now + 9 * 24 * HOUR) || !PLACES.includes(where) || !LENGTHS.includes(minutes)) return null;
  const all = moves.map((m) => /^([a-z]+)([1-4])([0-9a-z]{1,3})(?:_([0-9a-z]{1,3}))?$/.exec(m)).filter(Boolean).map(([, id, rounds, count, kg]) => [id, Number(rounds), parseInt(count, 36), parseInt(kg, 36) / 10]);
  const hurts = PARTS.filter((p) => easy.split('-').includes(p)), once = (id) => MOVES[id].most || ['warm', 'calm'].includes(MOVES[id].for); // as in every plan of ours
  const list = ticked(all.map((m) => m.slice(0, 3))).filter(([id], i, them) => them.findIndex((m) => m[0] === id) === i && MOVES[id].at.includes(where) && !MOVES[id].not.some((p) => hurts.includes(p))).map(([id, rounds, count]) => [id, once(id) ? 1 : rounds, count]);
  if (!list.some(([id]) => !['warm', 'calm'].includes(MOVES[id].for))) return null;
  const was = Object.fromEntries(all.filter(([id, , , kg]) => kg > 0 && kg < 500 && MOVES[id]?.kg).map(([id, , , kg]) => [id, kg]));
  return { ...(kind === 'c' && { calendar: true }), plan: { at, ...(hour && { hour }) }, week: [...new Set(week)].map(Number).filter((d) => d < 7), list: { where, minutes, ...(DAYS.includes(focus) && { focus }), easy: hurts, moves: list, ...(long.endsWith('a') ? { by: 'Cowork' } : long.endsWith('s') && { same: true }), ...(Object.keys(was).length && { was }), done: [] } };
}

/** Into the book of this browser, and the moment it is for comes back. What you have ticked here already stays as it is, and so do the days on which you always go.
 *  An entry in a calendar can be older than the plan that stands here for that evening. Then it only opens that one. */
export function take({ plan, list, week, calendar }, who) {
  if (pretending()) return 0;
  const night = evening(plan.at).toDateString(), same = workouts().findLast((w) => evening(w.at).toDateString() === night), here = same?.ahead ? same : undefined, w = everyWeek();
  if (calendar && same?.list) return same.at; // also in the middle of it, or when it is over
  if (!plan.hour && here?.hour) plan = { at: here.at, hour: true }; // the link only knows the day, and this phone the hour as well, or nobody would ring any more
  else if (!plan.hour && !here && Number.isInteger(w?.h) && w.days.includes(new Date(plan.at).getDay())) plan = { at: new Date(plan.at).setHours(w.h, w.m, 0, 0), hour: true };
  if (here && here.at !== plan.at) moveList(here.at, plan); // you had told this phone another hour for the same day
  const twin = !here && !calendar && workouts().find((w) => w.ahead && w.list && !w.list.done.length && JSON.stringify(w.list.moves) === JSON.stringify(list.moves));
  if (twin) moveList(twin.at, plan); // the very same plan, only on another day by now, because you have moved it on the other screen
  const there = theOneAt(plan.at)?.plan.list;
  if (!there || !(calendar || there.done.length || Object.keys(there.kg || {}).length)) keepList(list, plan, who);
  if (week.length && !w && (!plan.hour || new Date(plan.at).getHours() > 3)) goWeekly(week, plan); // a link can be made by hand, and nobody should be rung at three in the morning
  return plan.at;
}
