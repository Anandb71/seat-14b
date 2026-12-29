// The language everybody speaks tonight, and how its words get onto the page: theirs first, the English small below.
import { CAST, TONGUES, knows, learn, moveIn, onPage } from './cast.js';
import { asCalled, evening, everyWeek } from './log.js';
import { MOVES } from './moves.js';
import { longDay, near, weekDay } from './nights.js';
import { keepWords } from './pack.js';
import { state } from './state.js';

const KEY = 'seat14b.tongue';
const has = (t) => Object.hasOwn(TONGUES, t);

/** The name of a model stays on one line. */
export const whole = (name = '') => name.replace(/ /g, '\u00a0');

/** For the lang attribute. Sarvam calls Odia od, the rest of the world calls it or. */
export const tag = (lang) => lang.replace(/^od/, 'or');

/** The language of your phone, if it is one of these. Half of India has its phone in English, and that says nothing about the voice they would like to hear. */
export const phone = () => { const p = (navigator.language || '').slice(0, 2).toLowerCase(); return has(p) && p !== 'en' ? p : ''; };

/** What you picked last time. Otherwise the language of your phone, because whoever reads Bengali should not have to begin in English. */
export function usual() {
  const asked = new URLSearchParams(location.search).get('speak'); // a link like /?speak=bn, to show it to somebody
  if (has(asked)) return asked;
  let kept = null;
  try { kept = localStorage.getItem(KEY); } catch {}
  if (kept !== null) return has(kept) ? kept : '';
  return phone();
}

/** Fetches the words of a dub, once. Throws when they do not arrive. */
export async function fetchWords(tongue) {
  if (!tongue || knows(tongue)) return;
  learn(tongue, (await import(`./cast/tongues/${tongue}.js`)).default);
  keepWords(`/js/cast/tongues/${tongue}.js`);
}

/** From now on everybody speaks this. '' is each in their own language. */
export function speak(tongue, { keep = false } = {}) {
  state.tongue = tongue;
  if (!keep) return;
  try { localStorage.setItem(KEY, tongue); } catch {}
  const q = new URLSearchParams(location.search); // what you pick yourself counts more than the link that you came with
  if (q.has('speak')) { q.delete('speak'); history.replaceState(history.state, '', `${location.pathname}${String(q) && `?${q}`}${location.hash}`); }
}

const make = (tag_, text, lang) => { const x = document.createElement(tag_); x.textContent = text; if (lang) x.lang = lang; return x; };

const sentences = (t) => t.match(/[^.!?।]+[.!?।]+\s*/g) || [t];
/** The note on the ticket ends with what you do tonight. Everything before that is their story. */
export const yours = (note) => sentences(note).at(-1).trim();
export const theirs = (note) => sentences(note).slice(0, -1).join('').trim();
/** And it begins with what is new since last time. */
export const news = (note) => sentences(note)[0].trim();

const fill = (text, numbers) => String(text ?? '').replace(/\{(\w)\}/g, (_, k) => numbers[k] ?? '');
/** The language of the page, for the lang attribute and for dates. */
export const pageLang = () => (TONGUES[state.tongue] ? tag(TONGUES[state.tongue].lang) : 'en-IN');
/** The words for a place on the page in the chosen language, or nothing when that is English. numbers: { a, b, c } */
export const words = (key, numbers = {}) => fill(onPage(state.tongue, key), numbers);
/** 10:00 pm, and in the other ten languages the time of day comes first, the way people say it. Our own words for it, because no browser gets all of them right. */
export function clock(at, english = !words('cal')) {
  const d = new Date(at), parts = english ? [] : words('dayparts').split(', ').map((x) => [parseInt(x, 10), x.slice(x.indexOf(' ') + 1)]);
  const [, part] = parts.findLast(([from]) => from <= d.getHours()) || parts.at(-1) || []; // long after midnight it is still the night
  return part ? `${part} ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}` : d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: english });
}
/** The same on a small button, without the zeros of a whole hour. */
export const hourOf = (at) => clock(at).replace(/:00(?= |$)/, '');
/** The day of your next workout, and the hour if you named one. */
export const onThatDay = ({ at, hour }) => `${words('cal') ? longDay(at, pageLang()) : asCalled(at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}${hour ? `, ${clock(at)}` : ''}`;
/** The seven days as chips and in lists, from Monday on. 0 is a Sunday */
export const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0];
export const nameOfDay = (d) => weekDay(new Date(2026, 1, 1 + d), pageLang()).replace(/\.$/, ''); // seven of them stand in one row on a phone, so without the dot
/** The address of this page in your language, for a calendar, a link or a square. */
export const home = () => `${location.origin}/${state.tongue ? `?speak=${state.tongue}` : ''}`;
/** The days on which you always go. "Every week: Tue, Fri, 6:00 pm", or nothing. Without the hour as long as you have named none. */
export function fixedDays() {
  const w = everyWeek();
  return w ? `${words('weekly') || 'Every week'}: ${WEEKDAYS.filter((d) => w.days.includes(d)).map(nameOfDay).join(', ')}${w.h == null ? '' : `, ${clock(new Date().setHours(w.h, w.m, 0, 0))}`}` : '';
}
/** What a sentence ends with. Four of the languages write a danda. */
export const stop = () => (['hi', 'bn', 'pa', 'or'].includes(state.tongue) ? '।' : '.');
/** A move in a flight plan: [its name, how it is done]. */
export const moveWords = (id) => moveIn(state.tongue, id) || [MOVES[id].name, MOVES[id].how];
/** Somebody's name, in the letters of the page. */
export const nameOf = (id) => words(`${id}.name`) || CAST[id].name;

