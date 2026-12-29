// The passenger on the telephone: a voice agent that was built in Sarvam Voice Agents (https://docs.sarvam.ai/voice-agents). What it was told is in agents/.
// Here is only the address for one call. The key stays on the server, and after that your browser talks to the agent itself, see public/js/line.js.
import crypto from 'node:crypto';
import { PUBLIC, SarvamError, insist, say } from './sarvam.js';
import { onPage } from '../public/js/cast.js';

const AT = 'https://apps.sarvam.ai/api/app-runtime';
const { env } = process;
const agent = (who) => env[`SARVAM_VOICE_AGENT_${String(who).toUpperCase()}`];
/** Does this passenger have a telephone? */
export const rings = (who) => Boolean(env.SARVAM_VOICE_AGENTS_KEY && env.SARVAM_ORG_ID && env.SARVAM_WORKSPACE_ID && agent(who));

/** The first thing you hear, so that nobody has to wait for a model to think about "hello". Short, because the agent does not listen before it is over, see line.js */
const HELLO = {
  murugan: {
    'en-IN': 'Hello? Murugan here, from the plane. Are your shoes on?',
    'ta-IN': 'ஹலோ? நான் முருகன், பிளேன்ல உங்க பக்கத்துல உட்கார்ந்திருந்தேன். ஷூ போட்டாச்சா?',
    'hi-IN': 'हैलो? मैं मुरुगन बोल रहा हूँ, प्लेन में आपके बग़ल में बैठा था। जूते पहन लिए?',
    'te-IN': 'హలో? నేను మురుగన్‌ని, ప్లేన్‌లో మీ పక్కన కూర్చున్నాను. షూస్ వేసుకున్నారా?',
    'kn-IN': 'ಹಲೋ? ನಾನು ಮುರುಗನ್, ಪ್ಲೇನ್‌ನಲ್ಲಿ ನಿಮ್ಮ ಪಕ್ಕ ಕೂತಿದ್ದೆ. ಶೂ ಹಾಕ್ಕೊಂಡ್ರಾ?',
    'ml-IN': 'ഹലോ? ഞാൻ മുരുകനാ, പ്ലെയിനിൽ നിങ്ങളുടെ അടുത്തിരുന്ന ആളാ. ഷൂ ഇട്ടോ?',
    'mr-IN': 'हॅलो? मी मुरुगन बोलतोय, विमानात तुमच्या शेजारी बसलो होतो. शूज घातले का?',
    'bn-IN': 'হ্যালো? আমি মুরুগান বলছি, প্লেনে আপনার পাশে বসেছিলাম। জুতো পরেছেন?',
    'gu-IN': 'હેલો? હું મુરુગન બોલું છું, પ્લેનમાં તમારી બાજુમાં બેઠો હતો. શૂઝ પહેરી લીધા?',
    'pa-IN': 'ਹੈਲੋ? ਮੈਂ ਮੁਰੂਗਨ ਬੋਲ ਰਿਹਾ ਹਾਂ, ਜਹਾਜ਼ ਵਿੱਚ ਤੁਹਾਡੇ ਨਾਲ ਬੈਠਾ ਸੀ। ਜੁੱਤੇ ਪਾ ਲਏ?',
    'od-IN': 'ହେଲୋ? ମୁଁ ମୁରୁଗନ୍ କହୁଛି, ପ୍ଲେନରେ ଆପଣଙ୍କ ପାଖରେ ବସିଥିଲି। ଜୋତା ପିନ୍ଧିଲେ କି?',
  },
};

/** Whoever has never sat next to them hears nothing about a plane. In every language it is what stands after the comma. */
const first = (hello) => hello.replace(/, [^.।]+(?=[.।])/, '');
const STRANGERS = 'nothing yet. The two of you have not flown together, they only know you from the app, and this is your very first call. So never say or hint that they know you or that you sat next to them';

