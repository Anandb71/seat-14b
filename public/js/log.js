// The flight log lives in this browser and nowhere else.
const KEY = 'seat14b.log';

export const KM_PER_SECOND = 0.225; // about 810 km an hour, an ordinary airliner

/** Whatever is in storage, this returns a clean list. Browsers, extensions and curious people all edit it. */
export function readLog() {
  try {
    const l = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(l) ? l.filter((f) => f && typeof f === 'object' && Number.isFinite(f.at) && Number.isFinite(f.seconds) && typeof f.who === 'string') : [];
  } catch { return []; }
}

function save(log) {
  try { localStorage.setItem(KEY, JSON.stringify(log.slice(-400))); } catch {} // private windows may refuse, the flight still counts tonight
  return log;
}

export function clearLog() {
  try { localStorage.removeItem(KEY); } catch {}
}

/** The one line you leave for yourself after landing. */
export function noteLast(text) {
  const log = readLog();
  if (log.length) log.at(-1).note = String(text).slice(0, 280);
  return save(log);
}

export function addFlight(f) {
  const log = readLog();
  log.push(f);
  return save(log);
}

export const km = (seconds) => Math.round(seconds * KM_PER_SECOND);

/** Nights flown, in local time. Missing a night costs nothing, so this only ever goes up. */
export function nights(log) {
  return new Set(log.map((f) => new Date(f.at).toDateString())).size;
}

/** A repeating calendar entry, so tomorrow's flight is in the user's own calendar and not in our database. */
export function boardingCall(who, when) {
  const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const end = new Date(when.getTime() + 5 * 60000);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Seat 14B//EN', 'BEGIN:VEVENT', `UID:${when.getTime()}@seat14b`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(when)}`, `DTEND:${z(end)}`, 'RRULE:FREQ=DAILY;COUNT=14', `SUMMARY:Seat 14B. ${who} is boarding.`, `DESCRIPTION:Five slow minutes. ${location.origin}`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Boarding', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
