// What the parts of the app share, and nothing else.

export const $ = (id) => document.getElementById(id);
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const state = {
  who: null,
  n: 1, // which of the three flights with this passenger
  tongue: '', // the language everybody speaks, or '' for each in their own
  tonight: null, // flight(who, n, tongue): their lines, your replies, the route
  screen: 'ticket',
  held: false, // the help card is open in the middle of a flight. The clock stands still, and nobody says anything
  flightNo: 0, // goes up with every boarding and every leaving, so late answers know they are late
  director: null,
  cabin: null,
  feel: null, // the phone on your belly, see tilt.js
  lying: false, // you lay down for this flight, so you will for the next one
  files: new Map(), // clip name to promise of bytes, fetched while the ticket is being read
  manifest: {},
  long: false,
  short: false, // only three breaths
  winded: false, // you come from a workout
  begun: false, // you took three breaths with them first, so nobody has to explain anything again
  deaf: false, // there is no microphone here, or this page may not use it
  bare: [], // what this copy of the app has no key for, see api/bell.js. On the site that is nothing
  sound: true,
  words: true,
  calls: [], // what the flight recorder shows
  said: null, // your last answer tonight, the one they will remember
  talk: [], // both exchanges, for the stub: { you, them, keep }
  answered: null, // the line you really heard back
  recalled: null, // the line with which they remembered you, once you have heard it
  ticked: null, // the workout that you have just ticked on the ticket, and what they say to it: { who, went, line }
  went: undefined, // were you at the workout they asked about? undefined: nobody can tell
  choosing: false, // you want another day or hour for your next workout, so all of them are on the card again
  care: false, // something you said sounded heavy, but nobody was sure
  reply: null,
  sum: null,
};

export const view = { fear: 0.9, breath: 0, theirs: 0, mine: 0, sleep: 0, talk: 0, blink: 0, flash: 0, dawn: 0, look: [0.4, 0], lookTo: [0.4, 0], shake: 0.25, sign: true, t: 0, way: 0, ease: 0, grin: 0, jolt: 0, show: 0, rise: 1, droop: 0, droopUntil: 0, lids: 0, yawn: 0, mumble: 0, night: 0, lightUntil: 0, asleep: false };

// The clock of the flight, in seconds. It is the real one, so breaths are timed right even when the picture
// cannot keep up, minus the time you were away: a hidden tab or a closed laptop is not a long breath.
const GAP = 1.5;
let away = 0;
let seen = performance.now() / 1000;
export const now = () => Math.min(performance.now() / 1000, seen + GAP) - away;
/** Call it every frame. Returns the seconds since the last call, and leaves out any time away. */
export function step() {
  const real = performance.now() / 1000;
  const dt = real - seen;
  seen = real;
  if (state.held) { away += dt; return 0; }
  if (dt <= GAP) return dt;
  away += dt - GAP;
  return 0.05;
}

/** Can anybody write you an answer? Not in airplane mode, and not in a copy without a key. Then you pick a line, and they answer with one that is recorded. */
export const online = () => navigator.onLine !== false && !state.bare.includes('answers');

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
  $('way').hidden = screen !== 'flight' || state.short; // three breaths are no journey
  scrollTo(0, 0);
  requestAnimationFrame(() => document.dispatchEvent(new Event('screen')));
}

export const post = (path, body, more) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...more });
