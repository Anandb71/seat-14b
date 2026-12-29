// The boarding pass: who sits next to you, and which of their three flights this is.
import { Pen } from './ink.js';
import { drawPassenger, LOOKS } from './passenger.js';
import { CAST, CAST_IDS, FLIGHTS, SKIPPED, TONGUES, clipList, flight, tape, tapes } from './cast.js';
import { ahead, calmAfter, comparable, evening, fillWeek, heardOf, isWeekly, keepList, knownTo, midway, paces, readLog, theDay, theOneAt, toCome, tonight, upcoming, workout, workouts } from './log.js';
import { ALL, arc, arcWords, dayName, longDay, shortDay, twelve, unflown } from './nights.js';
import { keepWords, packEverybody, packed, packedNow, recordingOf } from './pack.js';
import { clock, dress, fetchWords, fixedDays, nameOf, news, onThatDay, pageLang, pair, phone, put, speak, stop, tag, usual, theirs, wants, word, words, yours } from './tongue.js';
import { boxes } from './went.js';
import { ringing } from './bell.js';
import { caller } from './ring.js';
import { Cabin } from './sound.js';
import { remark } from './talk.js';
import { MOVES } from './moves.js';
import { $, cap, online, state, still, view } from './state.js';

/** Your flights with somebody. Three breaths at the gate are not a flight. */
export const pastWith = (id) => readLog().filter((f) => f.who === id && !f.short);
const open = (id) => unflown(readLog(), id);

/** The story moves on every time you fly: out, home, and the night they become the calm one. */
export const nextFlight = (id) => open(id) ?? FLIGHTS;

/** The next person whose story you have not finished, starting after this one. */
export function somebodyNew(id) {
  const from = CAST_IDS.indexOf(id);
  return [...CAST_IDS.slice(from + 1), ...CAST_IDS.slice(0, from)].find(open) || null;
}

/** Who is waiting when you open the app: the one you flew with last, or somebody new once their story is told. */
export function waiting() {
  const last = readLog().filter((f) => Object.hasOwn(CAST, f.who)).at(-1);
  if (!last) return undefined;
  return open(last.who) && last.n !== FLIGHTS ? last.who : somebodyNew(last.who) || last.who;
}

export function castPicker(first) {
  for (const id of CAST_IDS) {
    const who = CAST[id];
    const label = document.createElement('label');
    label.className = 'face';
    label.innerHTML = `<input type="radio" name="who" value="${id}"><canvas width="150" height="150" aria-hidden="true"></canvas><span>${who.name}</span><em></em>`;
    const input = label.querySelector('input');
    input.checked = id === first;
    input.addEventListener('change', () => choose(id));
    $('cast').append(label);
    const c = label.querySelector('canvas').getContext('2d');
    c.fillStyle = '#cfc3d0';
    c.fillRect(0, 0, 150, 150);
    c.translate(74, id === 'naina' ? 92 : 84);
    c.scale(0.36, 0.36);
    const p = new Pen(c);
    p.begin(0.05, 5);
    drawPassenger(p, LOOKS[id], { fear: 0.18, look: [0.2, 0], breath: 0.2, t: 1 });
  }
}

/** Everything on the ticket that is there in every language. */
function translate() {
  const { tongue } = state;
  dress();
  $('t-film').href = tongue && tongue !== 'en' ? `/film/?speak=${tongue}` : '/film/'; // it was dubbed into all of them
  CAST_IDS.forEach((id) => {
    word(document.querySelector(`#cast input[value="${id}"] ~ span`), `${id}.name`, CAST[id].name);
    const { lang, langNative } = TONGUES[tongue] || CAST[id];
    const em = document.querySelector(`#cast input[value="${id}"] ~ em`);
    em.textContent = langNative;
    em.lang = tag(lang);
  });
  put($('b-board'), 'board', 'Take seat 14B');
  flightTime();
  put($('b-three').lastElementChild, 'three', 'Three breaths, half a minute');
  put($('b-worked').lastElementChild, 'worked', 'I just worked out');
  put($('b-belly').lastElementChild, 'belly', 'Lie down, phone on your belly');
  put($('s-seats'), 'seats', 'Who is in 14A?');
  for (const [id, key, english] of [['s-calm', 'calm', 'Start calmer'], ['s-listen', 'hear', 'Just listen'], ['s-long', 'five', 'Five minutes']]) put($(id).nextElementSibling, key, english);
  const care = ['practice', 'gently', 'person'].map((k) => words(k)).join(' ').trim(); // the part of the small print that everybody has to be able to read
  $('t-gently').hidden = !care;
  $('t-fine').hidden = !!care;
  $('t-gently').textContent = care;
  if (care) $('t-gently').lang = tag(TONGUES[tongue].lang);
}

