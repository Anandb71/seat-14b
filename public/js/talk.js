// The question, your answer, and what comes back. Also the one place where the story stops for real life.
import { inTrouble, maybeTrouble } from './care.js';
import { EAR, LEVEL, TONGUES } from './cast.js';
import { count } from './count.js';
import { ahead, asAlways, asCalled, backThen, eveningAfter, forget, goWeekly, isWeekly, jot, theDay, today } from './log.js';
import { Mic, toBase64 } from './mic.js';
import { bodily } from './doctor.js';
import { develop } from './print.js';
import { even, lift } from './sound.js';
import { drawPhoto } from './ticket.js';
import { fixedDays, onThatDay, pageLang, put, tag, word, words as theirs } from './tongue.js';
import { drawnBox } from './went.js';
import { $, cap, now, online, pause, post, show, state, view } from './state.js';

const small = (en) => { const x = document.createElement('small'); x.lang = 'en'; x.textContent = en; return x; };

/** What they have just asked. Two of the questions can be written tonight. */
const question = () => {
  const { question: q, memory, nextLine } = state.director;
  return q === 'memory' ? memory : (q === 'next' && nextLine) || state.tonight.lines[q];
};
const ROUND = { ask: 1, ask2: 2, did: 3, memory: 4, next: 5 }; // how the server calls them

/** What you have told them on this flight, all of it calm, the last one at the end. The page still knows it when you have got up in the middle. */
export const kept = () => state.talk.filter((x) => x.keep && !x.honest && !x.quiet);
/** They ask you more than once, and an earlier answer may have been your leg day, your race or your knee. For the logbook, each as [words, round]. also: the one that matters most, so what you did before the flight,
 *  or else the last answer to another question, because "the sofa is winning" is over as soon as you have named a day. more: the rest of them. */
export function otherWords(said) {
  const all = kept(), others = said ? all.filter((x) => x.you.text !== said) : [], round = all.findLast((x) => x.you.text === said)?.round;
  const first = others.findLast((x) => x.round === 3) || others.findLast((x) => x.round !== round) || others.at(-1), rest = others.filter((x) => x !== first).slice(-3);
  const pair = (x) => [x.you.text, x.round];
  return { also: first && pair(first), more: rest.length ? rest.map(pair) : undefined };
}

export function ask(open) {
  $('ask').hidden = !open;
  document.body.classList.toggle('asking', open);
  if (!open) { state.mic?.cancel(); state.mic = null; return; }
  if (!state.director.wasAsked) { state.director.wasAsked = true; count('asked'); } // the first of the two questions
  $('hint').classList.add('small');
  const who = state.tonight;
  const asked = state.director.question;
  const recorded = asked === 'ask'; // only that one has recorded answers. To everything else they say something that is written just now
  const q = question();
  onCard(q.text, q.en, tag(who.lang));
  $('live').textContent = `${who.name} asks: ${q.en || q.text} You can answer, or just keep breathing.`;
  $('slips').replaceChildren(...({ ask: who.replies, ask2: who.replies2, did: who.repliesDid, next: who.repliesNext }[asked] || []).map((r) => { // how your race went only you can say
    const b = document.createElement('button');
    b.type = 'button';
    b.lang = tag(who.lang);
    b.textContent = r.text;
    if (r.en) b.append(small(r.en));
    b.onclick = () => {
      if (!state.director?.open) return;
      b.blur();
      if (!recorded) { tell(r.text, tag(who.lang), r.en); return; }
      state.said = { ...r, round: 1 };
      state.talk.push({ at: Date.now(), you: r, keep: true, round: 1 });
      count('answered');
      bubble(mine(r).text, mine(r).lang);
      state.director.answer({ line: r.id }, now());
    };
    return b;
  }));
  const reach = online(); // in airplane mode nobody can write a new answer, but the borrowed lines are recorded
  $('ask').classList.toggle('brief', reach); // first only what they ask, and two ways to answer
  $('ask').classList.toggle('slim', reach && state.director.round === 2 && !state.director.first); // whoever has said nothing so far gets a smaller one, so that the story stays in sight
  $('ask').classList.remove('sorry');
  for (const k of ['left', 'top']) $('ask').style.setProperty(`--${k}`, $('caption').style[k]); // where the bubble was
  howTo(reach);
  put($('ask-or'), 'borrow', 'Or pick one of these');
  document.querySelector('#ask .own').hidden = !reach;
  $('ask-or').hidden = !reach || !$('slips').firstChild;
  $('said').value = '';
  labels();
  $('b-mic').hidden = !reach || state.deaf || !Mic.ok();
  $('b-photo').hidden = !reach;
  // one answer to the first question stands where your thumb is anyway. The photo comes with the next one
  const at = recorded ? 1 : 0, ready = reach && (recorded ? who.replies : state.director.only && asked === 'next' ? who.repliesNext : [])[at];
  $('b-quick').hidden = !ready;
  $('ask').classList.toggle('ready', Boolean(ready));
  if (ready) { say($('b-quick'), `\u201c${mine(ready).text}\u201d`, mine(ready).lang); $('b-quick').onclick = () => $('slips').children[at].click(); }
  if (state.feel && reach) handsFree(state.director);
}