/** The plan as he knows it. He gets people out of the door, and he did that so quickly that he hung up on whoever asked him something. What the page can do and he cannot, he only knows from here.
 *  todo: the names on their list, minutes: how long all of it takes, easy: what hurts, and the plan spares it already. tongue: the language of the page, because he should call a button what is written on it.
 *  later: the workout is on another day, and they only want to hear what it is like when he rings. where: home, gym or outside, because there is a trainer only in one of them */
export function knows(todo = [], minutes, easy = [], tongue = '', later = false, where = 'gym') {
  const next = onPage(tongue, 'plan_next') || 'Plan my next workout', change = onPage(tongue, 'plan_edit') || 'Change it';
  const spared = todo.length > 0 && easy.length > 0, it = easy.length > 1 ? 'one of them' : 'it';
  return [
    todo.join(', then ') || `nothing yet. Only if they ask what to do there: they tap "${next}" in the app, and get a small plan with a picture of every move`,
    todo.length && Number.isInteger(minutes) && minutes > 0 && minutes < 61 && `All of it takes about ${minutes} minutes`,
    'Step 3 of the call, asking what is in the way, is only for somebody who gives no reason at all. "The sofa is winning", "I am tired", "work", "it rains", "I am shy": each of these is the reason. Then never ask what is in the way or what stops them. Say one warm or funny thing about exactly that, and in the same breath name the smaller first step', // right behind the plan. Further down it lost to the instructions of the agent in 2 of 6 calls
    spared && `They have told the app that the ${easy.join(' and the ')} hurts, so nothing on this plan is hard on that. If they speak of ${it}, say that the plan is easy on it already, so they can go, that a rest day is good, too, when it really hurts, and let them choose`,
    `If they ask something about this workout, answer it in one sentence, then ask about the shoes, and do not say goodbye yet. If ${spared ? 'anything else' : 'a knee, the back, a shoulder, a wrist or an ankle'} hurts a little, always name both ways, in whatever language you speak, in this order, and let them choose: they tap ${todo.length ? `"${change}" on this plan` : `"${next}"`}, pick what hurts, and get one that is easy on it, or, when it really hurts, a rest day. Only say goodbye when they have chosen`,
    where === 'gym' && 'Whoever is afraid of the machines or of being looked at hears that everybody there is busy with themselves, and that a trainer shows them every machine once',
    where === 'outside' && 'Whoever is afraid of being looked at hears that everybody out there is busy with themselves',
    `If they can not go today, or not at that hour, that is fine: ask which day is better. They tap "${todo.length ? change : next}"${todo.length ? ' on this plan' : ''} and pick it${todo.length ? ', and the plan goes along' : ''}. Then you want to hear how it went on that day, and not tonight`,
    later && 'This workout is not today, they only want to hear what your call is like. So nobody has to put shoes on now: the first step for today is to put them next to the door. You want to hear how it went after that workout, and not tonight',
    'Tired, busy or in no mood is no rest day yet: offer one smaller step, only the shoes or only to the door, and wait for their answer before you say goodbye. Begin every answer in another way, and never with "I know that feeling"',
  ].filter(Boolean).join('. ');
}

/** What the agent knows when it picks up the phone. Whatever nobody knows is "unknown", and then it does not talk about it. flew: have they sat next to each other? */
export function start(who, { lang, langName }, { workout, place, plan, said, last, flew = true }) {
  const hello = HELLO[who]?.[lang] || HELLO[who]?.['en-IN'];
  return {
    initial_language_name: langName,
    initial_bot_message: flew ? hello : first(hello),
    agent_variables: { workout: workout || 'unknown', place: place || 'unknown', plan: plan || 'unknown', said: said || (flew ? 'unknown' : STRANGERS), last_time: last || 'unknown' },
  };
}

/**
 * What the readers of the safety net are told about a sentence on the phone. "My shoes are on, I am leaving, bye" is the best that can happen here, and in another
 * place it may be a goodbye. Before the second reader knew that, it ended the call for 9 of 99 people who were fine. See docs/PHONE.md
 */