/** Two minutes, or five. On the pass, and on the button, because that is what everybody wants to know before they sit down. */
export function flightTime() {
  const long = document.createElement('i');
  $('b-board').querySelector('i')?.remove();
  for (const el of doneSoFar() ? [long] : [$('t-time'), long]) word(el, 'minutes', '{a} minutes', { a: $('s-long').checked ? 5 : 2 });
  $('b-board').append(long);
}

/** The language somebody speaks tonight: the one you have picked for everybody, or their own. */
const spoken = (id) => state.tongue || Object.keys(TONGUES).find((code) => TONGUES[code].lang === CAST[id].lang);

/** The one you are about to hear, then the ones of your phone, then the rest. On a phone they lie on one line, and not all of it is on the screen. */
const inOrder = (first) => [...new Set([usual() || spoken(first), ...(navigator.languages || []).map((l) => l.slice(0, 2).toLowerCase()), 'hi', 'en', 'ta', 'te', 'kn', 'ml', 'mr', 'bn', 'gu', 'pa', 'or'])].filter((code) => Object.hasOwn(TONGUES, code));

/** Every language in its own letters, and the first ticket of the day. A language that does not arrive leaves everything as it was. */
export async function tonguePicker(first, n) {
  const list = $('s-tongue');
  for (const code of inOrder(first)) {
    const t = TONGUES[code];
    const label = document.createElement('label');
    label.innerHTML = '<input type="radio" name="tongue"><span></span>';
    const [input, span] = label.children;
    input.value = code;
    input.setAttribute('aria-label', t.langName);
    span.textContent = t.langNative;
    span.lang = tag(t.lang);
    list.append(label);
  }
  let wish = ['', false]; // the language that was asked for last, and whether you asked for it yourself
  const change = async (tongue, keep) => {
    wish = [tongue, keep];
    const here = await fetchWords(tongue).then(() => true, () => false);
    if (state.screen !== 'ticket' || wish[0] !== tongue) return; // they are in the air by now, or they have picked another one
    if (here) speak(tongue, { keep }); else wish = [state.tongue, false];
    translate();
    packButton();
    choose(state.who, state.n);
    if (!here) $('t-speaks').textContent = $('live').textContent = 'That language needs a network the first time. Try again when there is one.';
  };
  // The page comes in the language you tap. Only their own one is no dub: on an English phone that first brings everybody back into their own
  // language with the page in English, and a second tap puts the page into it as well
  list.onclick = ({ target: { value } }) => {
    const [asked] = wish; // the last one, also while its words are still on their way
    if (!value || value === asked) return;
    const own = TONGUES[value].lang === CAST[state.who].lang;
    change(own && asked && !phone() ? '' : value, true);
  };
  document.addEventListener('screen', () => { if (state.screen === 'ticket' && wish[0] !== state.tongue) change(...wish); }); // it came while they were in the air
  const usually = usual();
  translate();
  choose(first, n, !usually); // at once, so that nobody looks at an empty ticket. The voices wait until we know in which language
  if (usually) await change(usually, false);
  else packButton();
  settled = true;
}
let settled = false; // the row of languages only slides when somebody can see why

/** Right under the button, because nobody should be surprised by it: what you are going to hear. */
const speaks = (f) => `Sound on. ${cap(f.they)} speaks ${f.langName} in a Sarvam AI voice${f.lang === 'en-IN' ? '' : ', with English on screen'}. Or pick another:`;

/** What nobody expects from a breathing exercise. [theirs, english] */
export const knows = ({ id, they }) => [words(`${id}.knows`) || words(`knows_${they}`), `${cap(they)} asks when your next workout is, and that evening how it went.`];

/** Why somebody who is afraid of flying has anything to do with your workout. It is the first thing that anybody reads here, one half of it on each line. */
function deal(el, { id, they }) {
  const [him, he] = they === 'he' ? ['him', 'He'] : ['her', 'She'];
  pair(el, words(`${id}.deal`) || words(`deal_${they}`), `You calm ${him} down. ${he} gets you to the gym.`);
  halves(el);
}
/** Each half of it on a line of its own, if it fits. */
function halves(el, end = /(?<=[,.]) /) {
  const big = el.querySelector('.theirs') || el;
  big.replaceChildren(...big.textContent.split(end).flatMap((half) => [Object.assign(document.createElement('span'), { className: 'half', textContent: half }), ' ']));
}

/** Your workout is over, and whoever sits next to you tonight has heard of it. Then that is the first thing on the ticket, until you have ticked it. [theirs, english], or nothing */
function wonders({ id, n }) {
  const f = online() && knownTo(id, n);
  return f?.plan && !ahead(f) && typeof f.plan.went !== 'boolean' ? wants(id, f.plan) : null;
}