/** What you say yourself, in the language you are reading. */
const mine = (r) => (state.tongue || !r.en ? { text: r.text, lang: tag(state.tonight.lang) } : { text: r.en, lang: 'en' });

const say = (el, words, lang = 'en') => { el.textContent = words; el.lang = lang; };

/** The words on the buttons. There is only room for one language, and a button next to a field explains itself. */
function labels() {
  const { tongue } = state;
  const lang = tongue ? tag(TONGUES[tongue].lang) : 'en';
  $('said').placeholder = theirs('type') || 'or type it';
  say(document.querySelector('#ask .own button'), theirs('say') || 'Say it', lang);
  if ($('slips').firstChild) put($('b-ways'), 'ways', state.director?.question === 'ask' || state.director?.only ? 'or answer something else' : 'or type, or pick an answer'); else put($('b-ways'), 'type', 'or type it');
  const [speak, more] = [document.createElement('b'), document.createElement('span')];
  say(speak, theirs('speak') || 'Speak', lang);
  word(more, 'any', 'English or any Indian language');
  $('b-mic').replaceChildren(speak, more);
  drawPhoto($('b-photo').firstElementChild);
  word(document.querySelector('#b-photo b'), 'photo', 'Show a photo');
  word(document.querySelector('#b-photo span'), state.winded ? 'treadmill' : 'dinner', state.winded ? 'the treadmill will do' : 'your dinner, or your run');
}

/** With your eyes closed there is no button to find. If this page may listen already, it simply does. */
async function handsFree(d) {
  try {
    const may = await navigator.permissions.query({ name: 'microphone' });
    if (may.state === 'granted' && Mic.ok() && state.director === d && d.open && !state.mic) { state.cabin.ding(); speakUp(); } // you hear it start to listen
  } catch {} // some browsers do not answer that question, and then you simply go on breathing
}

/** What they say while the question is still open is written on the same card, and the question moves into the small print. by: who wrote that line just now. */
export function onCard(text, en, lang, by = '') {
  const q = question();
  $('ask-q').lang = lang;
  $('ask-q').replaceChildren(text, ...(en ? [small(en)] : []));
  $('ask-how').classList.toggle('asked', text !== q.text);
  if (text === q.text) return;
  if (by) say($('ask-how'), by, pageLang());
  else say($('ask-how'), state.tongue ? q.text : `${cap(state.tonight.they)} asked: ${q.en || q.text}`, state.tongue ? lang : 'en');
}

/** Whoever begins to answer has the question in front of them again, whatever has been said since. */
export function backToIt() {
  if (!state.director?.open || !$('ask-how').classList.contains('asked')) return;
  const q = question();
  onCard(q.text, q.en, tag(state.tonight.lang));
  howTo();
}
const howTo = (reach = online()) => put($('ask-how'), reach ? 'ask_how' : 'offline', reach ? 'Say what comes to mind, or just breathe' : 'No network up here. Pick a line, or just breathe');

/** Your own words, for a moment, next to your own hand. plan: the day that somebody has read in them, with the box that you are going to tick. */
function bubble(text, lang = '', plan = null) {
  const box = $('mine');
  const p = box.querySelector('p');
  p.textContent = text;
  p.lang = lang;
  if (plan) { const b = Object.assign(document.createElement('b'), { lang: pageLang() }); b.append(drawnBox('ahead'), (isWeekly(plan) ? fixedDays() : onThatDay(plan)).replace(/ (?=[ap]m$)/, '\u00a0')); p.append(b); }
  box.hidden = false;
  clearTimeout(state.bubbleTimer);
  state.bubbleTimer = setTimeout(() => { box.hidden = true; }, plan ? 6000 : 3200);
}

