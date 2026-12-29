// After the flight: the stub, how you feel, the line you leave yourself, and what happened behind the scenes.
import { CAST, FLIGHTS, flight } from './cast.js';
import { chart, stubImage } from './stub.js';
import { inTrouble, maybeTrouble } from './care.js';
import { CALM } from './breath.js';
import { addFlight, asCalled, askingCall, beats, boardingCall, book, calmAfter, cameFromIt, comparable, count as many, eveningAfter, everyWeek, fillWeek, googleAsking, googleCall, googleWorkout, goWeekly, isWeekly, keepList, km, looking, markLast, minutes, moveList, nextEvening, nights, notThisTime, otherHalf, paces, paceWords, planned, pretending, readLog, theDay, upcoming, workoutEntry } from './log.js';
import { count } from './count.js';
import { FELT, feltPicker } from './felt.js';
import { ALL, arc, dayName, nightsBlock, unflown } from './nights.js';
import { Mic, toBase64 } from './mic.js';
import { fetchVoices, knows, nextFlight, nextSteps, pastWith, somebodyNew } from './ticket.js';
import { linkTo } from './carry.js';
import { inShort, openPlan } from './plan.js';
import { polaroid } from './print.js';
import { otherWords, rehearse, stopEverything } from './talk.js';
import { clock, fixedDays, home, hourOf, nameOf, onThatDay, pageLang, pair, put, tag, whole, word, words } from './tongue.js';
import { couldRing, ringing } from './bell.js';
import { openRing, caller } from './ring.js';
import { boxes } from './went.js';
import { $, cap, later, online, post, show, state, still, view } from './state.js';

const firstName = (f = state.tonight) => f.name.split(' ')[0];
const touch = () => matchMedia('(pointer: coarse)').matches;

// what the card says about somebody's flight that is still to come
const NEXT = {
  1: (name) => `Still to come: the night it all began, ${name}'s very first flight.`,
  2: (name, who) => `Next time ${name} is flying home, and ${who.they} will be in your row again.`,
  3: (name, who) => `Next time somebody else on the plane is scared, and ${name} thinks ${who.they} can help.`,
};

/** You came out of breath, and it got slower. */
const cooled = (sum) => sum.winded && sum.paceStart - sum.paceEnd > 3;

/** How soon your breath was slow again, and how it was the time before. That is what gets better when you do this often. */
function lastTime({ calm, was }) {
  const before = was && calmAfter(was.beats);
  if (calm) return ` After ${calm} seconds you were below twelve.${before ? ` Last time that took ${before}.` : was ? ` Last time you went from ${Math.round(was.start)} to ${Math.round(was.end)}.` : ''}`;
  return was ? ` Last time it was ${paceWords(was.start, was.end)}.` : '';
}

/** What your presses said about your breathing, without pretending to know more than that. */
function paceLine(sum, name, who) {
  const them = who.they === 'he' ? 'him' : 'her';
  if (sum.alone) return `You only watched tonight, so ${name} settled as far as ${who.they} could alone. Hold ${touch() ? 'the lower half of the screen' : 'the space bar'} next time, and breathe with ${them}.`;
  if (sum.belly) {
    const words = paceWords(sum.paceStart, sum.paceEnd);
    if (!words) return 'The phone felt too few breaths tonight to say anything about your pace.';
    return `Your breath, felt by the phone on your belly: ${words.startsWith('a steady') ? `${words} a minute.` : `${Math.round(sum.paceStart)} a minute at first, ${Math.round(sum.paceEnd)} by the end.`}${lastTime(sum)}`;
  }
  if (sum.tried && sum.listened) return 'The phone could not feel your breath tonight, so you listened. That counts. Next time try a spot a little lower, and nothing thick in between.';
  if (sum.listened) return 'You listened tonight. That counts.';
  if (!sum.paceStart && sum.presses > 12 && sum.took < 5) return 'Those were too quick to count as breaths. Try about four seconds in, and a little longer out.';
  if (!sum.paceStart) return sum.took ? `You took ${few(sum.took)} with ${them} tonight. That counts.${sum.passengerAsleep ? '' : ` A few more next time, and ${name} falls asleep.`}` : 'Too few breaths tonight to say anything about your pace.';
  const words = paceWords(sum.paceStart, sum.paceEnd);
  const [first, last] = [sum.paceStart, sum.paceEnd].map(Math.round);
  const slow = sum.paceEnd < 10 ? ' Most people at rest take twelve to twenty, so that was nice and slow.' : ''; // a number means nothing without another one next to it, and somebody has to say that this is good
  const pace = (cooled(sum) ? `You came in at ${first} breaths a minute and landed at ${last}.` : words.startsWith('a steady') ? `Your pace: ${words} breaths a minute.` : `Your pace: ${first} breaths a minute at first, ${last} by the end.`) + slow + lastTime(sum);
  if (sum.passengerAsleep) return pace;
  if (cooled(sum)) return `${pace} A few more slow ones, and ${name} would have slept too.`;
  if (sum.winded) return `${pace} ${sum.worked ? 'After a workout' : 'When you begin fast,'} ${name} comes down as far as you do. Let the ${touch() ? 'water' : 'bar'} lead, it is never much slower than you.`;
  if (sum.usual < CALM) return `${pace} That is about ${Math.round(sum.usual)} seconds for each breath, and ${name} settles at around seven. No hurry.`;
  const quick = sum.cycles.filter((x) => x.total < CALM).length; // only blame quick breaths when there were some
  return `${pace} ${quick > 1 ? `A few quick ones kept ${name} up. It happens.` : `A longer breath out is what settles ${name}.`}`;
}