let atTheGym = '';
/** "He gets you to the gym." And there he is, at a machine, once, small and without a word. who: only on your very first visit. */
function gym(who) {
  const c = $('t-fit');
  c.hidden = !who;
  if (!who || who === atTheGym) return;
  atTheGym = who;
  import('./figures.js').then((f) => { if (who === atTheGym) f.show(c, 'lat', who, { calm: still, play: 700 }); }).catch(() => { c.hidden = true; });
}

const doneSoFar = () => workouts().filter((w) => w.went).length;
const thisEvening = () => evening(Date.now()).toDateString();
/** You have just ticked it. Then the big words say what that means, and not what you could do tonight. [theirs, english] */
function ticked({ went }) {
  const n = doneSoFar();
  if (went) return [words('done_nth', { a: n }), `Workout number ${n} is done!`];
  const next = upcoming()?.plan, mine = words('no_matter'), day = next && `${onThatDay(next)}${stop()}`;
  if (next) return [mine && `${mine} ${words('workout')}: ${day}`, mine ? 'It happens.' : `It happens. Next: ${day}`];
  return [mine && `${mine} ${words('instead')}`, 'It happens. When do you go instead?'];
}
/** And here are the days for it. One tap, and it is in the book, at the hour that you had. w: the one you have skipped */
function otherDays({ at, hour }) {
  const list = theOneAt(at)?.plan.list, untouched = list && !list.done.length ? list : undefined; // what was written for that evening is still good for another one
  const d = new Date(at), two = (x) => String(x).padStart(2, '0'), lang = pageLang();
  const box = Object.assign(document.createElement('span'), { className: 'pick' });
  box.setAttribute('role', 'group');
  box.append(...[1, 2, 3, 4, 5].map((days) => theDay({ days, ...(hour && { time: `${two(d.getHours())}:${two(d.getMinutes())}` }) })).filter(Boolean).map((plan) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', lang, textContent: dayName(plan.at, lang, true) });
    b.setAttribute('aria-label', onThatDay(plan));
    b.onclick = () => { keepList(untouched, plan, state.who); choose(state.who, state.n, false); $('b-plan').focus({ preventScroll: true }); };
    return b;
  }));
  return box;
}

const DAY = { legs: 'leg day', push: 'chest day', pull: 'back day' };
/** And whoever sits there says something to it: a laugh at once, and then a line of their own. w: the workout, see workouts() in log.js */
async function hears(w) {
  const { who, n } = state, mine = (state.ticked = { who, went: w.went, at: w.at, hour: w.hour, on: thisEvening() });
  if (w.went) view.grin = view.ease = 1;
  const next = !w.went && upcoming(), left = next && !next.plan.list && theOneAt(w.at)?.plan.list;
  if (left && !left.done.length) keepList(left, next.plan, who); // you go on fixed days, and what was written for this evening is still good for the next one
  view.lookTo = [0.75, 0.05]; // at you
  if (!online()) return choose(who, n, false);
  state.cabin?.close();
  const cabin = (state.cabin = new Cabin()), awake = cabin.wake(); // while the finger is still on it, or a phone stays silent
  mine.line = { text: '\u2026' };
  choose(who, n, false);
  const { focus, moves, done } = workouts().find((x) => x.at === w.at)?.list || {}, did = w.went && done?.length ? moves.filter(([id]) => done.includes(id) && !['warm', 'calm'].includes(MOVES[id].for)).slice(0, 2).map(([id]) => MOVES[id].name.toLowerCase().replace(/,.*/, '')).join(' and ') : '';
  mine.line = await remark(who, n, w.went ? `Yes, I went.${DAY[focus] ? ` It was ${DAY[focus]}.` : ''}${did ? ` I did ${did}.` : ''}` : SKIPPED).catch((e) => { console.error('remark', e.message); });
  if (mine.line) heardOf(w); // and then nobody asks on the plane whether it has happened
  if (state.ticked !== mine || state.cabin !== cabin || state.screen !== 'ticket') return; // you are on the plane by now, or you have ticked another one
  choose(who, n, false);
  if (!mine.line?.buffer) return;
  await awake;
  if (w.went) view.grin = 1;
  if (state.sound) cabin.speak(mine.line.buffer);
  setTimeout(() => { if (state.cabin === cabin && state.screen === 'ticket') cabin.ctx.suspend(); }, (mine.line.seconds + 1) * 1000); // a phone need not keep its loudspeaker awake for the rest of the evening
}