/** Have a line that our server wrote spoken by the voice model. */
async function perform(line, as, who = state.who) {
  const v = await post('/api/voice', { who, as, text: line.text, sig: line.sig, tongue: state.tongue });
  if (!v.ok) throw new Error('no voice');
  const buffer = await state.cabin.decode(await v.arrayBuffer());
  const mood = as === 'later' ? 'hush' : 'warm';
  for (let c = 0; c < buffer.numberOfChannels; c++) even(buffer.getChannelData(c), buffer.sampleRate, LEVEL[mood]);
  buffer.up = lift(buffer.getChannelData(0), buffer.sampleRate, EAR[mood]);
  return { text: line.text, en: line.en, sig: line.sig, buffer, seconds: buffer.duration, ...(as === 'later' && { drowsy: true }) };
}

/** Seconds that a line stays when nobody says it aloud. */
const toRead = (text) => Math.min(5, 1.6 + text.length * 0.055);

const bare = (t) => t.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '');
const plainly = (e) => (e instanceof TypeError ? 'The network did not answer' : String(e.message || e));

/** The photo you hold up, drawn in ink. It stays until they have answered. */
function holdUp(src) {
  const f = $('print');
  f.firstElementChild.src = src;
  f.lastElementChild.textContent = '';
  f.style.translate = '';
  f.hidden = false;
  view.lookTo = [0.35, 0.7];
  clearTimeout(state.printTimer);
  state.printTimer = setTimeout(lower, 20_000);
}

export function lower() {
  clearTimeout(state.printTimer);
  $('print').hidden = true;
}

/** The small print under "hmm", as long as they are still waiting. */
function progress(text) {
  if ($('c-live').textContent) $('c-live').textContent = text;
}

/** Something typed or spoken, or a photo that somebody has put into words. The passenger says "hmm" at once, and the real
 *  answer lands on a later breath out. seen: the drawing of that photo, large and small. heavy: whoever looked at it was a little worried. */
