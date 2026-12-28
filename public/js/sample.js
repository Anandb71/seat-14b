// An evening that is made up, for whoever opens /?tomorrow and has no logbook yet. The ticket says so, nothing of it is kept, and no flight of it is counted.
import { evening } from './log.js';

const BEATS = [2, 26, 4, 25, 7, 23, 10, 20.5, 13, 18, 16, 16, 20, 14.5, 25, 13, 30, 11.8, 35, 11, 41, 10, 48, 9.2, 54, 8.6, 62, 8.2, 69, 8]; // a second and a pace, again and again

/** Skipped, done, and today's, which Murugan is going to ask about. */
export function sample(now = Date.now()) {
  const at = (nights, h) => { const d = evening(now); d.setDate(d.getDate() - nights); return d.setHours(h, 0, 0, 0); };
  const six = (nights) => ({ at: at(nights, 18), hour: true });
  const legs = { where: 'gym', minutes: 20, easy: [], moves: [['march', 1, 90], ['squat', 2, 8], ['press', 2, 12], ['heels', 2, 12], ['legsup', 1, 90]], done: ['march', 'squat', 'press', 'heels', 'legsup'], kg: { press: 20 } }; // what was ticked there, see plan.js
  const day = (nights) => new Date(at(nights, 18)).toLocaleDateString('en-GB', { weekday: 'long' });
  const flight = { seconds: 118, breaths: 15, start: 25, end: 8, asleep: true, listened: false, alone: false };
  return [
    { ...flight, at: at(5, 21), who: 'naina', n: 1, start: 13, end: 8, said: `${day(3)} at six`, round: 5, plan: six(3), back: 0 },
    { ...flight, at: at(3, 21), who: 'naina', n: 2, start: 12, end: 8, said: `${day(1)} at six. No excuses.`, round: 5, also: ['The sofa won.', 4], plan: { ...six(1), list: legs }, back: at(3, 18), went: false },
    { ...flight, at: at(1, 21), who: 'murugan', n: 1, beats: BEATS, winded: true, said: 'Tomorrow at six, promise', round: 5, also: ['Leg day. The stairs won.', 3], plan: six(0), back: 0 },
  ];
}