/** Whoever has been to the gym reads that first: how many times it is by now, and when it goes on. One half on each line, like the deal that they have read before it. [theirs, english], or nothing */
function tally() {
  const n = doneSoFar(), next = upcoming()?.plan, mine = words('done_nth', { a: n });
  if (!n) return null;
  const day = (lang, english) => `${dayName(next.at, lang)}${next.hour ? `, ${clock(next.at, english)}` : ''}`;
  return [mine && `${mine} ${words('workout')}: ${next ? day(pageLang()) : words('when')}`, `${n > 1 ? `${n} workouts` : 'One workout'} done! ${next ? `Next: ${day('en-IN', true).replace('Tomorrow', 'tomorrow')}` : 'When is the next one?'}`];
}

/** Some boxes are ticked, so nobody asks about the shoes any more. Whoever is through, with all of it or without the last two, sits down now. [theirs, english], or nothing */
function halfway() {
  const plan = midway(), [a, name] = [nameOf(state.who), CAST[state.who].name].map((n) => n.split(' ')[0]);
  if (!plan) return null;
  const { list: { moves, done } } = plan;
  return [words('plan_cool') && `${done.length}/${moves.length} \u2713 ${words('plan_cool', { a })}`, `${done.length} of ${moves.length} done. Now two slow minutes with ${name}?`];
}

const HOUR = 36e5;
/** Your next workout is today. Then the ticket begins with that, and your plan is the black button. Whoever still wants to know about the last one waits, as long as this one is less than three hours away. [theirs, english], or nothing */
function workday(due) {
  const plan = upcoming()?.plan, left = plan?.at - Date.now();
  if (!plan || evening(plan.at).toDateString() !== evening(Date.now()).toDateString() || (due && left > 3 * HOUR)) return null;
  const day = (lang, english) => `${dayName(plan.at, lang)}${plan.hour ? `, ${clock(plan.at, english)}` : ''}`;
  return plan.hour && left < HOUR ? [words('bell_shoes', { b: clock(plan.at) }), `Your workout is at ${clock(plan.at, true)}. Are the shoes on?`] : [words('workout') && `${words('workout')}: ${day(pageLang())}`, `Your next workout: ${day('en-IN', true).toLowerCase()}`];
}

/** Everything on the ticket that comes from the clock: which day it is, how long until your next workout, whether you are in the middle of it, and which of them are over. */
const theHour = (now) => { const left = (upcoming(now)?.plan.at ?? Infinity) - now; return [evening(now).toDateString(), left < HOUR, left < 3 * HOUR, Boolean(midway(now)), ...workouts(now).map((w) => w.ahead)].join(); };
/** Would the ticket say something else now than it did then, although nothing in the book has changed? */
export const outdated = (then, now = Date.now()) => theHour(then) !== theHour(now);

/** The small line further down: what this is for the first time, and where the twelve nights end every time after. */
function welcome() {
  const log = readLog();
  const end = arc(log).last;
  const theirs = log.length ? words('arc', { a: 1, b: 1 }) && arcWords(log, Date.now(), { words, lang: pageLang() }) : words('twelve', { a: shortDay(end, pageLang()) });
  if (theirs) return theirs;
  const year = [11, 0].includes(new Date().getMonth()) ? 'New Year ' : '';
  if (!log.length) return `Twelve nights, after the gym or before bed, until ${longDay(end).replace(/^.*, /, '')}: a ${year}resolution you can finish.`;
  return end ? `One a night, and the twelfth lands on ${longDay(end)}.` : arcWords(log);
}

/** Whoever comes back reads first how it went last time: what you did, and how soon your breath was slow again. */
function lastTime(f) {
  const log = readLog();
  const last = comparable(log);
  if (!last) {
    const then = pastWith(f.id).at(-1);
    return then ? [words('last_time', { a: words(`${f.id}.${then.asleep ? 'asleep' : 'resting'}`) }), `Last time ${f.name} ${then.asleep ? 'fell asleep' : 'only pretended to sleep'}.`] : null;
  }
  const what = last.winded ? workout(last) : '';
  const calm = Math.round(last.end) < 12 && calmAfter(last.beats);
  const [a, b] = paces(last.start, last.end);
  return [
    words('last_pace') && [words('last_pace', { a: what ? `${what}, ${a}` : a, b }), calm && words('under', { a: calm }), words('today')].filter(Boolean).join(' '),
    `Last time${what ? `: ${what}. You` : ' you'} ${a === b ? `kept a steady ${b} breaths a minute` : `${a > b ? 'came down' : 'went'} from ${a} breaths a minute to ${b}`}${calm ? `, and after ${calm} seconds you were below twelve` : ''}. And today?`,
  ];
}

/** What they have just said to you, in their language. The English stands below it, on a phone only for whoever has not picked that language. */
function said(el, { text, en }) {
  const { lang } = flight(state.who, 1, state.tongue), line = Object.assign(document.createElement('span'), { className: state.tongue ? 'theirs' : 'spoken', textContent: text.length > 1 ? `\u201c${text}\u201d` : text });
  line.lang = tag(lang);
  el.replaceChildren(line, ...(en ? [Object.assign(document.createElement('small'), { lang: 'en', textContent: en })] : []));
}

