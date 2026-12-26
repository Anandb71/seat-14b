// Who might be in seat 14A, and how a line can be acted. The people themselves live in cast/.
// Shared by the browser, the recording studio and the server.

import murugan from './cast/murugan.js';
import iqbal from './cast/iqbal.js';
import leela from './cast/leela.js';
import naina from './cast/naina.js';
import crew from './cast/crew.js';

export const CAST = { murugan, iqbal, leela, naina };
export const CAST_IDS = Object.keys(CAST);
export const FLIGHTS = 3;
export const CREW = crew;
export const VOICES = [...CAST_IDS, 'crew']; // everybody who has recordings

/** How a line is acted. When the voice model can take acting directions they are added on the server (see .env.example). */
export const MOODS = {
  fear: { pace: 1.06, loudness: 1 },
  shaky: { pace: 0.98, loudness: 0.95 },
  unsure: { pace: 0.96, loudness: 0.95 },
  relief: { pace: 0.9, loudness: 0.95 },
  plain: { pace: 0.92, loudness: 0.92 },
  warm: { pace: 0.95, loudness: 0.95 },
  laugh: { pace: 0.95, loudness: 0.95 },
  hush: { pace: 0.82, loudness: 0.9 },
};

/** How loud a finished line is, in dB. The studio levels recordings to this, and your browser does it with live ones. */
export const LEVEL = { fear: -16, shaky: -17, unsure: -17.5, relief: -18, plain: -18, warm: -17.5, laugh: -17.5, hush: -21 };

/** Everything one flight needs: the passenger, their lines for tonight, and where each line is recorded. */
export function flight(id, n = 1) {
  const who = CAST[id];
  const f = who.flights[n - 1];
  const lines = {};
  for (const [name, l] of Object.entries(who.always)) lines[name] = { ...l, clip: name };
  for (const [name, l] of Object.entries(f.lines)) lines[name] = { ...l, clip: n === 1 ? name : `${n}/${name}` };
  return { ...who, ...f, id, n, lines };
}

/** What the crew says, in the same shape as the lines of a passenger. */
export const crewLines = () => Object.fromEntries(Object.entries(CREW.lines).map(([name, l]) => [name, { ...l, clip: `crew/${name}`, crew: true }]));

/** Every recording of one passenger, or of the crew: [{ file, line, mood, text, en }] */
export function clipList(id, only) {
  if (id === 'crew') return Object.entries(CREW.lines).map(([line, l]) => ({ file: line, line, mood: l.feel, text: l.text, en: '' }));
  const out = new Map();
  for (let n = 1; n <= FLIGHTS; n++) {
    if (only && n !== only) continue;
    for (const [line, l] of Object.entries(flight(id, n).lines)) {
      for (const mood of l.moods || [l.feel]) {
        const file = l.moods ? `${l.clip}.${mood}` : l.clip;
        out.set(file, { file, line, mood, text: l.text, en: l.en });
      }
    }
  }
  return [...out.values()];
}