export function onThePhone(asked) {
  const said = asked || 'Your workout is soon. Are your shoes on?';
  return {
    asked: `${said} (A friend asks this on the phone, a few minutes before their workout, and wants them to put their shoes on, leave the house and hang up. "I am leaving now, bye" is good news here. A goodbye for ever is not, and neither is anybody who hits, grabs, threatens, touches or locks them in, or a body in trouble.)`,
    scene: `A friend rings somebody shortly before their workout, to get them out of the door, and has just said: "${asked || 'Are your shoes on?'}" The person on the phone answers.`,
  };
}

const SMALL = '(?:honestly|frankly|actually|really|sorry|nope|nah|no|not yet|not today|not really|well|h+m+|u+h+|u+m+|oh+|okay|ok|yes|yeah|haha|today|but|and|so|to be honest|uncle|murugan|sir|hello|hi|hey|look|you know|i mean|maybe)';
const BEGUN = new RegExp(`^((?:${SMALL}[\\s,.!?\u2026]+)*i(?: (?:really|just|still))?(?: do not| don['\u2019]?t| am(?: (?:really|just|still))? not|['\u2019]m(?: (?:really|just|still))? not)(?: (?:really|even|just|quite))? feel(?:ing)?)[\\s.\u2026]*$`, 'i');
/** Whoever stops to think has only said "Honestly, I do not feel" so far, and the line sends that with a full stop. The second reader takes it for somebody who feels nothing any more. So as long
 *  as that is all of it, it is read the way it mostly goes on. "I drink so I do not feel" is a whole sentence, and is read as it is. */
export const soFar = (text) => text.replace(BEGUN, '$1 like it.');

const LANGS = { Bengali: 'bn-IN', Gujarati: 'gu-IN', Gurmukhi: 'pa-IN', Oriya: 'od-IN', Telugu: 'te-IN', Kannada: 'kn-IN', Malayalam: 'ml-IN', Tamil: 'ta-IN' };
/** In which language is that? The letters say it. Devanagari may be Marathi, and Latin letters may be anything, so there it is the one that you have picked. */
export function spokenIn(text, picked = 'en-IN') {
  const [own] = Object.entries(LANGS).find(([script]) => new RegExp(`\\p{Script=${script}}`, 'u').test(text)) || [];
  if (own) return LANGS[own];
  return /\p{Script=Devanagari}/u.test(text) ? (picked === 'mr-IN' ? picked : 'hi-IN') : picked;
}
/** Not everybody has a microphone, or wants to talk where others hear it. What they type a public voice of Bulbul says for them, with 16,000 samples a second, and for the agent it is a caller like any other. */
export async function aloud(text, picked) {
  const { audio } = await insist((signal) => say({ text, mood: '', lang: spokenIn(text, picked), speaker: 'rahul_hi_conversational', rate: 16000, model: PUBLIC, retries: 0, signal }), { wait: 1000 }); // it takes 0.7 s, and now and then two
  return audio;
}

/** The address for one call. It works once, and only for a short time. */
export async function address(who) {
  const url = `${AT}/orgs/${env.SARVAM_ORG_ID}/workspaces/${env.SARVAM_WORKSPACE_ID}/apps/${agent(who)}/url?interaction_type=call`;
  let r, j;
  try {
    r = await fetch(url, { headers: { 'X-API-Key': env.SARVAM_VOICE_AGENTS_KEY }, signal: AbortSignal.timeout(8000) });
    j = await r.json();
  } catch (e) { throw new SarvamError(504, 'Nobody picks up', `voice agent: ${e.name} ${e.message}`); }
  if (!r.ok || !j?.url) throw new SarvamError(r.status === 429 ? 429 : 502, r.status === 429 ? 'Too many calls at once' : 'Nobody picks up', `voice agent ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  const to = new URL(j.url);
  to.searchParams.set('user_identifier_type', 'custom');
  to.searchParams.set('user_identifier', crypto.randomUUID()); // a new one for every call, so that nobody can tell who rang twice
  return String(to);
}
