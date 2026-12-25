// The logbook: every flight you have taken, with the line you left for yourself. It never leaves this browser.
import { CAST, flight } from './cast.js';
import { readLog, km, nights, clearLog } from './log.js';

const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null)); return n; };
const day = (at) => new Date(at).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

function row(f) {
  const known = Object.hasOwn(CAST, f.who);
  const t = known ? flight(f.who, Math.min(3, Math.max(1, f.n || 1))) : null;
  const facts = [`${km(f.seconds)} km`];
  if (f.listened) facts.push('listened');
  else if (f.start && f.end) facts.push(`pace ${Math.round(f.start)} to ${Math.round(f.end)}`);
  return el('li', {},
    el('div', { className: 'when' }, el('b', { textContent: day(f.at) }), el('span', { textContent: t ? `${t.from[0]} to ${t.to[0]}` : '' })),
    el('div', { className: 'what' },
      el('p', { textContent: known ? `${CAST[f.who].name}${f.asleep ? ', asleep on landing' : ', only resting'}` : 'A flight' }),
      f.note ? el('p', { className: 'hand', textContent: f.note }) : null,
      el('small', { textContent: facts.join(', ') })),
  );
}

export function openLogbook(dialog) {
  const log = readLog();
  const total = log.reduce((a, f) => a + (f.seconds || 0), 0);
  const list = el('ol', { className: 'log' }, ...log.slice().reverse().map(row));
  const wipe = el('button', { type: 'button', className: 'link', textContent: 'Tear up the logbook' });
  wipe.onclick = () => {
    if (wipe.dataset.sure) { clearLog(); dialog.close(); dialog.dispatchEvent(new Event('wiped')); return; }
    wipe.dataset.sure = 1;
    wipe.textContent = 'Really? Press again to tear it up';
  };
  dialog.querySelector('.inside').replaceChildren(
    el('h2', { className: 'hand', textContent: 'Your logbook' }),
    log.length
      ? el('p', { textContent: `${nights(log)} ${nights(log) === 1 ? 'night' : 'nights'}, ${Math.round(total / 60)} minutes of slow breathing, ${km(total)} km.` })
      : el('p', { textContent: 'Nothing here yet. Your first flight will be the first line.' }),
    log.length ? list : '',
    el('p', { className: 'fine' }, 'This is kept in your browser and nowhere else. ', log.length ? wipe : ''),
  );
  dialog.showModal();
}