/** Which of the twelve this is. Two in one evening are two flights, but still one night. */
function place(f) {
  const log = readLog();
  const all = twelve(log);
  const flown = all.filter((x) => x.flown).length;
  const again = all.find((x) => x.who === f.id && x.n === f.n).flown;
  const second = !again && tonight(log) !== flown + 1; // somebody has landed tonight already
  word($('t-when'), 'night_no', again ? 'Flight' : second ? 'Flown' : 'Night');
  const did = doneSoFar(); // how long it takes stands on the button, too, and this is the number that counts
  if (did) { word($('t-time').previousElementSibling, 'workouts', 'Your workouts'); $('t-time').textContent = did; }
  word($('t-of'), 'nth', again ? 'once more' : `${flown + !second} of ${ALL}`, { a: again ? flown : flown + 1 });
}

function voiceList(id) {
  state.manifest[id] ??= fetch(`/voice/${id}.json`)
    .then((r) => { if (!r.ok) throw new Error(r.status); if (id.includes('.')) keepWords(`/voice/${id}.json`); return r.json(); })
    .catch(() => { delete state.manifest[id]; return { clips: {} }; }); // try again next time instead of staying silent
  return state.manifest[id];
}

export async function choose(id, n = nextFlight(id), voices = true) {
  fillWeek(id);
  if (state.ticked?.who !== id || state.ticked.on !== thisEvening()) state.ticked = null; // on a page that stays open for days, the news of Tuesday is no news on Thursday
  state.who = id;
  state.n = n;
  const f = (state.tonight = flight(id, n, state.tongue));
  state.nerves = (state.ticked ? Math.min(f.fear, 40) : f.fear) / 100; // how they look while you read the ticket. Whoever has just heard from you forgets the plane for a moment
  document.querySelector(`#cast input[value="${id}"]`).checked = true;
  const mine = document.querySelector(`#s-tongue input[value="${spoken(id)}"]`);
  mine.checked = true;
  const [line, one] = [$('s-tongue').parentElement, mine.parentElement];
  line.scrollTo({ left: one.offsetLeft - (line.clientWidth - one.offsetWidth) / 2, behavior: still || !settled ? 'auto' : 'smooth' });
  word($('t-speaks'), 'speaks', speaks(f));
  const [, what, pick] = $('t-speaks').textContent.match(/^([^.!?।]+[.!?।][^.!?।]+[.!?।])\s*(.*)$/) || [];
  if (pick) $('t-speaks').replaceChildren(`${what} `, Object.assign(document.createElement('span'), { className: 'pick', textContent: pick })); // where the languages are above it, that part would point to nothing
  $('t-from').textContent = f.from[0];
  $('t-to').textContent = f.to[0];
  $('t-route').textContent = `${f.from[1]} to ${f.to[1]}`;
  $('t-name').textContent = `${nameOf(id)}, ${f.age}`;
  $('t-name').lang = pageLang();
  const goal = `Can you get ${f.they === 'he' ? 'him' : 'her'} to sleep before you land?`;
  const before = lastTime(f);
  const on = n > 1 && readLog().length > 0; // the story goes on, so the ticket begins with what is new
  const due = wonders(f), mid = halfway(), just = !mid && state.ticked && ticked(state.ticked), day = !just && !mid && workday(due), count = !just && !due && !mid && !day && tally();
  $('ticket').classList.toggle('workday', Boolean(day));
  $('ticket').classList.toggle('due', Boolean(due) && !mid && !day); // the buttons are only big right under their question
  const fresh = !readLog().length && !due && !mid && !day && !just; // you have never been here, so the big words say what this is for, and the question comes after them
  $('t-goal').classList.toggle('told', !count && (on || Boolean(due || mid || day || just)));
  $('t-goal').classList.toggle('deal', fresh || Boolean(count));
  gym(fresh && id);
  $('t-what').hidden = fresh || Boolean(count);
  if (just || mid || day || due) pair($('t-goal'), ...(just || mid || day || due)); else if (count) { pair($('t-goal'), ...count); halves($('t-goal'), /(?<=!) /); } else if (on) put($('t-goal'), `${id}.note${n}`, f.note, {}, news); else if (fresh) deal($('t-goal'), f); else put($('t-goal'), `${id}.goal`, goal);
  if (just && !state.ticked.went && !upcoming()) $('t-goal').append(otherDays(state.ticked));
  $('t-lead').hidden = Boolean(day); // the fourth step says it already
  if (state.ticked?.line) said($('t-line'), state.ticked.line); else if (before) pair($('t-line'), ...before); else put($('t-line'), `${id}.note${n}`, f.note, {}, (note) => note && [yours(note), fresh && (note === f.note ? goal : words(`${id}.goal`))].filter(Boolean).join(' '));
  const story = on && !due && !mid && !day && !count ? (note) => [theirs(note).slice(news(note).length), yours(note)].join(' ').trim() : before ? (note) => note : theirs;
  put($('t-story'), `${id}.note${n}`, f.note, {}, story);
  boxes($('t-went'), { change: hears }); // one word is enough for whoever only wants to say that they went
  const next = upcoming();
  steps(f, { day, due, just, asks: Boolean(count) && !next });
  $('t-calm').textContent = `${next && !mid && !day && !count ? `${words('workout') || 'Your next workout'}: ${onThatDay(next.plan)}. ` : ''}${welcome()}`;
  $('t-calm').lang = pageLang();
  place(f);
  $('t-n').replaceChildren(...Array.from({ length: FLIGHTS }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = i + 1;
    b.setAttribute('aria-pressed', String(i + 1 === n));
    b.setAttribute('aria-label', `Flight ${i + 1} of ${FLIGHTS} with ${f.name}`);
    b.onclick = () => { choose(id, i + 1); $('t-n').children[i].focus(); };
    return b;
  }));
  $('b-log').hidden = !readLog().length && !workouts().some((w) => w.list?.done.length); // whoever has only ticked off a plan has something in it, too
  return voices ? fetchVoices(f) : undefined;
}

