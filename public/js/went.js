// Your workouts as a row of small boxes: done, skipped, still to come, and the ones nobody knows about. What you tell a passenger fills them in, and so does your finger.
import { tick, workouts } from './log.js';
import { dayName } from './nights.js';
import { clock, onThatDay, pageLang, words } from './tongue.js';
import { cap } from './state.js';

const BOX = 'M3.6 5.4C8.5 4.4 15 4.7 20 5.2C20.7 10 20.5 15.6 19.9 20.4C14.7 21.2 9 21 4 20.4C3.2 15.4 3.1 10.2 3.6 5.4Z';
const KINDS = { // the way it is drawn, and how a screen reader calls it
  yes: ['M7 12.6C8.6 14.1 9.8 15.6 10.9 17.4C13.3 11.6 16.9 6.4 22.4 2', 'went_yes', 'done'],
  no: ['M7.8 9.2C10.7 11.7 13.6 14.4 16.4 17M16.2 9C13.5 11.7 10.6 14.4 7.6 16.8', 'went_no', 'skipped'],
  open: ['M9.3 10.4C9.7 7.6 14.8 7.7 14.7 10.6C14.6 12.6 12 12.8 11.9 15M11.9 17.6L12 17.9', 'went_open', 'nobody knows yet'],
  ahead: ['', 'went_ahead', 'still to come'],
};
const kind = ({ went, ahead }) => (went === undefined ? (ahead ? 'ahead' : 'open') : went ? 'yes' : 'no');

const svg = (tag, props, ...kids) => { const n = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(props)) n.setAttribute(k, v); n.append(...kids); return n; };
const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

/** An empty box, or one with a sign in it. */
export const drawnBox = (is) => svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': true }, svg('path', { d: BOX }), svg('path', { d: is ? KINDS[is][0] : '', class: 'sign' }));

/** One box. again: when you may tick it yourself, it draws everything once more. */
function box(w, name, again) {
  const is = kind(w), [, key, english] = KINDS[is];
  const label = `${onThatDay(w)}: ${words(key) || english}`;
  const drawn = [drawnBox(is), el('span', { textContent: name })];
  if (!again || !w.open || w.ahead) { const n = el('span', { className: 'mark', title: label }, ...drawn); n.append(el('span', { className: 'vh', textContent: `, ${words(key) || english}` })); return n; }
  const b = el('button', { type: 'button', className: 'mark', title: label, onclick: () => { const went = w.went !== true; tick(w.at, went); again({ ...w, went }); } }, ...drawn);
  b.setAttribute('aria-label', label);
  return b;
}

const day = (w) => dayName(w.at, pageLang(), true);
/** The day is enough, except when two of them stand on it. After midnight "today" is this night and the evening that comes. */
const name = (w, all) => `${day(w)}${w.hour && all.some((x) => x !== w && Math.abs(x.at - w.at) < 864e5 && day(x) === day(w)) ? `, ${clock(w.at)}` : ''}`;
/** The last one that nobody knows about. One word is enough for that, and here are the two that there are. */
const tell = (w, again) => el('li', { className: 'tell' }, ...[[true, 'yes'], [false, 'no']].map(([went, is]) => {
  const [, key, english] = KINDS[is], it = cap(words(key) || english);
  const b = el('button', { type: 'button', onclick: () => { tick(w.at, went); again({ ...w, went }); } }, drawnBox(is), el('span', { textContent: it }));
  b.setAttribute('aria-label', `${onThatDay(w)}: ${it}`);
  return b;
}));

/** The last few of them and the one that comes next, in one row. It is not there before there is something to look back on.
 *  worked: you come straight from one. change: called with the one that you have ticked, and only then can they be ticked. */
export function boxes(list, { worked = false, most = 6, change } = {}) {
  const all = workouts(Date.now(), worked).slice(-most);
  list.hidden = !all.some((w) => !w.ahead);
  if (list.hidden) { list.replaceChildren(); return; }
  const again = change && ((w) => { const i = [...list.querySelectorAll('button')].indexOf(document.activeElement); boxes(list, { worked, most, change }); list.querySelectorAll('button')[i]?.focus({ preventScroll: true }); change(w); });
  list.lang = pageLang();
  list.setAttribute('aria-label', words('workouts') || 'Your workouts');
  const open = again && all.findLast((w) => w.open && !w.ahead && w.went === undefined);
  list.replaceChildren(...all.flatMap((w) => [el('li', {}, box(w, name(w, all), again)), ...(w === open ? [tell(w, again)] : [])]));
}

/** All of them, the last one first, with what you said about it and what you did there. For the logbook. did: a plan in short, see plan.js */
export function wentList(again, did) {
  const all = workouts().reverse();
  if (!all.length) return '';
  const row = (w) => el('li', {}, box(w, onThatDay(w), again), w.said ? el('span', { className: 'hand', textContent: `\u201c${w.said}\u201d` }) : '', w.list?.done.length ? el('small', { textContent: did(w.list) }) : '');
  return el('section', { className: 'workouts' }, el('h3', { className: 'tiny', textContent: words('workouts') || 'Your workouts' }), el('ol', { className: 'went' }, ...all.slice(0, 40).map(row)));
}
