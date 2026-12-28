// Twelve nights: four people, three flights each. Where you have been, what is still to come, and when the last one lands.
import { Pen } from './ink.js';
import { CAST, CAST_IDS, FLIGHTS, flight } from './cast.js';
import { asCalled, evening } from './log.js';

export const ALL = CAST_IDS.length * FLIGHTS;

/** Every flight there is, in the order of the story. */
export const twelve = (log) => CAST_IDS.flatMap((who) => Array.from({ length: FLIGHTS }, (_, i) => ({ who, n: i + 1, flown: log.some((f) => f.who === who && Math.trunc(f.n) === i + 1) })));

/** The first of somebody's three flights that you have not been on yet. The story has an order, but the small numbers open any of them. */
export const unflown = (log, who) => twelve(log).find((f) => f.who === who && !f.flown)?.n;

/** One a night from here. last is the evening on which the twelfth one lands, or null once you have flown them all. */
export function arc(log, now = Date.now()) {
  const flown = twelve(log).filter((f) => f.flown).length;
  const day = evening(now);
  const already = log.some((f) => evening(f.at).toDateString() === day.toDateString()); // whoever was here tonight goes on tomorrow, also after only three breaths
  day.setDate(day.getDate() + ALL - flown - (already ? 0 : 1));
  return { flown, last: flown < ALL ? day : null };
}

/** The same on the page. words, lang and name come from tongue.js when the page is in another language. */
export function arcWords(log, now = Date.now(), { words = () => '', lang } = {}) {
  const { flown, last } = arc(log, now);
  const theirs = last ? words('arc', { a: flown, b: longDay(last, lang) }) : words('arc_all');
  if (theirs) return theirs;
  if (!last) return 'All twelve flown. They will keep your seat for any night that needs it.';
  return `${flown} of ${ALL} flown. One a night, and the last one lands on ${longDay(last)}. If you miss a night, nothing is lost.`;
}

// Chrome knows the days and months of every language on board, except in Odia and Punjabi
const OURS = {
  or: ['ରବିବାର ସୋମବାର ମଙ୍ଗଳବାର ବୁଧବାର ଗୁରୁବାର ଶୁକ୍ରବାର ଶନିବାର', 'ଜାନୁଆରୀ ଫେବୃଆରୀ ମାର୍ଚ୍ଚ ଅପ୍ରେଲ ମଇ ଜୁନ ଜୁଲାଇ ଅଗଷ୍ଟ ସେପ୍ଟେମ୍ବର ଅକ୍ଟୋବର ନଭେମ୍ବର ଡିସେମ୍ବର'],
  pa: ['ਐਤਵਾਰ ਸੋਮਵਾਰ ਮੰਗਲਵਾਰ ਬੁੱਧਵਾਰ ਵੀਰਵਾਰ ਸ਼ੁੱਕਰਵਾਰ ਸ਼ਨਿੱਚਰਵਾਰ', 'ਜਨਵਰੀ ਫ਼ਰਵਰੀ ਮਾਰਚ ਅਪ੍ਰੈਲ ਮਈ ਜੂਨ ਜੁਲਾਈ ਅਗਸਤ ਸਤੰਬਰ ਅਕਤੂਬਰ ਨਵੰਬਰ ਦਸੰਬਰ'],
};
const ours = (lang, which, n) => OURS[lang.slice(0, 2)]?.[which].split(' ')[n];
// The three that are written out are the days of the page, see asCalled in log.js
/** 6 January */
export const shortDay = (at, lang = 'en-IN') => dayAndMonth(asCalled(at), lang);
const dayAndMonth = (date, lang) => { const month = ours(lang, 1, date.getMonth()); return month ? `${date.getDate()} ${month}` : date.toLocaleDateString(lang, { day: 'numeric', month: 'long', numberingSystem: 'latn' }); };
/** Tuesday, 6 January */
export const longDay = (at, lang = 'en-IN') => { const date = asCalled(at), day = ours(lang, 0, date.getDay()); return day ? `${day}, ${dayAndMonth(date, lang)}` : date.toLocaleDateString(lang, { weekday: 'long', day: 'numeric', month: 'long', numberingSystem: 'latn' }); };