/** What comes after the flight: the plan for your next workout, the call before it, and the question on that evening. Each of them is [theirs, english, what stands at the end of the row, is it done?].
 *  who: whoever is going to ask. The first page and the card after a flight have the same three rows, see landing.js */
export function nextSteps({ id, they }, plan) {
  const a = nameOf(id), he = caller(), first = he && nameOf(he).split(' ')[0], call = plan?.hour ? plan.at - 18e5 : 0, rings = plan?.booked === 'call' || ringing(); // a calendar can remind you, and he only rings from the entry that was made for it
  return [
    [words(plan?.list ? 'plan_mine' : 'plan_next'), plan?.list ? 'My workout plan' : 'Plan my next workout', '', Boolean(plan?.list)],
    he && [words('ring', { a: first }), `Let ${CAST[he].name.split(' ')[0]} ring me before it`, rings && call > Date.now() ? clock(call) : '', rings],
    [words(`${id}.eve`, { a }) || words(`eve_${they}`, { a }), `That evening ${they} asks how it went`, words('see_now') || 'see it now', false],
  ];
}

/** They stand in the order in which they happen, and the seat is the first of the four. On the day of a workout the plan and the call come first, and the seat waits until afterwards.
 *  A step that is done has a tick, and the next one is red. asks: the big words want to know when you go again, so the plan is next. */
function steps(f, { day, due, just, asks }) {
  const plan = toCome()?.plan, three = nextSteps(f, plan);
  if (plan && !day && !isWeekly(plan)) three[0][2] = `${dayName(plan.at, pageLang(), true)}${plan.hour ? `, ${clock(plan.at)}` : ''}`; // on the day itself the big words say when
  const done = { 'b-board': readLog().some((x) => !x.short && evening(x.at).toDateString() === evening(Date.now()).toDateString()) };
  ['b-plan', 'b-ring', 'b-asks'].forEach((k, i) => {
    const [theirs, english, note, is] = three[i] || [];
    $(k).hidden = !three[i] || (k === 'b-asks' && Boolean(due || just)); // it is that evening now, and the ticket begins with the question, or you have just answered it
    if (!three[i]) return;
    pair($(k).children[1], theirs, english);
    if (k === 'b-plan' && isWeekly(plan)) $(k).children[1].append(Object.assign(document.createElement('small'), { className: 'week', lang: pageLang(), textContent: fixedDays() }));
    Object.assign($(k).lastElementChild, { textContent: note.replace(/ (?=[ap]m$|\d+:\d\d$)/, '\u00a0'), lang: pageLang() }); // 6:30 pm stays in one piece
    done[k] = is;
  });
  const early = ['b-plan', 'b-ring'].map($), at = $(day ? 't-first' : 't-then');
  if (early[0].parentElement !== at) { const had = document.activeElement; at.prepend(...early); if (early.includes(had)) had.focus(); }
  $('t-first').hidden = !day;
  $('b-plan').classList.toggle('go', Boolean(day)); // the black one
  const all = (day ? ['b-plan', 'b-ring', 'b-board', 'b-asks'] : ['b-board', 'b-plan', 'b-ring', 'b-asks']).filter((k) => !$(k).hidden);
  const running = plan?.hour && plan.at <= Date.now() && !isWeekly(plan); // it has begun, so nobody has to ring before it any more
  const next = (just || asks || Object.values(done).some(Boolean)) && ['b-plan', ...(running ? [] : ['b-ring'])].find((k) => all.includes(k) && !done[k]);
  all.forEach((k, i) => { $(k).dataset.step = i + 1; $(k).classList.toggle('done', Boolean(done[k])); $(k).classList.toggle('next', k === next); });
}

