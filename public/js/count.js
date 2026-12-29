// Counts flights, not people. When somebody takes off, breathes along for the first time, has taken three breaths, is half way
// there, is asked something, answers, hears what comes back, says nothing and hears a line about it, keeps their hands still so that the story goes on by itself, lands, has only watched until then, picks a
// scribble, takes the next workout into a calendar, listens to the question that waits for them, gets a flight plan or ticks the last box of it, picks up the telephone before a workout or listens until the goodbye, opens the evening that is made up or has a look at their own, or comes back on another night, a tiny file is fetched, and the host knows how often it was asked for. That is how
// we learn where people stop, and whether it does them any good. No cookies, no ids, and nothing about you or what you said.
import { pretending } from './log.js';

export const COUNTED = [
  'takeoff', 'pressed', 'breathing', 'halfway', 'asked', 'answered', 'heard', 'noticed', 'carried', 'landed', 'watched', 'another-night',
  'three', 'landed-three', // only three breaths
  'takeoff-worked', 'landed-worked', // straight from a workout
  'dubbed', // in another language than their own
  'takeoff-belly', 'belly-found', 'belly-lost', 'landed-belly',
  'felt-tight', 'felt-same', 'felt-loose', 'felt-easy',
  'booked', // the next workout, into a calendar
  'rehearsed', // how they are going to ask about it
  'sample', // the evening that is made up, see sample.js
  'looked', // that evening with your own next workout, see thatEvening in log.js
  'plan', 'plan-again', 'plan-came', 'plan-done', // a flight plan was written, the last one was wanted once more, one has come from another screen, and every box of one was ticked
  'ring', 'ring-done', // somebody has picked up the telephone, and has heard it to the end
  'bell', 'bell-try', 'bell-tap', // it may ring although the page is closed, it was tried out, and somebody has come because of it
];

export function count(what) {
  if (navigator.webdriver || pretending()) return; // our own tests are not passengers, and a made up evening is not an evening
  try { fetch(`/count/${what}.txt`, { cache: 'no-store', keepalive: true }).catch(() => {}); } catch {}
}