/** Tue, as short as the language has it. In the two that we write ourselves it is what stands before the word for day, and Saturday has a short name of its own in Punjabi. */
export const weekDay = (date, lang = 'en-IN') => ours(lang, 0, date.getDay())?.replace(/(ਵਾਰ|ବାର)$/, '').replace('ਸ਼ਨਿੱਚਰ', 'ਸ਼ਨੀ') || date.toLocaleDateString(lang, { weekday: 'short' });
/** Yesterday, today, tomorrow: -1, 0, 1. Chrome says that it can write them in Punjabi, and then it writes them in English. */
const NEAR = { or: ['ଗତକାଲି', 'ଆଜି', 'କାଲି'], pa: ['ਕੱਲ੍ਹ', 'ਅੱਜ', 'ਕੱਲ੍ਹ'] };
export const near = (days, lang = 'en-IN') => NEAR[lang.slice(0, 2)]?.[days + 1] || new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }).format(days, 'day').replace(/^./, (c) => c.toUpperCase());
/** What a day is called on a button: today, tomorrow or Tue. What the calendar says is what counts, also at half past midnight. narrow: there is no room for tomorrow */
export function dayName(at, lang, narrow, now = Date.now()) {
  const noon = (t) => new Date(t).setHours(12, 0, 0, 0), days = Math.round((noon(at) - noon(now)) / 864e5);
  return days === 0 || (days === 1 && !narrow) ? near(days, lang) : weekDay(asCalled(at), lang);
}
/** Tue, 6 Jan, for the logbook. The two that Chrome does not know are written out. */
export const dayInShort = (at, lang = 'en-IN') => (ours(lang, 0, 0) ? longDay(at, lang) : asCalled(at).toLocaleDateString(lang === 'en-IN' ? undefined : lang, { weekday: 'short', day: 'numeric', month: 'short', numberingSystem: 'latn' }));

// where these airports really are, in degrees north and east, and on which side their three letters fit
const PLACES = { DEL: [28.57, 77.1, 0, -9], LKO: [26.76, 80.88, 0, -9], JAI: [26.82, 75.8, -1, 4], BDQ: [22.33, 73.22, -1, 4], BOM: [19.09, 72.87, 0, 18], BLR: [13.2, 77.71, 1, 4], COK: [10.15, 76.4, -1, 4], IXM: [9.83, 78.09, 1, 4] };
const [W, H] = [172, 262];
const spot = (code) => { const [n, e] = PLACES[code]; return [36 + (e - 72.87) * 13.4 * 0.94, 22 + (28.57 - n) * 11.9]; };

/** The way there bends to one side, the way home to the other, and the third time you know the way. */
function curve(from, to, n) {
  const [x0, y0] = spot(from);
  const [x1, y1] = spot(to);
  const bend = [0, 0.13, 0.13, -0.02][n]; // the way home starts at the other end, so the same bend goes to the other side
  const mx = (x0 + x1) / 2 - (y1 - y0) * bend;
  const my = (y0 + y1) / 2 + (x1 - x0) * bend;
  return Array.from({ length: 41 }, (_, i) => { const t = i / 40; return [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1]; });
}

function drawMap(canvas, flights, tonight) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  const pen = new Pen(c);
  pen.begin(0.02, 6);
  const now = (f) => tonight && f.who === tonight.id && f.n === tonight.n;
  for (const f of [...flights].sort((a, b) => a.flown - b.flown || now(a) - now(b))) { // tonight on top
    const { from, to } = flight(f.who, f.n);
    const way = curve(from[0], to[0], f.n);
    if (!f.flown) { for (let i = 2; i < 40; i += 3) pen.dot(...way[i], 0.8, 'rgba(120,104,78,.55)'); continue; }
    pen.line(way, now(f) ? 3.4 : 2.2, { raw: true, amp: 0.4, taper: 0.3, color: now(f) ? '#b63a26' : '#2f5673' });
  }
  c.font = '700 11px "B612 Mono", monospace';
  for (const [code, [, , side, dy]] of Object.entries(PLACES)) {
    const [x, y] = spot(code);
    pen.dot(x, y, 3.4);
    c.textAlign = ['right', 'center', 'left'][side + 1];
    c.fillStyle = '#17130f';
    c.fillText(code, x + side * 8, y + dy);
  }
}

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

/** The map, and next to it everybody with their three flights. tonight is the flight you just took, if there is one. */
export function nightsBlock(log, tonight, page = {}) {
  const { name = (id) => CAST[id].name } = page;
  const flights = twelve(log);
  const canvas = el('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const people = el('ol', {}, ...CAST_IDS.map((id) => {
    const mine = flights.filter((f) => f.who === id);
    const done = mine.filter((f) => f.flown).length;
    const boxes = el('span', { className: 'boxes' }, ...mine.map((f) => el('i', { textContent: f.n, className: tonight && f.who === tonight.id && f.n === tonight.n ? 'flown now' : f.flown ? 'flown' : '' })));
    boxes.setAttribute('aria-hidden', 'true');
    const { from, to } = flight(id, 1);
    return el('li', {}, el('b', { className: 'hand', textContent: name(id) }), el('small', { textContent: `${from[1]}, ${to[1]}` }), boxes, el('span', { className: 'vh', textContent: `${done} of ${FLIGHTS} flown` }));
  }));
  document.fonts.load('700 11px "B612 Mono"').finally(() => drawMap(canvas, flights, tonight));
  return el('div', { className: 'nights' }, canvas, people, el('p', { textContent: arcWords(log, Date.now(), page) }));
}