/** All recordings of one flight. On a slow line the first words matter most, so the rest waits until those have arrived. */
export async function fetchVoices(f) {
  const m = await voiceList(f.tape);
  const order = ['open', 'pride', 'copy', ...f.plan];
  const place = ({ line }) => (order.includes(line) ? order.indexOf(line) : order.length);
  const files = clipList(f.tape, f.n).filter(({ file }) => m.clips[file]).sort((a, b) => place(a) - place(b)).map(({ file }) => [`${f.tape}/${file}`, m.clips[file].v]);
  const first = Promise.all(files.slice(0, 5).map(([k, v]) => voice(k, v)));
  for (const [k, v] of files.slice(5)) voice(k, v, first);
  return m;
}

/** What the crew says to people who lie down. */
export async function fetchCrew() {
  const crew = tape('crew', state.tongue);
  const m = await voiceList(crew);
  for (const { file } of clipList(crew)) if (m.clips[file]) voice(`${crew}/${file}`, m.clips[file].v);
  return m;
}

/** Fetch one recording, once. If it fails it can be asked for again. A new take has a new address, so nobody hears an old one. */
function voice(k, v, after) {
  if (state.files.has(k)) return state.files.get(k);
  const get = () => recordingOf(`/voice/${k}.mp3?v=${v}`);
  const file = Promise.resolve(after).then(get).catch(() => { state.files.delete(k); return null; });
  state.files.set(k, file);
  return file;
}

/** For people who are really going to fly: everything in the browser, so that it works in airplane mode. */
export function packButton() {
  const b = $('b-pack');
  if (!('caches' in window && 'serviceWorker' in navigator)) return;
  const { tongue } = state;
  const names = tapes(tongue); // everybody, in the language of tonight
  const mine = () => tongue === state.tongue; // somebody may pick another one while this one is still being packed
  const ready = () => { if (mine()) { word(b, 'packed', 'Airplane mode: packed'); b.disabled = true; } };
  b.hidden = b.disabled = false;
  word(b, 'pack', 'Pack for airplane mode');
  packed(voiceList, names).then((yes) => yes && ready());
  b.onclick = async () => {
    b.disabled = true;
    try { await packEverybody(voiceList, names, (n, all) => { if (mine()) word(b, 'packing', 'Packing {a} of {b}', { a: n, b: all }); }); await packedNow(voiceList, names); ready(); } catch { if (mine()) { word(b, 'pack_no', 'Not everything fitted. Try again'); b.disabled = false; } }
  };
}

/** A fresh pen on a small drawing, 92 by 40. */
function small(canvas, t) {
  const [w, h] = [92, 40];
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== w * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
  const c = canvas.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  const pen = new Pen(c);
  pen.begin(0, Math.floor(t * 3) % 97);
  return { c, pen };
}

/** Three breaths. The first one shakes, the last one does not. A dot shows where you would be. */
export function drawThree(canvas, t) {
  const { pen } = small(canvas, t);
  const y = (x) => { const k = Math.min(2, Math.floor((x - 4) / 28)); return 33 - (0.5 - 0.5 * Math.cos(((x - 4) / 28) * Math.PI * 2)) * [27, 21, 15][k]; };
  for (const [k, shake] of [[0, 2.6], [1, 1.1], [2, 0]]) {
    const from = 4 + k * 28;
    pen.line(Array.from({ length: 15 }, (_, i) => [from + i * 2, y(from + i * 2) + Math.sin(i * 2.6 + Math.floor(t * 3)) * shake]), 2.4, { raw: true, amp: 0.2, taper: 0.1 });
  }
  const x = 4 + ((t * 9) % 84);
  pen.dot(x, y(x), 3.6, '#b63a26');
}

/** Out of breath, and then less and less so. In light ink, because its button is red. */
export function drawWorked(canvas, t) {
  const { pen } = small(canvas, t);
  let phase = 0;
  const at = (x) => { const k = (x - 4) / 84; return 20 - Math.sin((phase += 1.3 - k * 1.08)) * (13 - k * 4); }; // each step is a little shorter in time than the one before
  const line = Array.from({ length: 43 }, (_, i) => [4 + i * 2, at(4 + i * 2)]);
  pen.line(line, 2.4, { raw: true, amp: 0.25, taper: 0.1, color: '#b63a26' });
  const i = Math.floor((t * 5) % 43);
  pen.dot(...line[i], 3.8, '#17130f');
}

