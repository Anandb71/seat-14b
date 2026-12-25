// The flight log lives in this browser. Only your last answer ever leaves it, see recall() in talk.js.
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

function save(log) {
  try { localStorage.setItem(KEY, JSON.stringify(log.slice(-400))); spare = null; } catch { spare = log; }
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
  return save(readLog().map((f) => (f.said === said ? { ...f, said: null } : f)));
}

export const km = (seconds) => Math.round(seconds * KM_PER_SECOND);

// a flight where nobody breathed along is a nice story, but it is not practice
const practice = (log, now, days) => log.filter((f) => !f.alone && now - f.at < days * 864e5);

/** Nights flown, in local time. Missing a night costs nothing, so this only ever goes up. */
export function nights(log, now = Date.now(), days = Infinity) {
  return new Set(practice(log, now, days).map((f) => new Date(f.at).toDateString())).size;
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

const fold = (line) => line.replace(/(.{70})(?=.)/g, '$1\r\n '); // the calendar format wants short lines

/** A repeating calendar entry, so tomorrow's flight is in your own calendar and not in our database. */
export function boardingCall({ id, name }, when, home = location.origin) {
  const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const link = `${home}/?with=${id}`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Seat 14B//EN', 'BEGIN:VEVENT', 'UID:tonight@seat14b', `SEQUENCE:${Math.floor(Date.now() / 60000)}`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(when)}`, `DTEND:${z(new Date(when.getTime() + 5 * 60000))}`, 'RRULE:FREQ=DAILY;COUNT=14', `SUMMARY:Seat 14B. ${name} is boarding.`, `DESCRIPTION:Two slow minutes next to ${name}. ${link}`, `URL:${link}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Boarding', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map((l) => `${fold(l)}\r\n`).join('');
}
