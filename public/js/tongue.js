// The language everybody speaks tonight, and how its words get onto the page: theirs first, the English small below.
import { TONGUES, knows, learn, onPage } from './cast.js';
import { keepWords } from './pack.js';
import { state } from './state.js';

const KEY = 'seat14b.tongue';
const has = (t) => Object.hasOwn(TONGUES, t);

/** For the lang attribute. Sarvam calls Odia od, the rest of the world calls it or. */
export const tag = (lang) => lang.replace(/^od/, 'or');

/** What you picked last time. Otherwise the language of your phone, because whoever reads Bengali should not have to begin in English. */
export function usual() {
  const asked = new URLSearchParams(location.search).get('speak'); // a link like /?speak=bn, to show it to somebody
  if (has(asked)) return asked;
  let kept = null;
  try { kept = localStorage.getItem(KEY); } catch {}
  if (kept !== null) return has(kept) ? kept : '';
  const phone = (navigator.language || '').slice(0, 2).toLowerCase();
  return has(phone) && phone !== 'en' ? phone : ''; // half of India has its phone in English, and that says nothing about the voice they would like to hear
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
  if (keep) try { localStorage.setItem(KEY, tongue); } catch {}
}

const make = (tag_, text, lang) => { const x = document.createElement(tag_); x.textContent = text; if (lang) x.lang = lang; return x; };

const sentences = (t) => t.match(/[^.!?।]+[.!?।]+\s*/g) || [t];
/** The note on the ticket ends with what you do tonight. Everything before that is their story. */
export const yours = (note) => sentences(note).at(-1).trim();
export const theirs = (note) => sentences(note).slice(0, -1).join('').trim();

/** The words for a place on the page: in the chosen language with the English under it, or only the English. numbers: { a, b }. part: takes a piece of both */
export function put(el, key, english, numbers = {}, part = (x) => x) {
  const words = part(onPage(state.tongue, key).replace(/\{(\w)\}/g, (_, k) => numbers[k]));
  english = part(english);
  if (!words) { el.replaceChildren(english); return english; }
  const main = make('span', words, tag(TONGUES[state.tongue].lang));
  main.className = 'theirs';
  el.replaceChildren(main, make('small', english, 'en'));
  return words;
}

/** The same as html, for the hints. keys may be a few of them with a space in between. english may contain markup, and it is always ours. */
export function both(keys, english) {
  const words = keys.split(' ').map((k) => onPage(state.tongue, k));
  return words.every(Boolean) ? `<span class="theirs" lang="${tag(TONGUES[state.tongue].lang)}">${words.join(' ')}</span><small lang="en">${english}</small>` : english;
}
