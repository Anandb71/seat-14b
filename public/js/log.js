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
  return save(readLog().map((f) => { if (f.said !== said) return f; const { print, title, also, ...rest } = f; return { ...rest, said: null }; }));
}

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

/** Your pace in words. A difference you could not feel is not reported as one. */
export function paceWords(start, end) {
  if (!Number.isFinite(start) || !Number.isFinite(end)) return '';
  return Math.abs(start - end) < 0.5 ? `a steady ${end.toFixed(1)}` : `${start.toFixed(1)} to ${end.toFixed(1)}`;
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

/** A repeating calendar entry for the flights that are left, so they are in your own calendar and not in our database. */
export function boardingCall(left, when, link = `${location.origin}/`, [call, why] = [CALL, WHY]) { // whoever is next is waiting there, also when you have missed a night
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Seat 14B//EN', 'BEGIN:VEVENT', 'UID:tonight@seat14b', `SEQUENCE:${Math.floor(Date.now() / 60000)}`, `DTSTAMP:${z(new Date())}`, `DTSTART:${wall(when)}`, `DTEND:${wall(new Date(when.getTime() + 5 * 60000))}`, `RRULE:FREQ=DAILY;COUNT=${left}`, `SUMMARY:${plain(call)}`, `DESCRIPTION:${plain(why)} ${link}`, `URL:${link}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Boarding', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map((l) => `${fold(l)}\r\n`).join('');
}