export async function tell(words, lang, en, seen, heavy = false) {
  if (inTrouble(words)) return stopEverything(words); // before anything is sent, so it works with no network at all
  const d = state.director;
  if (!d?.open) return;
  const doubtful = maybeTrouble(words); // could be a joke. If nobody can tell us within four seconds, we do not guess
  const unheard = doubtful && setTimeout(() => stopEverything(words), 4000);
  // until someone has judged what you said, the only safe answer is that the engine is loud
  const reply = (state.reply = { fallback: 'what', ready: false, writing: !heavy && (!doubtful || state.winded) });
  const { calls } = state; // of this flight, also when an answer comes after the next one has left
  const round = ROUND[d.question];
  const talk = { at: Date.now(), you: { text: words, en, ...seen }, keep: false, round, ...(round === 4 && { asked: d.memory.en || d.memory.text }) }; // on the stub only once somebody has read it with care
  state.talk.push(talk);
  if (state.talk.filter((x) => !x.quiet).length === 1) count('answered');
  if (!seen) bubble(words, lang);
  d.answer(reply, now());
  const t0 = performance.now();
  try {
    const r = await post('/api/reply', { who: state.who, flight: state.n, tongue: state.tongue, said: words, ...(round > 1 && { round }), ...(((round === 2 && !state.winded) || state.said?.round > 2) && { first: state.said?.text }), ...(d.only && round === 5 && !d.urged && { only: true }), ...(round === 5 && d.urged && { pushed: d.urged.asks.slice(0, 2), first: d.urged.asks[2] }), ...(d.wondered && round !== 4 && { wondered: true }), ...(heavy && { heavy }), ...(state.winded && { worked: true }), ...(state.recalled && { recalled: [state.recalled.text, state.recalled.sig] }), ...((round === 5 || (round === 4 && d.memory.back)) && { now: today() }) });
    const j = await r.json();
    if (r.ok) clearTimeout(unheard);
    if (j.mood === 'distress') return stopEverything(words); // even if they have just left the seat
    if (!r.ok) throw new Error(j.error);
    if (d !== state.director) return;
    if (j.english && bare(j.english) !== bare(words)) calls.push({ what: 'Mayura put your words into English, so that Prism could read them too', ms: j.ms.english, note: { english: j.english } });
    if (!j.ours) calls.push({ what: 'Sarvam Prism listened for how you are and how it lands on them', ms: j.ms?.prism ? j.ms.prism - (j.ms.english || 0) : performance.now() - t0, note: j });
    if (j.ms?.read) calls.push({ what: 'Sarvam 105B read them too, only to see whether you are all right', ms: j.ms.read });
    if (j.ms?.written) calls.push({ what: `Sarvam 105B, GLM, DeepSeek and Gemma wrote ${j.tries > 1 ? `${j.tries} answers` : 'an answer'} at the same time`, ms: j.ms.written });
    if (j.plan && !j.plan.none) calls.push({ what: 'The same four read the day and the hour of your next workout in it, and voted. That is for your calendar' + (j.plan.every ? '. They also read that you always go on these days, so nobody has to ask you every time' : ''), ms: j.ms.booked });
    if (j.went !== undefined) calls.push({ what: `And whether you were at the last one. ${j.went ? 'You were' : 'You were not'}, as far as they can tell. That box can be ticked by hand, too`, ms: j.ms.booked });
    if (j.honest) calls.push({ what: 'Prism noticed that you asked whether this is real. Nobody makes that answer up, so it was the one that we wrote', ms: j.ms.checked });
    else if (j.ms?.checked) calls.push(picked(j));
    if (j.gentle) state.care = true; // it sounded heavy, but nobody was sure. The story goes on without jokes about it, and the card has a number to call
    // only plain, calm words are kept for the boarding pass and for the next flight
    if (j.mood === 'ok' && !doubtful && !heavy && !j.gentle && (j.ours || (j.feel?.distress ?? 1) < 0.2)) { if (j.honest) talk.honest = true; else { state.said = { text: words, en, round, ...seen, plan: (j.plan && theDay(j.plan)) || undefined, every: j.plan?.every, none: j.plan?.none && !j.asks, home: Boolean(j.plan?.none) }; if (state.said.plan) { if (state.said.every) { state.said.plan = asAlways(state.said.plan); goWeekly(state.said.every, state.said.plan, undefined, state.winded); } jot(state.said.plan, state.who, undefined, { said: words, round, title: seen?.title, ...otherWords(words) }); bubble(seen ? '' : words, lang, state.said.plan); } else if (state.said.none) jot(null); if (round === 4) { state.went = j.went; d.told = Boolean(state.said.plan); } if (!seen) follow(d, words, round, j.answer); } talk.keep = true; } // "are you real?" is nothing that they have to remember
    if (j.mood !== 'ok') {
      reply.line = j.mood; // rude, alarm or what: there is a recorded answer for each
      d.soothed(j.mood === 'what' ? 0 : -1, now());
      return;
    }
    // when nothing written tonight is good enough, a recorded line has to fit whatever you said. On the first question of the
    // first flight that is an offer to breathe together, later a nod. Both are too light for heavy words, and then they only say that they are here
    reply.fallback = j.gentle || heavy || (j.feel?.distress ?? 0) >= 0.2 ? 'here' : round !== 2 && state.n === 1 ? 'honest' : 'hm';
    d.soothed(j.feel?.soothing ?? 0, now());
    if (j.resting) calls.push({ what: 'So many people have flown today that the live voice is resting, so this answer was a recorded one', ms: 0 });
    if (!j.answer) { reply.line = reply.fallback; return; } // the small print stays until they speak. If it went at once, it would look like something had broken
    const t1 = performance.now();
    if (j.later) perform(j.later, 'later').then((l) => {
      reply.callback = l;
      calls.push({ what: 'Sarvam text to speech whispered the line for falling asleep', ms: performance.now() - t1 });
    }).catch(() => {});
    const { by, crowded } = j;
    if (j.asks) reply.asks = [j.answer.text, j.answer.sig, words]; // you have named no day, so they ask once more
    reply.words = { text: j.answer.text, en: j.answer.en, by, crowded, seconds: toRead(j.answer.text) }; // a good answer is not lost because of a voice
    try {
      Object.assign(reply, await perform(j.answer, 'answer'), { by, crowded, ready: true });
      calls.push({ what: 'Sarvam text to speech performed that line', ms: performance.now() - t1 });
    } catch (e) {
      Object.assign(reply, reply.words, { ready: true });
      calls.push({ what: 'The voice did not come this time, so you could only read that line', ms: performance.now() - t1, note: plainly(e) });
    }
  } catch (e) {
    if (doubtful) { clearTimeout(unheard); return stopEverything(words); }
    if (d !== state.director) return;
    progress('');
    reply.line = reply.fallback;
    calls.push({ what: 'No live answer this time, so a recorded one was used', ms: performance.now() - t0, note: plainly(e) });
  }
}