/** Your workout is over, and somebody wants to know how it went. now: when that is said. [theirs, english] */
export function wants(id, { at, hour }, now = Date.now()) {
  const { they, name } = CAST[id], days = Math.round((evening(now).setHours(12, 0, 0, 0) - evening(at).setHours(12, 0, 0, 0)) / 864e5);
  const when = `${days < 1 ? 'today' : days < 2 ? 'yesterday' : `on ${asCalled(at).toLocaleDateString('en-GB', { weekday: 'long' })}`}${hour ? ` at ${new Date(at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(':00', '')}` : ''}`;
  const day = days < 2 ? `${near(-Math.max(0, days), pageLang())}${hour ? `, ${clock(at)}` : ''}` : onThatDay({ at, hour });
  return [words(`wants_${they}`) && `${day}. ${words(`wants_${they}`, { a: nameOf(id) })}`, `Your workout ${when}: ${name} wants to know how it went.`];
}

/** One language only, for labels, buttons and small print. */
export function word(el, key, english, numbers = {}) {
  const theirs = words(key, numbers);
  el.textContent = theirs || fill(english, numbers);
  el.lang = theirs ? pageLang() : 'en';
  return el.textContent;
}

const born = new WeakMap(); // the English that the page came with
const PHONES = /\b(14416|1098|181|112)\b/g;
/** Everything on the page that never changes except for its language: <p data-w="key" data-a="...">. A number to call can be tapped in every language. */
export function dress() {
  for (const el of document.querySelectorAll('[data-w]')) {
    const field = el.tagName === 'INPUT';
    if (!born.has(el)) born.set(el, field ? el.placeholder : el.innerHTML);
    const theirs = words(el.dataset.w, { a: el.dataset.a, b: el.dataset.b });
    if (field) el.placeholder = theirs || born.get(el);
    else el.innerHTML = !theirs ? born.get(el) : el.matches('a, button') ? theirs : theirs.replace(PHONES, '<a href="tel:$1">$1</a>');
    el.lang = theirs ? pageLang() : 'en';
  }
}

/** A sentence in the chosen language with the English under it, or only the English. part: takes a piece of both */
export function put(el, key, english, numbers = {}, part = (x) => x) {
  return pair(el, part(words(key, numbers)), part(english));
}

/** The same with words that are already put together. */
export function pair(el, theirs, english) {
  if (!theirs) { el.replaceChildren(english); return english; }
  const main = make('span', theirs, pageLang());
  main.className = 'theirs';
  el.replaceChildren(main, make('small', english, 'en'));
  return theirs;
}

/** The same as html, for the hints. keys may be a few of them with a space in between. *this* is what your hand does. english may contain markup, and it is always ours. */
export function both(keys, english, shape = (x) => x) {
  const all = keys.split(' ').map((k) => words(k));
  return all.every(Boolean) ? `<span class="theirs" lang="${pageLang()}">${shape(all.join(' ').replace(/\*([^*]+)\*/g, '<b>$1</b>'))}</span><small lang="en">${shape(english)}</small>` : shape(english);
}
