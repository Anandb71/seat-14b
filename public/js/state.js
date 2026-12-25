// What the parts of the app share, and nothing else.

export const $ = (id) => document.getElementById(id);
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const state = {
  who: null,
  n: 1, // which of the three flights with this passenger
  tonight: null, // flight(who, n): their lines, your replies, the route
  screen: 'ticket',
  flightNo: 0, // goes up with every boarding and every leaving, so late answers know they are late
  director: null,
  cabin: null,
  clock: 0, // seconds, and it stops while the tab is hidden
  files: new Map(), // clip name to promise of bytes, fetched while the ticket is being read
  manifest: {},
  long: false,
  sound: true,
  words: true,
  calls: [], // what the flight recorder shows
  said: null, // your answer tonight
  answered: null, // the line you really heard back
  reply: null,
  sum: null,
};

export const view = { fear: 0.9, breath: 0, theirs: 0, mine: 0, sleep: 0, talk: 0, blink: 0, flash: 0, dawn: 0, look: [0.4, 0], lookTo: [0.4, 0], shake: 0.25, sign: true, t: 0, ease: 0, grin: 0, show: 0, droop: 0, droopUntil: 0 };

export const now = () => state.clock;
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Do something later, unless this flight is over by then. */
export function later(fn, ms) {
  const mine = state.flightNo;
  return setTimeout(() => { if (mine === state.flightNo) fn(); }, ms);
}

export function show(screen) {
  state.screen = screen;
  document.body.dataset.screen = screen;
  $('ticket').hidden = screen !== 'ticket';
  $('flight').hidden = screen !== 'flight';
  $('landed').hidden = screen !== 'landed';
  $('controls').hidden = screen !== 'flight';
  scrollTo(0, 0);
  requestAnimationFrame(() => document.dispatchEvent(new Event('screen')));
}

export const post = (path, body) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
