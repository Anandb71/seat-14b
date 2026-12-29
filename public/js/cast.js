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

/** Everybody can also speak one of these instead of their own language, like a film that was dubbed. */
export const TONGUES = {
  en: { lang: 'en-IN', langName: 'English', langNative: 'English' },
  hi: { lang: 'hi-IN', langName: 'Hindi', langNative: 'हिन्दी' },
  bn: { lang: 'bn-IN', langName: 'Bengali', langNative: 'বাংলা' },
  mr: { lang: 'mr-IN', langName: 'Marathi', langNative: 'मराठी' },
  gu: { lang: 'gu-IN', langName: 'Gujarati', langNative: 'ગુજરાતી' },
  pa: { lang: 'pa-IN', langName: 'Punjabi', langNative: 'ਪੰਜਾਬੀ' },
  or: { lang: 'od-IN', langName: 'Odia', langNative: 'ଓଡ଼ିଆ' },
  te: { lang: 'te-IN', langName: 'Telugu', langNative: 'తెలుగు' },
  kn: { lang: 'kn-IN', langName: 'Kannada', langNative: 'ಕನ್ನಡ' },
  ta: { lang: 'ta-IN', langName: 'Tamil', langNative: 'தமிழ்' },
  ml: { lang: 'ml-IN', langName: 'Malayalam', langNative: 'മലയാളം' },
};

/** What a tap on "Skipped" says for you. To "What should I do?" they only ever said "Just go.", and to "I want to try again on another day" that a bus rests, too. */
export const SKIPPED = 'I skipped my workout today. But I am not giving up. Next time I will go.';

const words = { en: {} }; // code to { key: text }. English is already written under every line, so it needs no file
/** The words of a dub come from cast/tongues/. The server knows all of them, a browser fetches the one it needs. */
export const learn = (tongue, lines) => { words[tongue] = lines; };
export const knows = (tongue) => Object.hasOwn(words, tongue);

const own = (who, tongue) => !tongue || who.lang === TONGUES[tongue].lang; // whoever speaks it anyway needs no dub
/** Whose recordings: murugan, or murugan.bn when he speaks Bengali. Everybody who can be heard on a flight: tapes(tongue) */
export const tape = (id, tongue) => (own(id === 'crew' ? CREW : CAST[id], tongue) ? id : `${id}.${tongue}`);
export const tapes = (tongue) => [...CAST_IDS, 'crew'].map((id) => tape(id, tongue));

/** One line in the chosen language, with the English under it. */
function dub(l, key, tongue) {
  const en = l.en || l.text;
  return tongue === 'en' ? { ...l, text: en, en: '' } : { ...l, text: words[tongue]?.[key] ?? l.text, en };
}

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
/** And how loud it is to an ear, half way between headphones and the small speaker of a laptop, see lift() in sound.js. */
export const EAR = { fear: -16, shaky: -17, unsure: -18.5, relief: -19, plain: -19, warm: -18.5, laugh: -18.5, hush: -21.5 };

/** The character sketch says how they talk. In a dub that is another language, and they are still the same person. */
const sketch = (who, langName) => `${who.persona.replace(/ Speaks everyday spoken [^.]*\./, '').replace('courteous Lucknow Hindustani, always says aap', 'courteous').replace('everyday Indian English', 'the everyday words')} Tonight ${who.they} speaks ${langName}, warm everyday ${langName}.`;

/** Everything one flight needs: the passenger, their lines for tonight, and where each line is recorded. */
export function flight(id, n = 1, tongue = '') {
  const who = CAST[id];
  const f = who.flights[n - 1];
  const say = own(who, tongue) ? (l) => l : (l, key) => dub(l, `${id}.${key}`, tongue);
  const lines = {};
  for (const [name, l] of Object.entries(who.always)) lines[name] = { ...say(l, `always.${name}`), clip: name };
  for (const [name, l] of Object.entries(f.lines)) lines[name] = { ...say(l, `${n}.${name}`), clip: n === 1 ? name : `${n}/${name}` };
  const more = own(who, tongue) ? {} : {
    ...TONGUES[tongue],
    persona: sketch(who, TONGUES[tongue].langName),
    replies: f.replies.map((r) => ({ ...r, ...say(r, `${n}.replies.${r.id}`) })),
    replies2: f.replies2.map((r, i) => ({ ...r, ...say(r, `${n}.replies2.${i}`) })),
    repliesDid: who.repliesDid.map((r, i) => dub(r, `did.${i}`, tongue)),
    repliesNext: who.repliesNext.map((r, i) => dub(r, `next.${i}`, tongue)),
    remembers: who.remembers.map(([heard, text, en], i) => { const l = say({ text, en }, `remembers.${i}`); return [heard, l.text, l.en]; }),
  };
  return { ...who, ...f, ...more, id, n, lines, tape: tape(id, tongue), dubbed: own(who, tongue) ? '' : tongue };
}

/** What the crew says, in the same shape as the lines of a passenger. */
export const crewLines = (tongue = '') => Object.fromEntries(Object.entries(CREW.lines).map(([name, l]) => [name, { ...(own(CREW, tongue) ? l : dub(l, `crew.${name}`, tongue)), clip: `${tape('crew', tongue)}/${name}`, crew: true }]));

/** Every recording on one tape: [{ file, line, mood, text, en }] */
export function clipList(name, only) {
  const [id, tongue] = name.split('.');
  if (id === 'crew') return Object.entries(crewLines(tongue)).map(([line, l]) => ({ file: line, line, mood: l.feel, text: l.text, en: l.en || '' }));
  const out = new Map();
  for (let n = 1; n <= FLIGHTS; n++) {
    if (only && n !== only) continue;
    for (const [line, l] of Object.entries(flight(id, n, tongue).lines)) {
      for (const mood of l.moods || [l.feel]) {
        const file = l.moods ? `${l.clip}.${mood}` : l.clip;
        out.set(file, { file, line, mood, text: l.text, en: l.en });
      }
    }
  }
  return [...out.values()];
}

/** The name of a move in a flight plan and how it is done: in the chosen language, or nothing. */
export const moveIn = (tongue, id) => words[tongue]?.moves?.[id];

/** Words on the screen in the chosen language, or nothing when it is English. key: board, or iqbal.note2 */
export function onPage(tongue, key) {
  const [id, name] = key.split('.');
  return words[tongue]?.[name ? `${id}.page.${name}` : `page.${id}`] || '';
}