/** Before long they will ask when you work out next. Whoever has heard them ask it on another evening gets a new question, one that follows from what they have just said.
 *  It has about half a minute. When it comes too late, or is not good enough, they ask it the way it was recorded. mine: what they are answering you just now, so that the two fit. */
async function follow(d, words, round, mine) {
  if (state.n < 2 || d.following || d.told || !d.plan.includes('next', d.step)) return;
  const { calls } = state;
  const t0 = performance.now();
  try {
    const r = await post('/api/next', { who: state.who, flight: state.n, tongue: state.tongue, said: words, round, ...(state.winded && { worked: true }), ...(round === 4 && state.recalled && { recalled: [state.recalled.text, state.recalled.sig] }), ...(mine?.sig && { mine: [mine.text, mine.sig] }) });
    const j = await r.json();
    if (d !== state.director || !j.answer) return;
    const line = { ...(await perform(j.answer, 'answer')), by: j.by };
    if (d !== state.director || state.care) return;
    d.following = line;
    calls.push({ what: `Their next question, so that it follows from your answer: by ${j.by}, picked by Prism and Clef, and the voice`, ms: performance.now() - t0, note: { asks: j.answer.text, en: j.answer.en } });
  } catch {} // there is a recorded one
}

/** Who picked the line, for the flight recorder. In English nobody has to look for words that do not exist. */
const picked = (j) => ({ what: `Prism read them before anybody heard one${j.crowded ? '. It was crowded, so nobody else voted, and it' : `${/^en/.test(state.tonight.lang) || !(j.tries > 1) ? '' : ', DeepSeek and Sarvam 105B looked for wrong words'}, and together with Clef it`} picked ${j.by ? `the one by ${j.by}` : 'none of them'}`, ms: j.ms.checked, note: { picked: j.answer?.text, en: j.answer?.en } });

/**
 * You said nothing, and that is fine. But they have watched how you breathe. How many seconds a breath of yours took at first
 * and takes now, the day and the hour go to the same writers and the same readers as an answer. None of your words, because there are none.
 */
export async function notice(d) {
  const mine = d.breath.cycles.filter((c) => c.byHand && !c.answered && c.total < 15);
  const [first, last] = [mine[0], mine.at(-1)];
  if (mine.length < 2 || state.feel || d.tried || !d.talks || !d.withYou() || last.kind === 'rushed' || (!d.winded && last.total < 4.5)) return; // what the phone feels on your belly never leaves the page
  const at = new Date();
  const { calls } = state;
  const t0 = performance.now();
  try {
    const r = await post('/api/reply', { who: state.who, flight: state.n, tongue: state.tongue, breaths: [...[Math.min(first.total, last.total), last.total].map(Math.round), at.getHours(), asCalled(at).getDay()], ...(d.only && d.plan.includes('next') && { only: true }), ...(d.worked && { worked: true }) });
    const j = await r.json();
    if (d !== state.director || !j.answer || d.reply || state.care) return; // you have said something after all
    calls.push({ what: `You said nothing, so Sarvam 105B, GLM, DeepSeek and Gemma wrote ${j.tries > 1 ? `${j.tries} lines` : 'a line'} about how you breathe`, ms: j.ms.written }, picked(j));
    const t1 = performance.now();
    const line = { ...(await perform(j.answer, 'answer')), by: j.by, crowded: j.crowded };
    calls.push({ what: 'Sarvam text to speech performed that line', ms: performance.now() - t1 });
    if (!state.care) d.noticed = line; // for their next breath out
    if (j.later) perform(j.later, 'later').then((l) => { line.callback = l; }).catch(() => {}); // without it they mumble a recorded line
  } catch (e) { // then the story simply goes on
    if (d === state.director) calls.push({ what: 'No live line about your breathing this time', ms: performance.now() - t0, note: plainly(e) });
  }
}

/** The question waits while you look for a photo or talk. Whoever breathes on in front of a prompt or a picker is not busy with it any more. */
function keepOpen(d, talking = () => false) {
  const from = d.presses;
  const id = setInterval(() => { if (d === state.director && d.open && (talking() || d.presses < from + 2)) d.touch(now()); else clearInterval(id); }, 500);
  return id;
}

/** All the ways to answer. They take longer to read than a question, so it waits. */
export function moreWays() {
  $('ask').classList.remove('brief', 'slim');
  backToIt();
  const reading = keepOpen(state.director);
  setTimeout(() => clearInterval(reading), 12_000);
}

