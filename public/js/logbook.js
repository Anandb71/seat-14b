// The logbook: every flight you have taken, with the line you left for yourself.
import { CAST, FLIGHTS, flight } from './cast.js';
import { calmAfter, clearLog, count, km, minutes, nights, paces, paceWords, readLog, workouts } from './log.js';
import { FELT } from './felt.js';
import { dayInShort, nightsBlock } from './nights.js';
import { grown, inShort } from './plan.js';
import { polaroid } from './print.js';
import { nameOf, onThatDay, pageLang, word, words } from './tongue.js';
import { wentList } from './went.js';

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null)); return n; };
const say = (tag, key, english, props = {}) => { const n = el(tag, props); word(n, key, english); return n; };
const day = (at) => dayInShort(at, pageLang());
const text = (x) => (typeof x === 'string' ? x : '');

/** What you told them that evening. A photo has its picture next to it. */
const told = (f) => [f.also, ...(Array.isArray(f.more) ? f.more : []), [f.said, f.round]].filter(Array.isArray).sort((a, b) => a[1] - b[1]).map(([x]) => text(x)).filter((x) => x && !x.startsWith('('));

/** After how many seconds your breath was slow again, workout by workout. The same number that is on the card and on the ticket. */
const recovery = (log) => log.filter((f) => f.winded).map((f) => calmAfter(f.beats)).filter(Boolean).slice(-7);

function row(f) {
  const known = Object.hasOwn(CAST, f.who);
  const t = known ? flight(f.who, Math.min(FLIGHTS, Math.max(1, Math.trunc(f.n) || 1))) : null;
  const pace = paceWords(f.start, f.end);
  const ours = Boolean(words('log'));
  const [calm] = recovery([f]);
  const mood = FELT[f.felt] && (ours ? words(`felt_${f.felt}`) : `you felt ${FELT[f.felt].word}`);
  if (f.short) return el('li', {},
    el('div', { className: 'when' }, el('b', { textContent: day(f.at) })),
    el('div', { className: 'what' }, el('p', { textContent: `${known ? nameOf(f.who) : 'Somebody'}, ${ours ? words('three') : 'only a few breaths'}` }), mood ? el('small', { textContent: mood }) : null),
  );
  const facts = ours
    ? [`${km(f.seconds)} km`, pace && !f.alone && !f.listened && [...new Set(paces(f.start, f.end))].join(' → '), calm && words('under', { a: calm }).replace(/[.।]\s*$/, ''), mood]
    : [`${km(f.seconds)} km`, f.alone ? 'you only watched' : f.listened ? 'listened' : pace && `pace ${pace}`, f.belly && 'phone on your belly', f.winded && 'after a workout', calm && `below twelve after ${calm} seconds`, mood];
  return el('li', {},
    el('div', { className: 'when' }, el('b', { textContent: day(f.at) }), el('span', { textContent: t ? `${t.from[0]} to ${t.to[0]}` : '' })),
    el('div', { className: 'what' },
      el('p', { textContent: !known ? 'A flight' : ours ? words(`${f.who}.${f.asleep ? 'asleep' : 'resting'}`) : `${CAST[f.who].name}${f.asleep ? ', asleep on landing' : ', only resting'}` }),
      ...told(f).map((x) => el('p', { className: 'hand', textContent: `${words('you') || 'You'}: ${x}` })),
      Number.isFinite(f.plan?.at) ? el('small', { className: 'plan', textContent: `${words('workout') || 'Next workout'}: ${onThatDay(f.plan)}` }) : null,
      f.note ? el('p', { className: 'hand', textContent: f.note }) : null,
      el('small', { textContent: facts.filter(Boolean).join(', ') })),
    /^data:image\/jpeg;base64,/.test(f.print) ? polaroid(f.print, text(f.title)) : null,
  );
}

function sum(log) {
  const m = minutes(log);
  if (words('log')) return `${words(m === 1 && words('minute') ? 'minute' : 'minutes', { a: m })}, ${words('flown')}: ${nights(log)}`;
  const marked = log.filter((f) => FELT[f.felt]);
  const looser = marked.filter((f) => FELT[f.felt].looser).length;
  return `${count(nights(log), 'night', 'nights')}, ${count(minutes(log), 'minute', 'minutes')} of breathing.${marked.length ? ` You felt calmer after ${looser} of the ${marked.length} you marked.` : ''}`;
}

/** The boxes at the top. One that you tick is drawn anew, and the rest of the page stays where it is. */
function workoutsBlock() {
  const block = wentList(() => { const i = [...block.querySelectorAll('button')].indexOf(document.activeElement), now = workoutsBlock(); block.replaceWith(now); now.querySelectorAll('button')[i]?.focus({ preventScroll: true }); }, (list) => inShort(list, true));
  const more = block && grown();
  if (more?.length) block.append(say('h3', 'grown', 'Since your first plan', { className: 'tiny' }), el('p', { className: 'grown' }, ...more.map((x) => el('span', { textContent: x }))));
  return block;
}

export function openLogbook(dialog) {
  const log = readLog(), done = workouts().length > 0;
  const soon = recovery(log);
  const wipe = say('button', 'tear', 'Tear up the logbook', { type: 'button', className: 'link' });
  wipe.onclick = () => {
    if (wipe.dataset.sure) { clearLog(); dialog.close(); dialog.dispatchEvent(new Event('wiped')); return; }
    wipe.dataset.sure = 1;
    word(wipe, 'tear_sure', 'Really? Press again to tear it up');
  };
  const fine = say('span', 'log_fine', 'This is kept in your browser. Of a photo that is the drawing and one sentence about what is on it, never the photo. Your last answers to each passenger are sent out again on your next flight, so that they can remember them. The lines you write here are not.');
  const inside = dialog.querySelector('.inside');
  inside.lang = pageLang();
  inside.replaceChildren(
    say('h2', 'log', 'Your logbook', { className: 'hand' }),
    workoutsBlock(),
    log.length || !done ? el('p', { textContent: log.length ? sum(log) : 'Nothing here yet. Your first flight will be the first line.' }) : '',
    soon.length > 1 ? el('p', { className: 'soon', textContent: words('under', { a: soon.join(', ') }) || `After a workout your breath was below twelve a minute after ${soon.slice(0, -1).join(', ')} and then ${soon.at(-1)} seconds.` }) : '',
    nightsBlock(log, undefined, { words, name: nameOf, lang: pageLang() }),
    log.length ? el('ol', { className: 'log' }, ...log.slice().reverse().map(row)) : '',
    el('p', { className: 'fine' }, fine, ' ', log.length || done ? wipe : ''),
  );
  dialog.showModal();
}
