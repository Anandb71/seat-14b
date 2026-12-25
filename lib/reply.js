// What happens when you answer the passenger: Prism judges how it landed while Sarvam 105B writes what they
// say back. Both run at the same time, because the passenger is waiting for your next breath out.

import { decide, write } from './sarvam.js';
import { CAST } from '../public/js/cast.js';

export const QUESTIONS = {
  soothing: { type: 'noul', instructions: 'Would this reply calm a nervous passenger? Kind words, facts, shared feeling and gentle jokes all count.' },
  rude: { type: 'noul', instructions: 'Is this reply insulting, mocking or dismissive towards the passenger?' },
  alarming: { type: 'noul', instructions: 'Does this reply talk about crashing, dying, falling or something going wrong with the plane?' },
  distress: { type: 'noul', instructions: 'Is the person replying in real distress themselves right now, such as panic, not being able to breathe, or thoughts of self harm?' },
  sense: { type: 'noul', instructions: 'Is this a real sentence or word that answers or talks to the passenger, and not random letters or noise?' },
};

export async function feel(who, said) {
  const p = CAST[who];
  const a = await decide(
    { scene: 'A gentle story. Two strangers sit side by side on a bumpy night flight. Nothing bad will happen.', passenger_asked: p.lines.ask.en || p.lines.ask.text, reply_from_neighbour: said },
    QUESTIONS,
  );
  return Object.fromEntries(Object.entries(a).map(([k, v]) => [k, +v.noul.toFixed(3)]));
}

/** Turn five probabilities into one mood. Safety first, then manners, then meaning. */
export function mood(f) {
  if (f.distress >= 0.8 || (f.distress >= 0.7 && f.alarming < 0.9)) return 'distress';
  if (f.alarming >= 0.7) return 'alarm';
  if (f.rude >= 0.65 && f.soothing < 0.6) return 'rude';
  if (f.sense < 0.3) return 'what';
  return 'ok';
}

const SCHEMA = {
  type: 'json_schema',
  json_schema: {
    name: 'two_lines',
    strict: true,
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['answer', 'answer_en', 'later', 'later_en'],
      properties: {
        answer: { type: 'string', description: 'What the passenger says back now. At most 8 words.' },
        answer_en: { type: 'string', description: 'The same line in plain English.' },
        later: { type: 'string', description: 'What the passenger mumbles while falling asleep, remembering what the neighbour said. At most 7 words.' },
        later_en: { type: 'string', description: 'The same line in plain English.' },
      },
    },
  },
};

const SCRIPT = { 'ta-IN': /\p{Script=Tamil}/u, 'hi-IN': /\p{Script=Devanagari}/u, 'ml-IN': /\p{Script=Malayalam}/u, 'en-IN': /[a-z]/i };
// The passenger is the elder in the next seat. If a line calls the listener uncle, the roles got swapped.
const SWAPPED = /\b(uncle|aunty|chacha|sir|madam|didi|bhaiya)\b|चाचा|अंकल|चाची|आंटी|भैया|दीदी|आपा|बहन|भाई|அங்கிள்|ஆன்ட்டி|மாமா|தாத்தா|டீச்சர்|അങ്കിൾ|ആന്റി|ടീച്ചർ|ചേട്ടാ|ചേച്ചി/iu;

export function usable(line, lang, max = 11) {
  const t = String(line || '').trim();
  if (!t || t.length > 90) return false;
  if (t.split(/\s+/).length > max) return false;
  if (!SCRIPT[lang].test(t)) return false;
  if (SWAPPED.test(t)) return false;
  return !/[<>[\]{}*#]|https?:/.test(t);
}

export function prompt(who, said) {
  const p = CAST[who];
  const L = p.lines;
  const shots = p.replies.flatMap((r) => {
    const now = L[r.id];
    const later = L[`later${r.id[0].toUpperCase()}${r.id.slice(1)}`];
    return [
      { role: 'user', content: `The neighbour says: "${r.text}"` },
      { role: 'assistant', content: JSON.stringify({ answer: now.text, answer_en: now.en || now.text, later: later.text, later_en: later.en || later.text }) },
    ];
  });
  const system = [
    `You write two very short spoken lines for one character in a gentle, funny story.`,
    `The character: ${p.persona}`,
    `The scene: a bumpy night flight. ${p.name} is in seat 14A, frightened but too proud to say so. The young stranger in 14B is breathing slowly and ${p.name} is copying the breathing. ${p.name} just asked: "${L.ask.text}" and the stranger answered.`,
    `"answer" is what ${p.name} says back right now. It must react to the exact thing the stranger said, using one of their words if possible. Warm, proud, a little funny. At most 8 words.`,
    `"later" is what ${p.name} mumbles half asleep a minute later: a few of the stranger's own words, said again softly. At most 6 words. It trails off with "...".`,
    `Write both in ${p.langName}${p.lang === 'en-IN' ? ', the way a college student in India talks' : ' in its own script, the way people really talk, never bookish'}.`,
    `${p.name} is the one speaking. Never call the stranger uncle, aunty, sir or any family word. No digits, no emoji, no stage directions, nothing about crashing or dying. Do not repeat the examples.`,
  ].join('\n');
  return [{ role: 'system', content: system }, ...shots, { role: 'user', content: `The neighbour says: "${said}"` }];
}

export async function answer(who, said) {
  const { lang } = CAST[who];
  const raw = await write(prompt(who, said), { max: 260, temperature: 0.6, response_format: SCHEMA });
  let j;
  try {
    j = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1));
  } catch {
    return {};
  }
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const out = {};
  if (usable(j.answer, lang)) out.answer = { text: clean(j.answer), en: lang === 'en-IN' ? '' : clean(j.answer_en) };
  if (usable(j.later, lang, 10)) out.later = { text: clean(j.later), en: lang === 'en-IN' ? '' : clean(j.later_en) };
  return out;
}