/** While you look for a photo the question waits. */
export function pickPhoto() {
  const d = state.director;
  if (!d?.open) return;
  clearInterval(state.picking);
  state.picking = keepOpen(d);
  $('photo').click();
}

const UNHEARD = 'That did not get through. Say it, or type it';
const oh = (key, english) => Object.assign(new Error(english), { key }); // something to say on the card, in the language of the page

/** A photo instead of words. It is a drawing at once, Gemma says what is in it, and then it is an answer like any other. */
export async function showPhoto(file) {
  const d = state.director;
  const b = $('b-photo');
  if (!file || !d?.open || b.disabled) { clearInterval(state.picking); return; }
  const gone = () => state.director !== d || !d.open;
  try {
    b.disabled = true;
    state.cabin.revive(); // a camera takes the sound away on some phones
    const { photo, print, small } = await develop(file).catch(() => { throw oh('photo_again', 'That one would not open. Try another photo'); });
    if (gone()) return;
    holdUp(print);
    say(b.querySelector('b'), 'One moment');
    b.querySelector('span').textContent = '';
    const t0 = performance.now();
    const r = await Promise.race([post('/api/look', { who: state.who, photo }), pause(12_000).then(() => { throw new TypeError('too long'); })]);
    const j = await r.json();
    if (j.mood === 'distress') return stopEverything();
    if (gone()) return;
    if (!r.ok) throw oh('failed', r.status === 429 ? j.error : UNHEARD);
    state.calls.push({ what: 'Gemma 4 looked at your photo', ms: performance.now() - t0, note: j.text ? { saw: j.seen } : null });
    if (j.mood === 'unclear') throw oh('photo_again', 'Too dark in here to make that out. Try another photo');
    if (j.mood) { lower(); d.answer((state.reply = { line: 'what' }), now()); return; } // some things nobody has to look at
    if (j.gentle) state.care = true;
    if (j.title) $('print').lastElementChild.textContent = j.title; // now you know what they are looking at
    await tell(j.text, 'en', '', { print, small, title: j.title }, Boolean(j.gentle));
  } catch (e) {
    lower();
    if (!gone()) sorry(e.key || 'failed', e.key ? e.message : UNHEARD);
  } finally {
    clearInterval(state.picking);
    b.disabled = false;
    if (!gone()) labels();
  }
}

/** Of a photo they remember what you have written under it, and not every button on the treadmill. */
const inShort = (said, title) => (/^\([^)]*\) /.test(said) && title ? `${said.slice(0, said.indexOf(')') + 2)}${title}` : said).slice(0, 240);

/** What the server has to know, so that somebody can come back to an earlier flight. If you told them two things, it picks the one that was still ahead of you.
 *  last: that flight, see knownTo in log.js. When it was with somebody else, they have only heard about it. at: when they are going to say it. worked: you come straight from a workout by then. */
function comingBack({ id, n }, last, at, worked) {
  const from = last.who !== id && last.who;
  const { ago, plan, ...due } = backThen(last, at, worked);
  const date = plan && ((last.tapped && (due.over || !last.said)) || (from && last.round !== 5)) && [theirs('workout'), onThatDay(plan)]; // tapped on the card. It is a sentence only now, and until that day they come back to what you said
  const said = date ? (date[0] ? date.join(': ') : `My next workout is on ${date[1]}`) : inShort(last.said, last.title);
  const round = date || (plan && last.round === 4) ? 5 : last.round; // some name the next one when they are asked about the last one
  return { who: id, flight: n, tongue: state.tongue, said, ...(from && { from }), ...(!date && !from && last.also && { also: [inShort(last.also[0], !last.said.startsWith('(') && last.title), last.also[1]] }), ...(last.asked && { asked: last.asked }), ...(last.winded && { worked: true }), ...(round === 5 && due), again: [last.n, round, ...ago] };
}