/** A list, and somebody ticks it off. */
export function drawPlan(canvas, t) {
  const { pen } = small(canvas, t);
  const done = Math.floor(t * 0.8) % 6;
  for (const i of [0, 1, 2]) {
    const y = 8 + i * 12;
    pen.line([[17, y - 4], [25, y - 4], [25, y + 4], [17, y + 4]], 1.7, { closed: true, raw: true, amp: 0.25 });
    pen.line([[33, y], [48, y + 0.6], [[74, 62, 69][i], y]], 2.1, { raw: true, amp: 0.5, taper: 0.2 });
    if (i < done) pen.line([[18, y - 1], [21, y + 3], [29, y - 8]], 2.7, { raw: true, amp: 0.2, taper: 0.2, color: '#2f5673' });
  }
}

/** The receiver of an old telephone. Every few seconds it cannot lie still. */
export function drawRing(canvas, t) {
  const { c, pen } = small(canvas, t);
  const now = t % 3.2 < 1.1;
  c.translate(46, 21);
  c.rotate(-0.5 + (now ? Math.sin(t * 38) * 0.09 : 0));
  const body = [[-19, -3], [-8, -6], [8, -6], [19, -3], [19, 8], [11, 8], [9, 1], [-9, 1], [-11, 8], [-19, 8]];
  pen.wash(body, '#17130f', { raw: true, amp: 0.25 });
  pen.line(body, 1.6, { closed: true, raw: true, amp: 0.25 });
  if (now) for (const s of [-1, 1]) for (const r of [27, 33]) pen.line([[s * r, -7], [s * (r + 2.5), 0], [s * r, 7]], 1.9, { raw: true, amp: 0.2, taper: 0.4, color: '#b63a26' });
}

/** The moon, and somebody asks you something. */
export function drawAsks(canvas, t) {
  const { pen } = small(canvas, t);
  pen.wash([[20, 5], [13, 11], [12, 21], [18, 30], [28, 33], [35, 30], [27, 27], [21, 20], [21, 11], [25, 5]], '#17130f', { raw: true, amp: 0.3 });
  const up = Math.sin(t * 2.2) * 0.8, bubble = [[44, 6 + up], [60, 3 + up], [77, 6 + up], [80, 16 + up], [75, 26 + up], [60, 28 + up], [51, 27 + up], [42, 34 + up], [45, 25 + up], [41, 16 + up]];
  pen.line(bubble, 2, { closed: true, amp: 0.25 });
  pen.line([[56, 11 + up], [59, 8.5 + up], [64, 9 + up], [65.5, 12 + up], [62, 15.5 + up], [61, 18.5 + up]], 2.3, { raw: true, amp: 0.2, taper: 0.2, color: '#b63a26' });
  pen.dot(61, 23 + up, 1.7, '#b63a26');
}

/** A photo with a hill and a sun, for the button that asks for one. */
export function drawPhoto(canvas) {
  const { c, pen } = small(canvas, 0);
  c.translate(46, 20);
  c.rotate(-0.07);
  const frame = [[-21, -16], [21, -16], [21, 16], [-21, 16]];
  pen.wash(frame, '#fffaf0', { raw: true, amp: 0.3 });
  pen.wash([[-17, 7], [-8, -4], [-1, 3], [7, -7], [17, 6], [17, 9], [-17, 9]], '#5b7682', { raw: true, amp: 0.2 });
  pen.dot(-9, -8.5, 3, '#b63a26');
  pen.line([[-17, 6], [-8, -4], [-1, 3], [7, -7], [17, 5]], 1.8, { raw: true, amp: 0.2, taper: 0.2 });
  pen.line(frame, 2.3, { closed: true, raw: true, amp: 0.3 });
}

/** A drawing that explains itself: somebody lies down, and the phone on their belly goes up and down. */
export function drawBelly(canvas, t) {
  const { c, pen } = small(canvas, t);
  const full = 0.5 - 0.5 * Math.cos(t * 0.85);
  const up = full * 6.5;
  pen.line([[2, 37], [46, 37.6], [90, 37]], 2, { amp: 0.5 });
  pen.dot(11, 28.5, 6.4);
  pen.line([[18, 31], [27, 27], [36, 26 - up * 0.4], [45, 24.5 - up], [55, 28 - up * 0.3], [66, 31.5], [78, 32], [87, 28]], 2.6, { taper: 0.25, amp: 0.4 });
  c.translate(45, 21.5 - up);
  c.rotate(0.03 + full * 0.2);
  const phone = [[-11, -2.6], [11, -2.6], [11, 1.6], [-11, 1.6]];
  pen.wash(phone, '#b63a26', { raw: true, amp: 0.2 });
  pen.line(phone, 1.6, { closed: true, raw: true, amp: 0.2 });
}
