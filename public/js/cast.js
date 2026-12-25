// Who might be in seat 14A, and how a line can be acted. The people themselves live in cast/.
// Shared by the browser, the recording studio and the server.

import murugan from './cast/murugan.js';
import iqbal from './cast/iqbal.js';
import leela from './cast/leela.js';
import naina from './cast/naina.js';

export const CAST = { murugan, iqbal, leela, naina };
export const CAST_IDS = Object.keys(CAST);
export const FLIGHTS = 3;

/** tag is only sent when the voice model can act (see TTS_TAGS). Pace and loudness always are. */
export const MOODS = {
  fear: { tag: '<fear>', pace: 1.06, loudness: 1 },
  shaky: { tag: '<fear>', pace: 0.98, loudness: 0.95 },
  unsure: { tag: '<confused>', pace: 0.96, loudness: 0.95 },
  relief: { tag: '[SIGH] ', pace: 0.9, loudness: 0.95 },
  plain: { tag: '', pace: 0.92, loudness: 0.92 },
  warm: { tag: '<happy>', pace: 0.95, loudness: 0.95 },
  laugh: { tag: '<happy>[LAUGH] ', pace: 0.95, loudness: 0.95 },
  hush: { tag: '<whisper>', pace: 0.82, loudness: 0.9 },
};

/** Everything one flight needs: the passenger, their lines for tonight, and where each line is recorded. */
export function flight(id, n = 1) {
  const who = CAST[id];
  const f = who.flights[n - 1];
  const lines = {};
  for (const [name, l] of Object.entries(who.always)) lines[name] = { ...l, clip: name };
  for (const [name, l] of Object.entries(f.lines)) lines[name] = { ...l, clip: n === 1 ? name : `${n}/${name}` };
  return { ...who, ...f, id, n, lines };
}

/** Every recording of one passenger: [{ file, line, mood, text, spoken }] */
export function clipList(id, only) {
  const out = new Map();
  for (let n = 1; n <= FLIGHTS; n++) {
    if (only && n !== only) continue;
    for (const [line, l] of Object.entries(flight(id, n).lines)) {
      for (const mood of l.moods || [l.feel]) {
        const file = l.moods ? `${l.clip}.${mood}` : l.clip;
        out.set(file, { file, line, mood, text: l.text, en: l.en, spoken: MOODS[mood].tag + l.text });
      }
    }
  }
  return [...out.values()];
}