/** The same in the language of the page, as far as there are words for it. The numbers are always in there. */
function paceTheirs(sum) {
  const two = ([a, b]) => ({ a, b });
  const pace = sum.paceStart && !sum.alone ? words(cooled(sum) ? 'cooled' : 'pace', two(paces(sum.paceStart, sum.paceEnd))) : '';
  const before = sum.was && calmAfter(sum.was.beats);
  const last = sum.calm && before ? words('under_last', { a: before }) : sum.was ? words('last_pace', two(paces(sum.was.start, sum.was.end))) : '';
  return [pace || words(sum.alone ? 'watched' : sum.listened ? 'listened' : sum.took ? 'few' : 'longer', { a: sum.took, b: nameOf(state.tonight.id) }), !pace && sum.took > 0 && !sum.passengerAsleep && words('longer'), pace && sum.paceEnd < 10 && words('rest'), pace && sum.paceEnd < 10 && words('slow'), pace && sum.calm && words('under', { a: sum.calm }), pace && last, pace && !sum.passengerAsleep && words('longer')].filter(Boolean).join(' ');
}

/** You really said nothing. What the help card has stopped is not in the list any more, but it was said. */
const silent = () => !state.care && state.talk.every((x) => x.quiet);

export function land() {
  const d = state.director;
  const who = state.tonight;
  const sum = (state.sum = d.summary());
  if (sum.belly) sum.curve = state.feel?.belly.curve.map(([t, h]) => [t - d.t0, h]); // your real breath, for the chart
  const name = firstName();
  const said = state.said?.text;
  const all = state.talk.filter((x) => x.keep && x.them);
  const own = all.filter((x) => !x.quiet), live = (x) => x.them.by || x.honest;
  const talked = all.filter((x) => x.quiet || !own.some(live) || live(x)); // what was written for you comes first
  view.sign = true;
  state.choosing = false;
  $('landed').classList.toggle('short', d.short);
  if (d.short) return landShort(d, who, sum);
  if (!d.soft) state.cabin.chime(); // nobody rings a bell next to somebody who may be asleep
  const held = state.talk.filter((x) => x.keep && x.you.small).at(-1)?.you;
  Object.assign(sum, { was: sum.paceStart ? comparable(readLog(), sum.worked) : undefined, beats: beats(sum.cycles) });
  sum.calm = Math.round(sum.paceEnd) < 12 ? calmAfter(sum.beats) : null;
  if (sum.worked) { cameFromIt(); fillWeek(who.id); } // today's is behind you, so everything from here on is about the next one
  const log = addFlight({ at: Date.now(), beats: sum.paceStart && !sum.listened ? sum.beats : undefined, belly: sum.belly || undefined, winded: sum.worked || undefined, who: who.id, n: who.n, seconds: sum.seconds, breaths: sum.breaths, start: sum.paceStart, end: sum.paceEnd, asleep: sum.passengerAsleep, listened: sum.listened, alone: sum.alone, said: said || null, round: state.said?.round, plan: state.said?.plan, ...otherWords(said), asked: state.talk.find((x) => x.keep && x.asked)?.asked, back: state.recalled?.back || 0, went: state.went, print: held?.small, title: held?.title });
  count(sum.alone ? 'watched' : sum.belly ? 'landed-belly' : sum.worked ? 'landed-worked' : 'landed');
  secondNight(log);

  later(() => {
    cardUp();
    state.title = put($('l-title'), `${who.id}.${sum.passengerAsleep ? 'asleep' : 'resting'}`, sum.passengerAsleep ? `${who.name} fell asleep next to you.` : `${who.name} was only resting, ${who.they} says.`);
    pair($('l-pace'), paceTheirs(sum), paceLine(sum, name, who));
    word($('l-how'), sum.belly ? '' : 'pressed', sum.belly ? 'Your breath is read from the way your belly tips the phone. That is a simple measurement and not a medical one.' : PRESSED);
    const talk = $('l-talk');
    talk.replaceChildren();
    const line = (by, { text, en }, lang) => { const p = document.createElement('p'); const b = document.createElement('b'); b.textContent = by; p.append(b, text + (en ? ` (${en})` : '')); if (lang) p.lang = tag(lang); talk.append(p); };
    for (const x of talked) {
      if (x.you.print) { talk.append(polaroid(x.you.print, x.you.title)); line('You held up a photo', { text: '' }); } else if (x.quiet) { if (silent()) line(words('silent') || 'You said nothing', { text: '' }); } else line(words('you') || 'You', x.you);
      line(nameOf(who.id).split(' ')[0], x.them, who.lang);
    }
    liveLine();
    $('l-care').hidden = !state.care;
    feltPicker($('felt'), felt);
    $('l-felt').hidden = true;
    $('l-title').after($('l-plan'));
    whatNext(who, name, log.filter((f) => !f.short).length === 1, said);
    $('l-nights').replaceChildren(nightsBlock(log, who, page()));
    fetchVoices(flight(state.next.who, state.next.n, state.tongue)); // so that the next flight starts at once, also tomorrow and without a network
    threeWays(sum, who);
    $('b-long').hidden = state.long;
    const week = minutes(log, Date.now(), 7);
    $('l-facts').innerHTML = `<div><dt>${words('tonight') || 'Tonight'}</dt><dd>${Math.floor(sum.seconds / 60)}:${String(sum.seconds % 60).padStart(2, '0')}</dd></div><div><dt>${words('week') || 'This week'}</dt><dd>${words('minutes', { a: week }) || many(week, 'minute', 'minutes')}</dd></div>${nights(log) ? `<div><dt>${words('flown') || 'Nights flown'}</dt><dd>${nights(log)}</dd></div>` : ''}`; // whoever has only watched reads nothing about zero nights
    $('note').hidden = false;
    $('kept').hidden = true;
    $('n-text').value = '';
    $('n-mic').hidden = !Mic.ok();
    recorder(sum, who);
    chart($('chart'), sum, name, labels());
    $('l-title').focus({ preventScroll: true }); // the title, not a button: people are still breathing with the space bar
  }, 3600);
  later(() => state.cabin.end(d.soft ? 25 : 4), d.soft ? 500 : 4200);
}