/** On a later flight, ask for one line about what you said last time. It has about a minute to arrive. */
export async function recall(d, f, last) {
  const t0 = performance.now();
  const { calls } = state;
  d.recalling = true;
  try {
    const over = last.plan && !ahead(last, Date.now(), state.winded);
    const r = await post('/api/reply', { ...comingBack(f, last, Date.now(), state.winded), ...(state.winded && { panting: true }) });
    const j = await r.json();
    if (d !== state.director) return;
    if (j.mood === 'distress') { if (last.said) forget(last.said); return stopEverything(last.said); }
    if (!r.ok) throw new Error(j.error);
    if (!j.answer) { calls.push({ what: 'Your last answer was read again, but the line about it was not good enough to say', ms: performance.now() - t0, note: j }); return; }
    d.memory = { ...(await perform(j.answer, 'answer')), by: j.by, asks: j.asks, back: over ? last.plan.at : 0 }; // once you have heard it, nobody asks about that workout again
    calls.push({ what: `${last.who === f.id ? 'Remembering your last flight' : 'What they have heard about you at the gate'}: Prism, ${j.by || 'the writers'} and the voice`, ms: performance.now() - t0, note: j });
  } catch (e) { // the recorded line covers for it
    if (d === state.director) calls.push({ what: 'They could not remember it live this time, so a recorded line was used', ms: performance.now() - t0, note: plainly(e) });
  } finally { d.recalling = false; }
}

/** The card says that they will ask how your workout went. This is what they are going to say on that evening, written and spoken now. It is only a rehearsal, and nobody remembers it.
 *  id: who is going to ask, n: on which of their flights, last: the one on which you spoke of it */
export async function rehearse(id, n, last) {
  const t0 = performance.now();
  const { calls } = state;
  const r = await post('/api/reply', comingBack({ id, n }, last, eveningAfter(last.plan)));
  const j = await r.json();
  if (j.mood === 'distress') { if (last.said) forget(last.said); stopEverything(last.said); return null; }
  if (!r.ok || !j.answer) throw new Error(j.error || 'no line was good enough');
  const line = await perform(j.answer, 'answer', id).catch(() => j.answer);
  calls.push({ what: `The question for that evening: Prism, ${j.by || 'the writers'}${line.buffer ? ' and the voice' : '. The voice did not come through'}`, ms: performance.now() - t0, note: j });
  return line;
}

/** You have ticked a workout on the ticket, and whoever waits at the gate says something to it, written and spoken just now. It is no flight, so nobody remembers it.
 *  what: in English, whatever they speak. state.cabin has to be awake */
export async function remark(id, n, what) {
  const r = await post('/api/reply', { who: id, flight: n, tongue: state.tongue, said: what, round: 4 });
  const j = await r.json();
  if (!r.ok || !j.answer) throw new Error(j.error || 'no line was good enough');
  return { by: j.by, ...(await perform(j.answer, 'answer', id).catch(() => j.answer)) };
}

/** Something went wrong, and there are other ways to answer. Where a phone hides the small print, it shows this. */
function sorry(key, english) {
  $('live').textContent = word($('ask-how'), key, english);
  $('ask').classList.remove('brief', 'slim');
  $('ask').classList.add('sorry');
  if (key === 'no_mic') $('b-mic').hidden = state.deaf = true; // no button for something that does not work
}

export async function speakUp() {
  const b = $('b-mic');
  if (state.mic) { if (performance.now() - state.mic.since > 1200) state.mic.stop(); return; } // sometimes it has just begun to listen by itself, and then your tap means "yes, listen" and not "stop"
  const d = state.director;
  const mic = (state.mic = Object.assign(new Mic(), { since: performance.now() }));
  const { cabin } = state;
  let waiting;
  try {
    backToIt();
    cabin.listening = true; // the engine first, so that the microphone never hears it at its loudest
    word(b, 'wait', 'One moment');
    d.touch(now());
    waiting = keepOpen(d, () => mic.rec); // the question stays open while you talk, but not for a prompt that nobody answers
    const blob = await mic.listen({ pause: state.winded ? 1900 : 1500, onOpen: () => { b.classList.add('on'); $('live').textContent = word(b, 'listening', 'Listening'); } }).finally(() => {
      cabin.listening = false;
      if (state.director === d && !state.held) cabin.revive(); // like a camera, a microphone takes the sound away on some phones
    });
    word(b, 'wait', 'One moment');
    if (state.director !== d || !d.open) return;
    if (!blob) { sorry('nothing', 'I heard nothing. Speak again, or type it'); return; }
    const t0 = performance.now();
    const r = await post('/api/hear', { who: state.who, audio: await toBase64(blob) });
    const j = await r.json();
    if (inTrouble(j.text)) return stopEverything(j.text);
    if (state.director !== d || !d.open) return;
    if (!r.ok) throw new Error(j.error);
    state.calls.push({ what: 'Saaras v4 wrote down what you said', ms: performance.now() - t0, note: { heard: j.text, lang: j.lang } });
    if (j.text) await tell(j.text, j.lang);
    else sorry('loud', 'The engine was too loud. Try typing it');
  } catch (e) {
    if (e?.name === 'NotAllowedError' || e?.name === 'NotFoundError') sorry('no_mic', 'No microphone here, but you can type'); else sorry('failed', 'That did not get through. Try typing it');
  } finally {
    clearInterval(waiting);
    mic.release();
    if (state.mic === mic || !state.mic) { state.mic = null; b.classList.remove('on'); labels(); }
  }
}

