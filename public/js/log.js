// The flight log lives in this browser. Only what you told them on the last flight ever leaves it, see recall() in talk.js.
const KEY = 'seat14b.log';
let spare = null; // private windows may refuse storage, so then the log lasts until the page is closed

export const KM_PER_SECOND = 0.225; // about 810 km an hour, an ordinary airliner

/** Whatever is in storage, this returns a clean list. Browsers, extensions and curious people all edit it. */
export function readLog() {
  if (spare) return spare;
  try {
    const l = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(l) ? l.filter((f) => f && typeof f === 'object' && Number.isFinite(f.at) && Number.isFinite(f.seconds) && typeof f.who === 'string') : [];
  } catch { return []; }
}

const DRAWINGS = 30; // about 20 kB each, and a browser gives us five million letters

function save(all) {
  let left = DRAWINGS;
  const log = all.slice(-400).reverse().map((f) => (f.print && --left < 0 ? { ...f, print: undefined } : f)).reverse();
  const keep = (l) => localStorage.setItem(KEY, JSON.stringify(l));
  try {
    try { keep(log); } catch { keep(log.map((f) => ({ ...f, print: undefined }))); } // full? Then the nights matter more than the drawings
    spare = null;
  } catch { spare = log; }
  return log;
}

export function clearLog() {
  spare = null;
  try { localStorage.removeItem(KEY); } catch {}
}

export function addFlight(f) {
  return save([...readLog(), f]);
}

/** Things you add after landing: how you feel, and the one line you leave for yourself. */
export function markLast(more) {
  const log = readLog();
  if (!log.length) return log;
  return save([...log.slice(0, -1), { ...log.at(-1), ...more }]);
}

/** Some words should not be repeated to anybody on another flight. */
export function forget(said) {
  return save(readLog().map((f) => { if (f.said !== said) return f; const { print, title, also, plan, ...rest } = f; return { ...rest, said: null, ...(f.tapped && { plan }) }; }));
}

/** For somebody who wants to see the next evening now, see /?tomorrow in main.js: every flight was a day earlier. moved: how many days. */
export const dayBack = () => save(readLog().map((f) => ({ ...f, at: f.at - 864e5, moved: Number(f.moved || 0) + 1, ...(f.plan && { plan: { ...f.plan, at: f.plan.at - 864e5 } }) })));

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
/** Six in the evening instead of six in the morning, or the other way round. */
export const otherHalf = (plan) => ({ ...plan, at: plan.at + (new Date(plan.at).getHours() < 12 ? 432e5 : -432e5) });
/** What your clock says. For a flight that /?tomorrow has moved it is at least nine in the evening, because that is what the ticket says. */
const clockFor = (f, now) => (f.moved ? Math.max(now, evening(now).setHours(21, 0, 0, 0)) : now);
/** Is that workout still ahead of you? It takes an hour, and without an hour you have time for it until seven in the evening, as on the server. */
export const ahead = (f, now = Date.now()) => Boolean(f?.plan) && f.plan.at + (f.plan.hour ? 1 : 7) * 36e5 > clockFor(f, now);
/** Do they ask again when you go, although you do not come from a workout? You had told them about one, and it is not ahead of you any more. */
export const askAgain = (f, now = Date.now()) => Boolean(f?.tapped || (f?.round === 5 && f.said)) && !ahead(f, now);

/** What they come back to: the workout that was since you last told them something, or else the last thing you told them. past: your flights with them. */
export function lastTold(past, now = Date.now()) {
  const told = past.filter((f) => f.said || (f.tapped && f.plan));
  const last = told.at(-1);
  return told.filter((f) => f.plan && ahead(f, last.at) && !ahead(f, now)).at(-1) || last;
}

/** What tonight's passenger knows about you. On their first flight they have only just met you. All they can have heard by then is that you had a
 *  workout, from whoever sat next to you before: they all wait at the same gate. */
export function knownTo(id, n, now = Date.now()) {
  const all = readLog().filter((f) => !f.short), past = all.filter((f) => f.who === id);
  if (n > 1) return lastTold(past, now);
  const f = past.length ? null : lastTold(all, now);
  return f?.plan && !ahead(f, now) ? f : null;
}

/** The same as the server wants to know it. ago: see howLongAgo. days: how many after that evening the workout was going to be, hour: and when, if you named one that is no riddle. over: it is behind you.
 *  After /?tomorrow the whole evening is a day later, so the Monday that you spoke of is still a Monday. */
export function backThen(f, now = Date.now()) {
  const later = Number(f.moved || 0) * 864e5, noon = (t) => new Date(t).setHours(12, 0, 0, 0);
  return {
    ago: howLongAgo(f.at + later, clockFor(f, now) + later),
    ...(f.plan && { plan: { ...f.plan, at: f.plan.at + later }, days: Math.round((noon(f.plan.at) - noon(evening(f.at))) / 864e5), ...(f.plan.hour && !f.plan.either && { hour: new Date(f.plan.at).getHours() }), over: !ahead(f, now) }),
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
  const [said] = [[f.said, f.round], Array.isArray(f.also) ? f.also : []].find(([, round]) => round === 3) || [];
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
export const googleCall = (left, when, link = `${location.origin}/`, [call, why] = [CALL, WHY]) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: call, details: `${why} ${link}`, dates: `${wall(when)}/${wall(new Date(when.getTime() + 3e5))}`, recur: `RRULE:FREQ=DAILY;COUNT=${left}` })}`;

/** One entry as a file. early: how long before it your phone says something, or nothing when it is a whole day. */
const entry = (id, times, link, [title, why], early) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Seat 14B//EN', 'BEGIN:VEVENT', `UID:${id}@seat14b`, `SEQUENCE:${Math.floor(Date.now() / 60000)}`, `DTSTAMP:${z(new Date())}`, ...times, `SUMMARY:${plain(title)}`, `DESCRIPTION:${`${plain(why)} ${link}`.trim()}`, `URL:${link}`, ...(early ? ['BEGIN:VALARM', `TRIGGER:${early}`, 'ACTION:DISPLAY', 'DESCRIPTION:Boarding', 'END:VALARM'] : []), 'END:VEVENT', 'END:VCALENDAR'].map((l) => `${fold(l)}\r\n`).join('');

/** A repeating calendar entry for the flights that are left, so they are in your own calendar and not in our database. */
export const boardingCall = (left, when, link = `${location.origin}/`, words = [CALL, WHY]) => // whoever is next is waiting there, also when you have missed a night
  entry('tonight', [`DTSTART:${wall(when)}`, `DTEND:${wall(new Date(when.getTime() + 5 * 60000))}`, `RRULE:FREQ=DAILY;COUNT=${left}`], link, words, 'PT0M');

/** Your next workout, once: an hour of it, or the whole day when you named no hour. */
const span = ({ at, hour }) => (hour ? [at, at + 36e5].map((t) => wall(new Date(t))) : [at, at + 864e5].map((t) => wall(new Date(t)).slice(0, 8)));
export const googleWorkout = (plan, link, [title, why]) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: title, details: `${why} ${link}`.trim(), dates: span(plan).join('/') })}`;
export function workoutEntry(plan, link, words) {
  const [from, to] = span(plan), day = plan.hour ? ':' : ';VALUE=DATE:';
  return entry(`workout-${from.slice(0, 8)}`, [`DTSTART${day}${from}`, `DTEND${day}${to}`], link, words, plan.hour && '-PT30M');
}