/** The card slides under a finger that is still breathing, so for a moment nothing on it can be pressed. */
function cardUp() {
  show('landed');
  state.landedAt = performance.now();
  document.querySelector('#landed .scroll').scrollTop = 0;
  $('recorder').open = false;
  buttons();
}

/** What nights.js has to know about the language of the page. */
const page = () => ({ words, name: nameOf, lang: pageLang() });

const secondNight = (log) => { if (!log.some((f) => f.moved) && nights(log) > Math.max(1, nights(log.slice(0, -1)))) count('another-night'); }; // a night that came early is not one

const PRESSED = 'Pace is counted from your presses, not measured from your lungs.';
const NUMBER = ['', 'One breath', 'Two breaths', 'Three breaths', 'Four breaths', 'Five breaths', 'Six breaths'];
const few = (n) => NUMBER[n]?.toLowerCase() || `${n} breaths`;

/** After three breaths: the same sentence once more, and the door to a whole flight. */
function landShort(d, who, sum) {
  const name = firstName();
  const them = who.they === 'he' ? ['his', 'him'] : ['her', 'her'];
  const last = sum.spoken.at(-1)?.mood;
  const log = addFlight({ at: Date.now(), who: who.id, n: 0, short: true, seconds: sum.seconds, breaths: sum.breaths, alone: sum.alone });
  if (!sum.alone) count('landed-three');
  secondNight(log);
  later(() => {
    cardUp();
    const whispers = last === 'hush' && !sum.alone;
    state.title = put($('l-title'), whispers ? `whisper_${who.they}` : last === 'shaky' ? 'still_shaky' : 'still_plain', whispers ? `${NUMBER[sum.spoken.length]}, and ${name} is whispering.` : last === 'shaky' ? `${name} is still holding the armrest.` : `${name} is a little calmer than before.`);
    put($('l-pace'), whispers ? 'changed' : sum.alone ? 'watched' : 'slower', sum.alone
      ? `Nobody was breathing with ${them[1]}, so you only heard how it sounds. Hold ${touch() ? 'the lower half of the screen' : 'the space bar'} and it is your breath that does it.`
      : last === 'hush' ? `The words were the same every time. What changed ${them[0]} voice was your breath.` : `Longer breaths out are what bring ${them[0]} voice down. About four seconds in, and a little longer out.`);
    word($('l-how'), 'pressed', PRESSED);
    $('l-talk').replaceChildren();
    $('l-live').hidden = $('l-care').hidden = $('l-felt').hidden = true;
    feltPicker($('felt'), felt);
    $('l-next').after($('l-plan')); // first what your breath has done
    pair($('l-next'), knows(who)[0] && `${words('whole')}: ${knows(who)[0]}`, `That was only ${them[0]} voice. On a whole flight ${who.they} asks you something, answers what you say, and tomorrow ${who.they} still knows it.`);
    state.next = { who: who.id, n: who.n };
    put($('b-again'), 'whole', 'Take the whole flight');
    buttons();
    $('b-again').classList.add('go');
    $('b-cal').classList.remove('go');
    $('b-night').hidden = $('b-long').hidden = true;
    $('b-other').hidden = $('b-cal').hidden = false;
    comes(who.id);
    $('l-nights').replaceChildren(nightsBlock(log, undefined, page()));
    threeWays(sum, who);
    if (new Set(sum.spoken.map((x) => x.mood)).size === 3) word($('three-why'), 'changed', 'Same words, same Sarvam voice, recorded three ways. You have heard all three.');
    recorder(sum, who);
    chart($('chart'), sum, name, labels());
    $('l-title').focus({ preventScroll: true });
  }, 900);
  later(() => state.cabin.end(3), 1200);
}

/** Also after three breaths the card asks when you go again, or it shows the workout that is ahead of you, with the three steps that come after this one. */
function comes(id) {
  const told = upcoming();
  nextWorkout(told, told ? id : null, null, () => comes(id));
  if (told) $('b-cal').hidden = true;
}