/** Get off the plane at once: no sound, no late answers, no microphone. */
export function clearCabin() {
  state.flightNo++;
  ask(false);
  state.mic?.cancel();
  state.feel?.stop();
  state.feel = null;
  const c = state.cabin;
  c?.quiet();
  c?.end(0.8);
  setTimeout(() => { if (state.cabin === c && state.screen !== 'flight') c?.ctx.suspend(); }, 1600);
  state.director = null;
  $('caption').hidden = $('hint').hidden = $('mine').hidden = $('slept').hidden = true;
  lower();
  Object.assign(view, { sleep: 0, dawn: 0, sign: true, lids: 0, yawn: 0 });
}

// the same sentence for people who do not have the head for English right now. Whoever sits next to you picks the language
const CLOSER = {
  'hi-IN': 'हम कहानी यहीं रोकते हैं। किसी से बात करना अच्छा रहेगा। 14416, मुफ़्त, दिन हो या रात।',
  'ta-IN': 'கதையை இங்கேயே நிறுத்திக்கொள்வோம். யாரிடமாவது பேசுங்கள். 14416, இலவசம், எந்த நேரமும்.',
  'ml-IN': 'കഥ ഇവിടെ നിർത്താം. ആരോടെങ്കിലും സംസാരിക്കൂ. 14416, സൗജന്യം, ഏത് സമയത്തും.',
};

/** The flight stands still behind the help card: no sound, no clock, no microphone, and nothing of what you said is kept or answered. */
function hold(d) {
  state.held = true;
  state.care = true; // whatever you say next, the landing card has the number to call
  ask(false);
  lower();
  state.cabin.ctx.suspend();
  if (d.reply && !d.reply.line) d.reply.line = 'hm'; // if you fly on, they nod. Nobody makes a joke about it
  d.noticed = null;
  if (!state.talk.at(-1)?.them) state.talk.pop();
  $('caption').hidden = $('hint').hidden = $('mine').hidden = $('slept').hidden = true;
}

/** You are all right after all. They are still sitting there, and the question, if there was one, is still open. */
export function flyOn() {
  const d = state.director;
  state.held = false;
  state.cabin.revive();
  d.goOn(now());
  if (d.open) ask(true);
}

/** Real life comes first. In the air the flight stands still at once. On the ground the card simply opens on top of the stub. */
/** words: what you have just said, if that is why. When it is the body, a doctor and 112 come first, and otherwise the helpline. */
export function stopEverything(words = '') {
  const inTheAir = state.screen === 'flight' && state.director;
  if (inTheAir) hold(state.director);
  else {
    if (state.screen !== 'landed') {
      clearCabin();
      view.shake = 0;
      view.fear = state.nerves = 0.1;
      show('ticket');
    } else state.cabin?.quiet();
    state.said = state.answered = state.reply = state.rehearsal = null; // never kept, never repeated, and nobody talks while you read the card
    state.talk = [];
  }
  $('b-out').hidden = !inTheAir;
  if (inTheAir) { put($('b-ok'), 'ok', 'I am all right, fly on'); put($('b-out'), 'out', 'Leave the flight'); }
  else word($('b-ok'), 'ok_back', 'I am all right, go back');
  const { lang } = state.tonight, body = bodily(words);
  const local = body || theirs('h_title') ? '' : CLOSER[lang]; // the whole card is in the language of the page already
  $('h-local').hidden = !local;
  $('h-local').lang = tag(lang);
  $('h-local').textContent = local || '';
  $('h-doctor').hidden = !body;
  $('h-breathe').hidden = $('h-person').hidden = body; // "if it does not pass" is 112 then, and no helpline for the mind
  const [mind, emergency] = ['14416', '112'].map((n) => $('h-calls').querySelector(`[href="tel:${n}"]`));
  mind.className = body ? 'box' : 'go';
  emergency.className = body ? 'go' : 'box';
  $('h-calls').append(...(body ? [emergency, mind] : [mind, emergency]));
  $('help').returnValue = '';
  if (!$('help').open) $('help').showModal();
  $('h-title').focus();
  state.helpAt = performance.now();
}
