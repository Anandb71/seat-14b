// The logbook: every flight you have taken, with the line you left for yourself.
import { CAST, FLIGHTS, flight } from './cast.js';
import { clearLog, count, km, minutes, nights, paceWords, readLog } from './log.js';
import { FELT } from './felt.js';
import { nightsBlock } from './nights.js';
import { polaroid } from './print.js';

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null)); return n; };
const day = (at) => new Date(at).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

function row(f) {
  const known = Object.hasOwn(CAST, f.who);
  const t = known ? flight(f.who, Math.min(FLIGHTS, Math.max(1, Math.trunc(f.n) || 1))) : null;
  const pace = paceWords(f.start, f.end);
  if (f.short) return el('li', {},
    el('div', { className: 'when' }, el('b', { textContent: day(f.at) })),
    el('div', { className: 'what' }, el('p', { textContent: `${known ? CAST[f.who].name : 'Somebody'}, only a few breaths` }), FELT[f.felt] ? el('small', { textContent: `you felt ${FELT[f.felt].word}` }) : null),
  );
  const facts = [`${km(f.seconds)} km`, f.alone ? 'you only watched' : f.listened ? 'listened' : pace && `pace ${pace}`, f.belly && 'phone on your belly', f.winded && 'after a workout', FELT[f.felt] && `you felt ${FELT[f.felt].word}`].filter(Boolean);
  return el('li', {},
    el('div', { className: 'when' }, el('b', { textContent: day(f.at) }), el('span', { textContent: t ? `${t.from[0]} to ${t.to[0]}` : '' })),
    el('div', { className: 'what' },
      el('p', { textContent: known ? `${CAST[f.who].name}${f.asleep ? ', asleep on landing' : ', only resting'}` : 'A flight' }),
      f.note ? el('p', { className: 'hand', textContent: f.note }) : null,
      el('small', { textContent: facts.join(', ') })),
    /^data:image\/jpeg;base64,/.test(f.print) ? polaroid(f.print, typeof f.title === 'string' ? f.title : '') : null,
  );
}

function sum(log) {
  const told = log.filter((f) => FELT[f.felt]);
  const looser = told.filter((f) => FELT[f.felt].looser).length;
  return `${count(nights(log), 'night', 'nights')}, ${count(minutes(log), 'minute', 'minutes')} of breathing.${told.length ? ` You felt calmer after ${looser} of the ${told.length} you marked.` : ''}`;
}

export function openLogbook(dialog) {
  const log = readLog();
  const wipe = el('button', { type: 'button', className: 'link', textContent: 'Tear up the logbook' });
  wipe.onclick = () => {
    if (wipe.dataset.sure) { clearLog(); dialog.close(); dialog.dispatchEvent(new Event('wiped')); return; }
    wipe.dataset.sure = 1;
    wipe.textContent = 'Really? Press again to tear it up';
  };
  dialog.querySelector('.inside').replaceChildren(
    el('h2', { className: 'hand', textContent: 'Your logbook' }),
    el('p', { textContent: log.length ? sum(log) : 'Nothing here yet. Your first flight will be the first line.' }),
    nightsBlock(log),
    log.length ? el('ol', { className: 'log' }, ...log.slice().reverse().map(row)) : '',
    el('p', { className: 'fine' }, 'This is kept in your browser. Of a photo that is the drawing and one sentence about what is on it, never the photo. Your last answer to each passenger is sent out again on your next flight, so that they can remember it. The lines you write here are not. ', log.length ? wipe : ''),
  );
  dialog.showModal();
}