/** One plain line about what was live tonight, right under the words it made. The flight recorder has the rest. */
function liveLine() {
  const took = (word) => { const all = state.calls.filter((c) => c.what.includes(word)).map((c) => c.ms); return all.length ? all.reduce((a, b) => a + b, 0) / all.length : 0; };
  const s = (ms) => `${(ms / 1000).toFixed(1)}\u00a0s`;
  const spoken = state.calls.filter((c) => c.what.includes('performed')).length;
  const [saw, heard, wrote, read, said] = ['Gemma 4 looked', 'Saaras', 'Gemma wrote', 'Prism read them', 'performed'].map(took); // these words have to be in the labels in talk.js
  $('l-live').hidden = !spoken || Boolean(words('workout')); // it is written in English, and the flight recorder at the end of the card has all of it
  if ($('l-live').hidden) return;
  const by = [...new Set(state.talk.map((x) => x.them?.by).filter(Boolean))].map(whole);
  const picked = by.length ? `the ${by.length > 1 ? 'lines' : 'line'} by ${by.join(' and ')} picked` : 'picked';
  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'link';
  all.textContent = 'See every call';
  all.onclick = () => { $('recorder').open = true; $('recorder').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' }); };
  $('l-live').replaceChildren(`Live tonight, all of it on Sarvam: ${saw ? `your photo seen by Gemma 4 in ${s(saw)}, ` : ''}${heard ? `heard by Saaras in ${s(heard)}, ` : ''}${read ? `written by Sarvam 105B and three others in ${s(wrote)}, ${picked} by Prism${state.calls.some((c) => c.what.includes('together with Clef')) ? ' and Clef' : ''} in ${s(read)}, ` : ''}spoken by Sarvam text to speech in ${s(said)}. `, all);
}

const buttons = () => { if (CAN_SEND) word($('b-save'), 'send', 'Send it to a friend'); put($('b-cal'), ...(state.next?.plan ? ['remind_then', 'Remind me then'] : ['remind', 'Remind me nightly'])); $('b-cal').disabled = false; $('l-cal').hidden = true; put($('b-night'), 'bed', 'Good night'); };

/** On the very first night the story should go on. After that, tomorrow is the main button and now is always possible. */
function whatNext(who, name, debut, said) {
  const open = unflown(readLog(), who.id);
  const other = (who.n >= FLIGHTS || !open) && somebodyNew(who.id);
  state.next = other ? { who: other, n: nextFlight(other) } : { who: who.id, n: nextFlight(who.id) };
  const mine = other ? 'next_other' : open ? `next${open}` : 'arc_all';
  const news = other ? `That was ${name}'s last flight for now. ${CAST[other].name} is at the gate${pastWith(other).length ? ' again' : `, and ${CAST[other].they} has never flown`}.`
    : open ? NEXT[open](name, who) : `${name} will keep your seat. Any night you like.`;
  const kept = said && open > 1 && !other;
  const knows = state.next.n > 1 || !pastWith(state.next.who).length; // see knownTo in log.js
  const told = state.said?.plan && !behind() ? readLog().at(-1) : !state.care && upcoming(Date.now(), state.sum?.worked); // the flight on which you spoke of your next workout: this one, or one of the evenings before
  const asks = told && knows ? state.next.who : null; // who wants to know how it went. Somebody else has heard of it at the gate
  state.next.plan = asks && told.plan;
  state.next.workout = told && told.plan;
  pair($('l-next'), [words(mine, { a: other && nameOf(other) }), kept && !asks && words('remembers')].filter(Boolean).join(' '), `${news}${kept && !asks ? ` ${cap(who.they)} will remember what you said.` : ''}`);
  nextWorkout(told, asks, other && name, () => whatNext(who, name, debut, state.said?.text));
  boxes($('l-went'), { worked: state.sum?.worked, change: () => {} });
  put($('b-again'), other ? 'sit' : 'again', other ? `Sit next to ${CAST[other].name}` : open ? `Take flight ${open} now` : 'Fly again now', { a: other && nameOf(other) });
  buttons();
  $('b-other').hidden = !!other;
  // late in the evening the best next step is sleep, and everything else can wait
  const late = isLate(), todo = nextStep(told && told.plan) || (!told && (unasked() || saidNo())); // as long as nobody knows when you go again, that comes first
  $('b-night').hidden = !late;
  $('b-again').classList.toggle('go', !late && !todo && (debut || Boolean(told)));
  $('b-cal').classList.toggle('go', !late && !debut && !told);
  $('b-cal').hidden = Boolean(told) && told.plan.booked !== 'google'; // the evening after a workout is in the file already, but no link can bring two entries
  if (!pretending()) return; // nothing of a made up evening is kept, so there is nothing to be reminded of
  put($('b-again'), ...(looking() ? ['back_today', 'Back to today'] : ['own', 'Begin your own']));
  $('b-again').classList.add('go');
  for (const id of ['b-cal', 'b-night', 'b-other', 'p-take']) $(id).hidden = true;
}

const isLate = () => { const hour = new Date().getHours(); return hour >= 21 || hour < 5; };
/** What to do with your next workout, one thing after the other: first the plan for it, then somebody who rings before it, or your calendar. Only one button at a time is black. Whoever is rung needs no calendar. */
const nextStep = (plan) => (!plan || pretending() ? '' : !plan.list ? 'plan' : plan.booked || ringing() ? '' : plan.hour && couldRing() && caller() && !state.offered ? 'ring' : 'book');

const HOURS = [6, 7, 18, 19, 20]; // when people go before work, and after it
const narrow = () => matchMedia('(max-width: 430px)').matches; // there tomorrow is as short as the other days

/** What you said tonight was about a workout that you have ticked off since, on a day before its own. Then the card is about the one after it. */
const behind = () => typeof readLog().at(-1)?.plan?.went === 'boolean';

/** Does nobody know yet when you go again? Then nobody has asked, or nobody could read a day in what you said. Not when you said that there will be no
 *  workout, not when the evening was a hard one, and not when a workout is still ahead of you. */
const unasked = () => !state.care && !state.said?.none && !planned(Date.now(), state.sum?.worked);

/** "I do not go to the gym." Nobody asks again, but there is a small door: ten easy minutes at home. */
const saidNo = () => Boolean(!state.care && state.said?.none && !planned(Date.now(), state.sum?.worked));

/** What stands in your calendar on the evening when somebody wants to know how it went. */
const asking = (id) => { const { name, they } = CAST[id]; return words('call') ? [`Seat 14B. ${words(`asks_${they}`, { a: nameOf(id) })}`, words('call_why')] : [`Seat 14B. ${name} will ask how it went.`, 'Two slow minutes next to somebody who is afraid of flying.']; };

/** Any other hour, for whoever goes at half past five. Nothing folds away while you type, so the box stays where it is. */
function anyHour(plan, wanted, take) {
  const box = $('p-time'), input = box.querySelector('input'), d = plan && new Date(plan.at);
  box.hidden = !wanted;
  if (!wanted) return;
  if (document.activeElement !== input) input.value = plan.hour && !(HOURS.includes(d.getHours()) && !d.getMinutes()) ? `${d.getHours()}:${d.getMinutes()}`.replace(/\b\d\b/g, '0$&') : '';
  input.onchange = () => {
    const [h, m] = input.value.split(':').map(Number);
    if (!Number.isInteger(m)) return;
    state.choosing = true;
    take({ at: d.setHours(h, m, 0, 0), hour: true });
  };
}

/** Your next workout, and it is the first thing on the card. The day and the hour were read out of one sentence, so you see both, and nothing is saved before you do it yourself.
 *  When nobody has asked you, the card does, in their words. A tap on it is an answer like any other. told: the flight on which you spoke of it. Only tonight's can still be changed.
 *  asks: who wants to know how it went. from: who tells them about it. again: draws the card's end once more. */
function nextWorkout(told, asks, from, again) {
  const { said } = state, plan = told && told.plan, mine = Boolean(said?.plan && plan), tapped = mine && said.tapped;
  const open = !plan && unasked(), no = !plan && saidNo();
  $('l-plan').hidden = !plan && !open && !no;
  if (!plan && !open && !no) return;
  const lang = pageLang();
  const take = (next, done) => { // done: that was the hour, so there is nothing left to choose
    if (plan?.list) next = { ...next, list: plan.list };
    if (done) { state.choosing = false; state.foldedAt = performance.now(); }
    const theirs = mine && !tapped; // you said the day, and only the hour changes. Else the card has asked, and what you said tonight stays as it is
    if (theirs) {
      const all = said.every?.includes(asCalled(next.at).getDay()) ? said.every : isWeekly(plan) && (!plan.hour || said.pick) && day(next) === day(plan) && everyWeek().days; // pick: you are still choosing the hour here
      if (all) goWeekly(all, next); // "every Tuesday and Friday", so the hour is for all of them
      else notThisTime(plan.at);
      Object.assign(said, { plan: next, pick: said.pick || !plan.hour });
    } else state.said = { text: onThatDay(next), round: 5, plan: next, tapped: true };
    if (!state.sum?.short && !behind()) markLast({ plan: next, ...(!theirs && { tapped: true }) });
    else if (plan) moveList(plan.at, next); else keepList(undefined, next, state.who); // three breaths are no flight that anybody comes back to, but the workout is one
    again();
  };
  const row = (box, list, chosen, label, done) => {
    const had = $(box).contains(document.activeElement);
    $(box).replaceChildren(...list.map((x, i) => {
      const b = document.createElement('button');
      Object.assign(b, { type: 'button', lang, textContent: label(x.at, i), onclick: () => take(x, done) });
      b.setAttribute('aria-pressed', chosen(x));
      return b;
    }));
    if (had) ($(box).querySelector('[aria-pressed=true]') || $('p-edit')).focus({ preventScroll: true });
  };
  const folded = mine && Boolean(plan.hour) && (tapped || said.pick) && !state.choosing; // a day and an hour, so the ten buttons can go
  $('p-edit').hidden = !folded;
  $('p-edit').onclick = () => { state.choosing = true; again(); $('l-plan').querySelector('.pick [aria-pressed=true]')?.focus({ preventScroll: true }); };
  const day = (x) => new Date(x.at).toDateString();
  const q = state.tonight.lines.next;
  const rings = mine && !tapped && !plan.hour && caller(); // you have only said the day, so the hour is what is missing
  $('p-ask').textContent = plan ? (rings ? words('which_hour', { a: nameOf(rings).split(' ')[0] }) || `At what time? Then ${nameOf(rings).split(' ')[0]} can ring before it.` : '') : no ? words('easy') || 'If you ever feel like it: ten easy minutes at home count, too.' : state.tongue ? q.text : q.en || q.text;
  $('p-ask').lang = state.tongue ? lang : 'en';
  const sameHour = (x) => (plan?.hour ? { at: new Date(x.at).setHours(new Date(plan.at).getHours(), new Date(plan.at).getMinutes(), 0, 0), hour: true } : x);
  row('p-days', (open || tapped) && !folded ? [1, 2, 3, 4, 5].map((days) => theDay({ days })).filter(Boolean).map(sameHour) : [], (x) => Boolean(plan) && day(x) === day(plan), (at) => dayName(at, lang, narrow()));
  row('p-hours', mine && (tapped || said.pick || !plan.hour) && !folded ? HOURS.map((h) => ({ at: new Date(plan.at).setHours(h, 0, 0, 0), hour: true })) : [], (x) => Boolean(plan.hour) && x.at === plan.at, hourOf, true);
  anyHour(plan, $('p-hours').hasChildNodes(), take);
  $('p-when').textContent = plan ? onThatDay(plan) : '';
  $('p-week').textContent = isWeekly(plan) ? fixedDays() : '';
  $('p-week').lang = lang;
  $('p-when').lang = lang;
  const other = mine && plan.either && otherHalf(plan); // "at six" can be both
  $('p-other').hidden = !other;
  if (other) $('p-other').textContent = `${clock(other.at)}?`;
  $('p-other').onclick = () => take(other);
  $('p-take').hidden = !plan;
  $('p-label').toggleAttribute('data-step', open); // when you go is the first half of the second step
  if (open) $('p-label').dataset.step = 2;
  $('l-plan').classList.toggle('open', open);
  $('p-who').hidden = !asks;
  $('p-who').firstElementChild.textContent = asks && from && !words('cal') ? `${from} tells ${CAST[asks].name} about it.` : ''; // so that nobody wonders how she knows
  hearThem(asks, told);
  const door = no || (open && state.said?.home); // they have asked you once more, and you said nothing to that. Then both are there, the days and the ten minutes
  $('p-steps').hidden = !plan && !door;
  if (door) small(again);
  if (!plan) return;
  const todo = nextStep(plan), step = isLate() || state.sum?.short ? '' : todo; // the next thing to do is black, and the others wait
  const id = asks || state.who, rows = nextSteps({ id, they: CAST[id].they }, plan);
  if (from) rows[2][1] = `That evening ${CAST[asks].name} asks how it went`;
  for (const [i, k, what] of [[0, 'b-list', 'plan'], [1, 'b-ring2', 'ring'], [2, 'b-eve', 'asks']]) {
    const [theirs, english, note, done] = rows[i] || [], b = $(k), [, name, end] = b.children;
    b.hidden = !rows[i];
    Object.assign(name, { textContent: theirs || english || '', lang });
    Object.assign(end, { textContent: note || '', lang });
    b.classList.toggle('done', Boolean(done));
    b.classList.toggle('next', what === todo);
    b.classList.toggle('go', what === step);
  }
  if (plan.list) $('b-list').children[1].append(Object.assign(document.createElement('small'), { textContent: inShort(plan.list) }));
  $('b-eve').hidden = !asks || pretending() || !online() || !planned(); // all ticked already? Then that evening is not ahead of you any more
  $('b-eve').onclick = () => { location.href = `${home()}${home().endsWith('/') ? '?' : '&'}evening`; }; // see thatEvening in log.js
  $('b-list').onclick = () => openPlan(again, false, 0, plan.at);
  $('b-ring2').onclick = () => { state.offered = true; openRing({ about: plan.at }); $('ring').addEventListener('close', () => again(), { once: true }); }; // you may have let him ring by himself, and then nobody needs the calendar
  const quote = told.tapped || !told.said ? '' : `\u201c${told.said}\u201d`;
  const theirs = words('workout');
  const listed = plan.list ? `${inShort(plan.list)}.` : '';
  const entry = theirs ? [theirs, [listed, quote, asks && words(`asks_${CAST[asks].they}`, { a: nameOf(asks) })].filter(Boolean).join(' ')] : [`Workout.${asks ? ` ${CAST[asks].name} will ask how it went.` : ''}`, [listed, quote ? `You said: ${quote}` : 'Two slow minutes afterwards:'].filter(Boolean).join(' ')];
  const link = plan.list ? linkTo(plan, home(), true) : home(); // the moves stand in it, so the plan opens on whatever screen has your calendar
  $('p-google').href = googleWorkout(plan, link, entry);
  const booked = (how) => { count('booked'); book(plan.at, how); setTimeout(again); }; // after the click has done what it is there for
  $('p-google').onclick = () => booked('google');
  $('p-file').onclick = () => { download(new Blob([workoutEntry(plan, link, entry, asks && asking(asks))], { type: 'text/calendar' }), 'workout.ics'); booked('file'); }; // with the evening after it, too
  const first = step === 'book' ? 'go' : step ? 'link' : 'tear';
  $(APPLE ? 'p-file' : 'p-google').className = first;
  if (APPLE) { // there the file opens by itself, so it goes first
    word($('p-file'), 'reminded', 'Save it in your calendar');
    $('p-google').className = 'link';
    $('p-file').after(' ', $('p-google'));
  }
  $(APPLE ? 'p-google' : 'p-file').hidden = step === 'plan'; // one calendar is enough while there is something else to do
}

/** One of the steps is left, and it leads to ten easy minutes. */
function small(again) {
  for (const id of ['b-ring2', 'b-eve']) $(id).hidden = true;
  const b = $('b-list'), [, name, end] = b.children;
  b.hidden = false;
  Object.assign(name, { textContent: words('easy_go') || 'Plan ten easy minutes', lang: pageLang() });
  end.textContent = '';
  b.classList.remove('done');
  b.classList.toggle('next', isLate());
  b.classList.toggle('go', !isLate()); // then "Good night" is the dark one
  b.onclick = () => openPlan(again, true);
}

/** "He will ask how it went." One tap, and you hear him do it. who: whoever is going to ask, or nobody. told: the flight that they are going to come back to. */
function hearThem(who, told) {
  const b = $('b-hear'), box = $('p-heard');
  const mine = (state.rehearsal = {}); // another day, and it is another question
  b.hidden = !who || !online();
  box.replaceChildren();
  if (!who) return;
  const { they } = CAST[who];
  const label = () => word(b, 'hear_ask', `Hear ${they === 'he' ? 'him' : 'her'} ask`);
  let line, busy, tried;
  label();
  b.onclick = async () => {
    if (busy) return;
    const awake = state.cabin.wake(); // while the finger is still on it, or a phone stays silent
    if (!line?.buffer) { // also when they have written it and the voice did not come through
      busy = true;
      word(b, 'wait', 'One moment');
      if (!tried) count('rehearsed');
      tried = true;
      const written = await rehearse(who, nextFlight(who), told).catch(() => undefined);
      if (state.screen !== 'landed' || (state.rehearsal && state.rehearsal !== mine)) return; // you have left in the meantime, or chosen another day
      busy = false;
      label();
      if (!state.rehearsal) { state.rehearsal = mine; return; } // the help card has come up
      line = written || line;
      const { text = words('unvoiced') || 'This time the voice did not come through.', en } = line || {};
      box.replaceChildren(line ? `\u201c${text}\u201d` : text);
      box.lang = line ? tag(flight(who, 1, state.tongue).lang) : pageLang();
      if (en) { const s = document.createElement('small'); s.lang = 'en'; s.textContent = en; box.append(s); }
      recorder(state.sum, state.tonight);
    }
    await awake;
    if (line?.buffer && state.screen === 'landed' && state.rehearsal === mine) { state.cabin.mute(false); state.cabin.speak(line.buffer); }
  };
}

/** The light goes out. A touch brings the card back. */
function goodNight() {
  const { name, they } = state.tonight;
  put($('night').firstElementChild, 'night', `Good night. ${touch() ? 'Put the phone away' : 'Close the laptop'}, ${name} will keep your seat. If you cannot sleep, ${they} will not mind you coming back.`);
  const { workout } = state.next;
  $('n-plan').textContent = workout ? `${words('workout') || 'Your next workout'}: ${onThatDay(workout)}` : ''; // the last thing you read
  $('n-plan').lang = pageLang();
  view.asleep = true;
  view.lightUntil = 0;
}

function felt(key) {
  if (!readLog().at(-1)?.felt) count(`felt-${key}`); // the first tap of a flight, not every change of mind
  markLast({ felt: key });
  const p = $('l-felt');
  const english = key === 'tight'
    ? 'Thank you for saying so. Slow breathing does not suit every night. Breathe the way you normally do, and stop here if you like.'
    : `${FELT[key].looser ? 'Good. That' : 'That is all right. It'} is in your logbook now. We only count how often each scribble is picked, not by whom.`;
  word(p, key === 'tight' ? 'thanks' : 'noted', english);
  p.hidden = false;
}

/** Your breath has picked the recordings, and not the story that went on by itself. */
const byBreath = (sum) => !sum.alone && !sum.listened;

/** The same sentence from the studio, three times. You heard one of them. */
function threeWays(sum, who) {
  const heard = sum.spoken.at(-1);
  const clip = (mood) => state.cabin.clips.get(`${who.tape}/${heard.clip.replace(/[^.]+$/, mood)}`);
  $('three').hidden = !heard || !clip('shaky') || !clip('hush');
  if ($('three').hidden) return;
  const l = who.lines[heard.line];
  const line = $('three-line');
  line.lang = tag(who.lang);
  line.textContent = l.text;
  if (l.en) { const s = document.createElement('small'); s.lang = 'en'; s.textContent = l.en; line.append(s); }
  const way = { shaky: 'shaky', plain: 'plain', hush: 'hushed' }[heard.mood];
  word($('three-why'), byBreath(sum) ? 'picked_way' : 'heard_way', `Same words, same Sarvam voice. ${byBreath(sum) ? `Tonight your breathing picked the ${WAYS[heard.mood]} one.` : sum.alone ? `Nobody was breathing with ${who.they === 'he' ? 'him' : 'her'} tonight, so you heard the ${WAYS[heard.mood]} one.` : `You listened tonight, and you heard the ${WAYS[heard.mood]} one.`}`, { a: words(way) });
  for (const b of $('three').querySelectorAll('button')) b.onclick = async () => { await state.cabin.wake(); state.cabin.mute(false); state.cabin.speak(clip(b.dataset.mood)); }; // asked for, so heard even if the flight was silent
}

const WAYS = { shaky: 'shaky', plain: 'plain', hush: 'hushed' };

const safe = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function recorder(sum, who) {
  const ol = $('recorder').querySelector('ol');
  ol.replaceChildren();
  const li = (html) => { const x = document.createElement('li'); x.innerHTML = html; ol.append(x); };
  const heard = sum.spoken.map((x) => `<q>${safe(who.lines[x.line].en || who.lines[x.line].text)}</q> ${WAYS[x.mood]}`).join(', ');
  li(`${byBreath(sum) ? 'Your breathing picked the recordings.' : 'You heard these recordings.'} ${heard}.${!sum.paceStart ? (sum.took && !sum.short ? ` You took ${few(sum.took)}.` : '') : sum.winded ? ` On ${sum.calmBreaths} of your ${sum.breaths} breaths you kept your pace or got slower.` : ` ${sum.calmBreaths} of your ${sum.breaths} breaths were calm ones.`}`); // after a workout nobody has to be slow, only slower
  for (const c of state.calls) {
    let note = '';
    if (c.note?.heard) note = ` It heard <q>${safe(c.note.heard)}</q>${/[.!?।]$/.test(c.note.heard) ? '' : '.'}`;
    if (c.note?.english && !c.note.feel) note = ` <q>${safe(c.note.english)}</q>`;
    if (c.note?.feel) note = ` How calming it was for them: ${Math.round(c.note.feel.soothing * 100)} of 100.`;
    if (c.note?.picked) note = ` <q>${safe(c.note.picked)}</q>${c.note.en ? ` In English: <q>${safe(c.note.en)}</q>` : ''}`;
    if (c.note?.saw) note = ` It saw: <q>${safe(c.note.saw)}</q>`;
    if (typeof c.note === 'string') note = ` ${safe(c.note)}.`;
    li(`${safe(c.what)}${c.ms ? `: ${Math.round(c.ms)} ms` : ''}.${note}`);
  }
  if (!state.calls.length) li('No live calls this time. Type or speak an answer on the next flight and this list will show every call and how long it took.');
}

function keep(text) {
  const t = text.trim();
  if (!t) return;
  if (inTrouble(t)) { stopEverything(t); return; }
  markLast({ note: t.slice(0, 280) });
  $('note').hidden = true;
  $('kept').hidden = false;
  $('k-care').hidden = !maybeTrouble(t); // typed lines are not sent to anybody, so nobody can judge them but you
  $('k-text').textContent = t;
}

async function speakNote() {
  const b = $('n-mic');
  if (state.mic) { state.mic.stop(); return; }
  const mic = (state.mic = new Mic());
  try {
    b.classList.add('on');
    word(b, 'listening', 'Listening');
    const blob = await mic.listen({ most: 20 });
    if (!blob || state.screen !== 'landed') return;
    word(b, 'wait', 'One moment');
    const t0 = performance.now();
    const r = await post('/api/note', { audio: await toBase64(blob), ...(state.sum?.worked && { worked: true }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    if (j.mood === 'distress' || inTrouble(j.text)) { stopEverything(j.text); return; }
    state.calls.push({ what: 'Dictate wrote down your line, and it was read with care', ms: performance.now() - t0 });
    if (j.gentle) $('l-care').hidden = false; // it sounded heavy, but nobody was sure
    recorder(state.sum, state.tonight);
    $('n-text').value = j.text; // shown first, so nothing is kept that you have not read
    $('n-text').focus();
  } catch {
    $('n-text').placeholder = words('failed') || 'that did not work, but you can type it';
  } finally {
    if (state.mic === mic) state.mic = null;
    b.classList.remove('on');
    word(b, 'speak', 'Speak');
  }
}

/** This page, in the language of tonight. */
/** A phone can hand the picture to WhatsApp. A laptop saves it. */
const CAN_SEND = matchMedia('(pointer: coarse)').matches && Boolean(navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent); // a calendar file opens by itself there

const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };

export function landingButtons() {
  $('b-night').onclick = goodNight;
  $('note').onsubmit = (e) => { e.preventDefault(); keep($('n-text').value); };
  $('n-mic').onclick = speakNote;
  $('b-save').onclick = async () => {
    const { sum } = state, [first, last] = [Math.round(sum.paceStart), Math.round(sum.paceEnd)];
    const theirs = labels() && { ...labels(), stub: words('stub'), me: words('you'), quiet: words('silent'), facts: sum.paceStart && first - last > 1 ? words('cooled', { a: first, b: last }) : `${km(sum.seconds)} km` };
    const blob = await stubImage({ id: state.who, who: state.tonight, name: nameOf(state.who).split(' ')[0], sum, title: state.title, ...lastWords(), theirs });
    if (!CAN_SEND) { download(blob, 'seat-14b.png'); return; }
    // the picture says how it went for you. The words are for whoever gets it, and the link takes them there
    const goal = words(`${state.who}.goal`) || `Can you get ${state.tonight.they === 'he' ? 'him' : 'her'} to sleep before you land?`;
    navigator.share({ files: [new File([blob], 'seat-14b.png', { type: 'image/png' })], text: `${goal} ${home()}` }).catch(() => {});
  };
  $('b-cal').onclick = () => {
    const google = $('l-cal').querySelector('a')?.href;
    if (google && !$('l-cal').hidden && !APPLE) { open(google, '_blank', 'noopener'); return; } // pressed again, because nothing seemed to have happened
    const { last } = arc(readLog());
    const left = last ? Math.max(1, Math.round((last - Date.now()) / 864e5)) : ALL; // from tomorrow until the day the card names. Who has heard it all may hear it all again
    const tomorrow = nextEvening(Date.now(), Boolean(state.sum?.worked));
    const link = home();
    const { who, plan } = state.next;
    const { name, they } = CAST[who];
    const knew = pastWith(who).some((f) => f.said);
    // the reminder comes back to your workout, because that is what helped in the studies, see the README. Then it rings once, on the evening after it, and not every night
    const entry = plan ? asking(who) : words('call') ? [words('call', { a: nameOf(who) }), words('call_why')] : [`Seat 14B. ${name} has kept your seat.`, knew ? `${cap(they)} still knows what you told ${they === 'he' ? 'him' : 'her'}. Two slow minutes.` : 'Two slow minutes next to somebody who is afraid of flying.'];
    download(new Blob([plan ? askingCall(plan, link, entry) : boardingCall(left, tomorrow, link, entry)], { type: 'text/calendar' }), 'seat-14b.ics');
    const time = clock(tomorrow);
    const [when, ics] = [document.createElement('span'), document.createElement('span')];
    const a = Object.assign(document.createElement('a'), { href: plan ? googleAsking(plan, link, entry) : googleCall(left, tomorrow, link, entry), target: '_blank', rel: 'noopener' });
    if (plan) Object.assign(when, { textContent: `${onThatDay({ at: eveningAfter(plan), hour: true })}.`, lang: pageLang() });
    else word(when, left > 1 ? 'cal' : 'cal1', left > 1 ? `The next ${left} ${tomorrow.getHours() < 17 ? 'days' : 'evenings'}, at ${time}.` : `Tomorrow, at ${time}.`, { a: left, b: time });
    word(a, 'google', 'Put it into Google Calendar');
    word(ics, 'ics', 'Or open seat-14b.ics from your downloads.');
    $('l-cal').replaceChildren(when, ' ', a, '. ', ics);
    $('l-cal').hidden = false;
    word($('b-cal'), 'reminded', 'Now save it in your calendar'); // it is not in there yet, and only you can do that
  };
  $('landed').addEventListener('click', (e) => { if (performance.now() - state.landedAt < 1200 || performance.now() - state.foldedAt < 600) { e.preventDefault(); e.stopPropagation(); } }, true); // also when the hours have just gone away under your finger
}

/** The last thing you said that got an answer, for the picture. */
function lastWords() {
  const all = state.talk.filter((t) => t.keep && t.them);
  const x = all.filter((t) => !t.quiet).at(-1) || all.at(-1);
  return x ? { quiet: x.quiet && silent(), quote: x.you.print ? '' : x.you.text, print: x.you.print, caption: x.you.title, answer: x.them.text, english: x.them.en } : {};
}

export const redrawChart = () => state.sum && chart($('chart'), state.sum, firstName(), labels());
/** What stands on the chart, in the language of the page. */
const labels = () => words('c_fear') && { fear: words('c_fear', { a: nameOf(state.tonight.id) }), you: words('c_you'), off: words('c_off'), last: words('last_time').replace(/[:\s]+$/, ''), long: words('seconds', { a: state.sum.seconds }) };
