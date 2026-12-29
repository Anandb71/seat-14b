// Puts a flight together: the picture, the sound, the captions, your hands, and the clock.

import { Pen, clamp, mix } from './ink.js';
import { Stage, WORLD } from './scene.js';
import { CAST, CAST_IDS, FLIGHTS, TONGUES, clipList, crewLines, tape } from './cast.js';
import { atTheGate, Director, onlyOne, START_FEAR } from './director.js';
import { Cabin } from './sound.js';
import { paper } from './paper.js';
import { castPicker, choose, drawAsks, drawBelly, drawPlan, drawRing, drawThree, drawWorked, fetchCrew, flightTime, nextFlight as nextOne, outdated, somebodyNew, tonguePicker, waiting } from './ticket.js';
import { ask, backToIt, clearCabin, flyOn, lower, moreWays, notice, onCard, pickPhoto, recall, showPhoto, speakUp, stopEverything, tell } from './talk.js';
import { land, landingButtons, redrawChart } from './landing.js';
import { openLogbook } from './logbook.js';
import { openPlan } from './plan.js';
import { canRing, meet, tellBell } from './bell.js';
import { openRing, ringInTime } from './ring.js';
import { canTilt, feelBelly } from './tilt.js';
import { seen, take, unpacked } from './carry.js';
import { count } from './count.js';
import { worker } from './pack.js';
import { ahead, cameFromIt, evening, everyWeek, fillWeek, goWeekly, heardOf, isWeekly, keepJotted, knownTo, midway, moveList, otherHalf, planned, pretend, pretending, readLog, thatEvening, tick, upcoming, workouts } from './log.js';
import { sample } from './sample.js';
import { drawWay } from './way.js';
import { both, clock, nameOf, onThatDay, pageLang, pair, put, tag, whole, word, words } from './tongue.js';
import { $, cap, later, now, online, pause, show, state, step, still, view } from './state.js';

const stage = new Stage($('cabin'));
const pen = new Pen(stage.ctx);
const trail = []; // your last moments of breath, so that they can follow a little behind

// ------------------------------------------------------------------ taking the seat

async function board(cabin = new Cabin(), awake = cabin.wake(), feel = null) {
  const me = ++state.flightNo;
  const old = state.cabin;
  state.cabin = cabin;
  state.feel?.stop();
  state.feel = feel; // the phone lies on your belly, or null
  state.director = null;
  old?.close();
  await Promise.race([awake.catch(() => {}), pause(1500)]); // no sound card, or a phone that never answers: fly with captions
  if (me !== state.flightNo) { cabin.close(); return; }
  cabin.mute(!state.sound);
  cabin.start();
  cabin.chime();
  Object.assign(state, { calls: [], said: null, talk: [], answered: null, recalled: null, went: undefined, reply: null, sum: null, care: false, ticked: null });
  Object.assign(view, { way: 0, sleep: 0, dawn: 0, flash: 0, sign: true, ease: 0, grin: 0, show: 0, rise: 1, droop: 0, droopUntil: 0, lids: 0, yawn: 0, night: 0, lightUntil: 0, asleep: false });
  trail.length = tide = yawns = 0;
  yawnAt = -99;
  shore = null;
  ask(false);
  show('flight');
  const f = state.tonight; // only now, because until this moment a language could still arrive
  $('caption').hidden = $('hint').hidden = $('mine').hidden = $('slept').hidden = true;

  // the first lines are decoded now, the rest during the small talk. On a slow line the captions start without the voice
  let m = { clips: {} };
  let crew = { clips: {} };
  const staff = tape('crew', state.tongue);
  const list = Promise.all([
    Promise.resolve(state.manifest[f.tape] ?? choose(f.id, f.n)).then((x) => { m = x; }),
    feel && fetchCrew().then((x) => { crew = x; }),
  ]);
  await Promise.race([list, pause(2500)]);
  // out of breath? Then they talk about that first, and only the calm one of the third flight still has something to show you
  const hello = state.begun ? ['pride'] : !state.winded ? ['open', 'pride', 'copy'] : f.n === FLIGHTS ? ['open', 'ran', 'pride', 'copy'] : ['open', 'ran', 'slow'];
  const loudness = (k) => (k.startsWith(`${staff}/`) ? crew : m).clips[k.slice(k.indexOf('/') + 1)]?.up;
  const ready = async (k) => {
    if (cabin.clips.has(k)) return;
    try { await list; const bytes = await state.files.get(k); if (bytes) cabin.clips.set(k, Object.assign(await cabin.decode(bytes.slice(0)), { up: loudness(k) })); } catch {}
  };
  await Promise.race([Promise.all(hello.map((l) => ready(`${f.tape}/${f.lines[l].clip}`))), pause(2500)]);
  if (me !== state.flightNo) { cabin.close(); return; }
  for (const c of clipList(f.tape, f.n)) ready(`${f.tape}/${c.file}`);
  if (feel) for (const c of clipList(staff)) ready(`${staff}/${c.file}`);

  const known = !state.short && knownTo(f.id, f.n, Date.now(), state.winded);
  const story = f.n === 1 && !state.winded && !known ? onlyOne(f.plan) : f.plan;
  const d = (state.director = new Director({
    lines: feel ? { ...f.lines, ...crewLines(state.tongue) } : f.lines,
    plan: atTheGate(state.begun ? story.slice(2) : story, known && (f.n === 1 || (known.plan && !ahead(known, Date.now(), state.winded)))), // the first two lines are about the breaths that you have just taken together
    jolt: f.jolt,
    seconds: (clip) => (clip.startsWith(`${staff}/`) ? crew.clips[clip.slice(staff.length + 1)] : m.clips[clip])?.dur ?? 2.4,
    belly: feel?.belly,
    short: state.short,
    winded: state.winded,
    soon: wet(),
    hello,
    fear: state.begun || $('s-calm').checked ? Math.min(f.fear, 58) : state.short ? START_FEAR : f.fear,
    listen: !feel && $('s-listen').checked,
    long: state.long && !state.short ? 320 : 0, // five minutes of breathing, and a little small talk before it
    talks: online(),
    did: state.winded && online(), // the answers to that one are all written live
    goes: !planned(Date.now(), state.winded) && !everyWeek() && online(), // when is your next workout? That is what this is for, so everybody is asked, unless they know already
    on: { say, hint, ask, bump, stage: onStage },
  }));
  later(() => cabin.bump(0.7), 700);
  view.flash = still ? 0 : 1;
  d.begin(now());
  if (state.begun && !wet()) hint('how'); // the bar shows you when to let go, also when nobody has to explain it again
  if (known) recall(d, f, known);
  $('b-hold').hidden = !feel;
  if (f.dubbed) count('dubbed');
  count(state.short ? 'three' : feel ? 'takeoff-belly' : state.winded ? 'takeoff-worked' : 'takeoff');
}

/** What the phone feels goes straight into the flight. */
const felt = { in: () => { if (flying()) state.director.press(now()); }, out: () => { if (flying()) state.director.release(now()); } };

/** The phone could not feel anything, or you would rather hold the screen after all. */
function noBelly() {
  state.feel?.stop();
  state.feel = null;
  $('b-hold').hidden = true;
}

const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
const HEARD_BACK = new Set(['kind', 'funny', 'honest', 'rude', 'alarm', 'what', 'here']);
/** Under a line that is only for you: who wrote it, who picked it and who speaks it. Three of the four writers have another name than the house they work in. */
const writtenBy = ({ by, crowded, buffer }, a = whole(by)) => (/^Sarvam/.test(a) ? words('by', { a }) : words('by_on', { a })) || `Written just now ${/^Sarvam/.test(a) ? '' : 'on Sarvam '}by ${a}, picked by Prism${crowded ? '' : ' and Clef'}${buffer ? ', spoken by Sarvam' : ''}`;

function say(clip, meta) {
  const L = state.director.lines;
  const { line, live } = meta;
  const { text, en, crew } = live || L[line];
  $('slept').hidden = true; // "Are we there?" Nobody is asleep any more
  if (line === 'found') count('belly-found');
  if (line === 'quiet') notice(state.director); // you say nothing, so they look over to you
  const buffer = live ? live.buffer : state.cabin.clips.get(crew ? clip : `${state.tonight.tape}/${clip}`);
  if (buffer) state.cabin.speak(buffer);
  else if (live) view.mumble = now() + meta.seconds; // the lips move, and the engine is louder. You read what it was
  if (live && live === state.director.memory) state.recalled = live; // you may answer that later, when they ask you something
  if (live && live === state.director.saw) { count('noticed'); state.talk.push({ quiet: true, you: { text: '' }, them: live, keep: true }); }
  if (live ? live === state.reply : HEARD_BACK.has(line)) { // only what was really said aloud
    if (!state.answered) count('heard'); // they stayed for what came back
    state.answered = live || L[line];
    const last = state.talk.at(-1);
    if (last && !last.them) last.them = state.answered;
    later(lower, (meta.seconds + 1.2) * 1000); // they have seen your photo
  }
  const drowsy = clip.endsWith('.hush') || L[line]?.feel === 'hush' || Boolean(live?.drowsy);
  view.mute = !!crew; // the crew speaks, not the face you see
  if (crew) { caption(text, en, tag(TONGUES[state.tongue || 'en'].lang), false); $('caption').classList.add('crew'); view.lookTo = [0.1, -0.6]; return; }
  if (state.director?.open && line !== 'hm') onCard(text, en, tag(state.tonight.lang), live?.by && writtenBy(live)); // while they only wait, the question stays where it is
  // small print: what is being written for you at this moment, and then who wrote it. The last whisper of the night has none.
  // With only three breaths it is the same sentence every time, and the small print counts them
  const { reply, short, spoken } = state.director;
  const byline = short && L[line]?.moods ? (words('c_you') ? `${words('c_you')} ${spoken.length}` : `${NTH[spoken.length - 1]} breath`) : live ? (!live.by ? '' : `${writtenBy(live)}${buffer ? '' : `. ${words('unvoiced') || 'This time the voice did not come through.'}`}`) : line === 'hm' && reply?.writing && !reply.line && !reply.ready ? words('writing') || 'Four models are writing, just for you' : '';
  caption(text, en, tag(state.tonight.lang), drowsy, byline);
  // small acting: where they look, and the ease that goes through a face with a good sigh
  const helping = state.n === 3 && line !== 'tale4';
  if (line === 'pride') view.lookTo = state.n === 3 ? [-0.8, 0.1] : [0.35, 0.7];
  else if (L[line]?.moods || line === 'first' || line === 'see') view.lookTo = helping ? [-0.7, 0.1] : [0.12, -0.08];
  else if (line !== 'bump') view.lookTo = [0.75, 0.05];
  if (line === 'bump') view.jolt = 1;
  if (L[line]?.feel === 'relief' || L[line]?.feel === 'hush') view.ease = 1;
  if (L[line]?.feel === 'laugh') view.grin = 1;
  if (drowsy) {
    view.droop = 0.5 * (1 - view.fear);
    view.droopUntil = now() + meta.seconds + 0.6;
  }
}

let captionTimer;
function caption(text, en, lang, drowsy, byline = '') {
  const box = $('caption');
  $('c-line').textContent = text;
  $('c-line').lang = lang;
  $('c-en').textContent = en || '';
  $('c-live').textContent = byline;
  box.hidden = false;
  box.classList.remove('crew');
  document.body.classList.toggle('reads-english', !state.tongue && !/^en/.test(lang)); // then it is what they read, and no longer the small print
  box.style.setProperty('--f', clamp((view.fear - 0.25) * 1.5));
  box.classList.toggle('shake', !still && view.fear > 0.3);
  const [x, y] = stage.at(WORLD.faceX + (drowsy ? 290 : 205), 300); // a sleepy head tips over to this side
  box.style.left = `${Math.min(x, innerWidth - box.offsetWidth - 20)}px`;
  box.style.top = `${Math.max(76, y)}px`;
  makeRoom(box);
  $('live').textContent = en || text;
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => { box.hidden = true; }, 5200);
}

/** The photo you hold up sinks until it covers none of their words. On a phone it is above them anyway. */
function makeRoom(box) {
  const p = $('print');
  if (p.hidden) return;
  const b = box.getBoundingClientRect();
  const top = p.offsetTop;
  const inTheWay = top < b.bottom + 20 && top + p.offsetHeight > b.top && p.offsetLeft < b.right;
  p.style.translate = inTheWay ? `0 ${Math.ceil(b.bottom + 20 - top)}px` : '';
}
// it may come up in the middle of a sentence, and it gets taller when somebody writes on it
new ResizeObserver(() => { if (!$('caption').hidden) makeRoom($('caption')); }).observe($('print'));

const touches = () => matchMedia('(pointer: coarse)').matches;
/** A phone held upright: the whole lower half is there for the tide of your breath, so nothing may cover it. */
const wet = () => touches() && $('pad').clientHeight > 0;

/** The bar lies on the armrest under your hand and theirs, where you look anyway. */
function armrest() {
  const [[x, y], [end]] = [stage.at(850, 922), stage.at(1330, 922)];
  for (const [k, v] of [['x', x], ['y', Math.min(y, innerHeight - 36)], ['w', end - x]]) $('hint').style.setProperty(`--${k}`, `${Math.round(v)}px`);
  word($('h-go'), 'let_go', 'let go');
}

function hint(kind) {
  const h = $('hint');
  const { they } = state.tonight;
  const touch = touches();
  const water = wet();
  const put = (html, { tide = false, gone } = {}) => {
    $('h-text').innerHTML = html;
    $('h-tide').hidden = !tide;
    h.classList.toggle('wet', water); // written on the paper, and the water rises behind it
    h.classList.toggle('tank', touch); // a bar that looks like water
    h.classList.remove('pulse', 'small');
    h.hidden = false;
    $('live').textContent = ($('h-text').querySelector('small') || $('h-text')).textContent;
    clearTimeout(state.hintTimer);
    if (gone) state.hintTimer = later(settle, gone);
  };
  // the key and the tide of your breath stay under the two hands, and only a phone held upright has another place for that
  const settle = () => { if (water || !state.director?.presses) h.hidden = true; else { h.classList.add('small'); armrest(); } };
  const known = water ? 11000 : 16000; // by then you have done it a few times
  const hold = touch ? '<b>Hold the screen</b>' : 'Hold <kbd>space</kbd>';
  const copies = water ? '' : ` copies_${they}`; // on a phone the ticket has just said it, they will say it themselves, and their words need the room
  const how = `${touch ? 'how_touch' : 'how_space'}${copies}`;
  // on a phone one thought to a line. On a laptop only the last sentence stays in one piece, or "you." is left alone in a row
  const lines = (s) => (water ? `<span>${s.replace(/<br>/g, '').replace(/([,.।]) /g, '$1</span> <span>')}</span>` : s.replace(/([.।]) ([^.।<>]+[.।])$/, '$1 <span class="whole">$2</span>'));
  const teach = (keys, english) => put(both(keys, english, lines), { tide: !water, gone: state.director?.knows && known });
  const full = water ? 'until the water reaches the red line' : 'until the bar is full'; // nobody can count to four and listen to a story
  if (kind === 'how' && state.short) teach(how, `${hold} and breathe in ${full}, then <b>let go</b>. <br>Three slow ones. Listen to what they do to ${they === 'he' ? 'his' : 'her'} voice.`);
  else if (kind === 'how' && state.winded) teach(`${touch ? 'worked_touch' : 'worked_space'}${copies}`, `${hold} to breathe in, <b>let go</b> to breathe out. <br>The ${water ? 'water' : 'bar'} starts fast and slows down with you.${water ? '' : ` ${cap(they)} copies you.`}`);
  else if (kind === 'how') teach(how, `${hold} and breathe in ${full}. <br><b>Let go</b> and breathe out until it is empty.${water ? '' : ` ${cap(they)} copies you.`}`);
  if (kind === 'pulse' && state.director?.pressed && !state.director.carried) { state.director.carried = true; count('carried'); } // their hands lay still, and the story went on by itself
  if (kind === 'pulse' && !state.feel) { if (h.hidden || h.classList.contains('small')) hint('how'); h.classList.add('pulse'); }
  if (kind === 'awake') put(words('awake') || `Only resting. Go down with ${they === 'he' ? 'his' : 'her'} hand and ${they} may still fall asleep. We land when five minutes are up.`, { tide: !water, gone: 16000 });
  if (kind === 'known') { clearTimeout(state.hintTimer); state.hintTimer = later(settle, known); }
  if (kind === 'keep') teach(touch ? 'keep_touch' : 'how_space', `<b>Keep ${touch ? 'your thumb' : 'the space bar'} down.</b> The ${water ? 'water only rises' : 'bar only fills'} while you hold. <br>When it ${water ? 'reaches the red line' : 'is full'}, <b>let go</b>.`);
  if (kind === 'follow') put(both('follow', `A little slower. Breathe with ${they === 'he' ? 'his' : 'her'} hand: up is in, down is out.`), { tide: !water, gone: 15000 });
  if (kind === 'listen') put(state.feel ? 'I lost your breath for a moment. Just listen until I find it again.' : both('listen', 'Just listen, and breathe along with the hands.'), { gone: 6000 });
  if (kind === 'belly') put(both('lying', 'Lie down, or lean back. In a moment the crew will tell you where to put the phone.'), { gone: 12000 });
  if (kind === 'lost') { count('belly-lost'); noBelly(); put(both('lost', 'I cannot feel your breath tonight. Just listen, or hold the screen to breathe.'), { gone: 14000 }); }
  if (kind === 'long') put(words('long') || 'Asleep. Keep breathing if you like. We land when five minutes are up.', { gone: 7000 });
}

function bump() {
  state.cabin.bump(1);
  view.shake = still ? 0 : 1.6;
  view.flash = still ? 0 : 1;
  view.jolt = 1;
  view.lookTo = [-0.9, -0.1];
}

/** The ticket asked you something, and this is the answer. */
function slept() {
  if (state.director?.stage !== 'asleep') return;
  if (!$('caption').hidden && $('pad').clientHeight) { later(slept, 300); return; } // their last whisper first: with the screen upright both stand in the same place
  const { they } = state.tonight;
  const line = word($('slept'), `${state.who}.slept`, `${cap(they)} is asleep. That was you.`);
  $('slept').innerHTML = `<span>${line.replace(/([.।]) /, '$1</span> <span>')}</span>`; // when there is no room for both, each sentence gets a row
  $('live').textContent = line;
  $('slept').hidden = false;
}

function onStage(name) {
  if (name === 'asleep') {
    view.sign = false;
    $('hint').hidden = true;
    if (state.long) hint('long');
    else if (!state.feel && state.director?.pressed && !state.director.auto) later(slept, 2200);
  }
  if (name === 'landed') land();
}

// ------------------------------------------------------------------ hands

let holding = false;
const flying = () => state.screen === 'flight' && !state.held && state.director;
let began = 0, taps = 0; // when this breath in began, and how many in a row were over at once
function down(at = now()) {
  if (!flying() || holding || state.feel) return;
  if (state.director.open && $('said').value.trim()) { $('ask').onsubmit(new Event('submit')); if (!flying()) return; } // whoever has written something and breathes on has said it
  if (!state.director.pressed && !state.short) count('pressed'); // somebody breathes with them and does not only watch
  $('hint').classList.remove('pulse');
  holding = true; began = at; state.cabin.wake(); state.director.press(at);
}
function up() {
  if (!holding) return;
  holding = false;
  if (!flying()) return;
  const d = state.director, t = now();
  d.release(t);
  const quick = d.winded ? 0.4 : 0.7; // out of breath, even a real one is short
  if (!d.knows && t - began > quick * 2) { d.knows = true; hint('known'); } // now they have done what stands there. Before that it does not go away
  taps = t - began < quick ? taps + 1 : 0;
  if (taps === 2 && !d.knows && !d.open) hint('keep'); // they tap, or they swipe, and nothing happens
}

const TYPING = 'input, textarea, button, summary, a, label';
/** Whoever breathes on gets the picture back: the question becomes small again, unless something is written there. */
function fold() {
  document.activeElement?.blur?.();
  if (!$('said').value.trim() && !$('b-mic').hidden) $('ask').classList.add('brief');
}
let leaning = 0; // a space bar that was pressed on a button or behind a word
addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target === $('l-title')) return e.preventDefault(); // still breathing when the card came, so do not scroll it away
  // they asked you something, and you simply start to type
  if (state.director?.open && flying() && e.key.length === 1 && e.code !== 'Space' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.(TYPING)) { $('ask').classList.remove('brief'); $('said').focus(); return; }
  if (e.code === 'Escape' && flying() && !$('ask').hidden) { fold(); return; }
  if (e.code !== 'Space' || !flying()) return;
  // the same rule as for a finger: a tap presses what has the focus, a longer press is a breath. In an empty field it is one at once
  const on = e.target.closest?.(TYPING);
  const words = on === $('said') && on.value.trim();
  if (!words || e.repeat) e.preventDefault();
  if (e.repeat || leaning) return;
  if (on && (words || on.matches('button'))) leaning = setTimeout(() => { leaning = 0; if (words) on.value = on.value.trimEnd(); fold(); down(); }, words ? 700 : 350); // slow typists rest on the space bar
  else { fold(); down(); }
});
addEventListener('keyup', (e) => {
  if (e.code !== 'Space') return;
  const on = e.target.closest?.(TYPING);
  if (flying() && !(on === $('said'))) e.preventDefault();
  if (leaning) { clearTimeout(leaning); leaning = 0; if (flying() && on?.matches('button')) on.click(); }
  up();
});
// in the dark a touch, or a blanket, only turns the light on. It takes a second one to press anything
let blind = false;
addEventListener('pointerdown', (e) => {
  blind = view.night > 0.3;
  if (state.screen === 'flight') stayAwake(true); // some phones only allow it during a tap, so after a look at WhatsApp ask again
  if (!e.target.closest('#b-night')) view.lightUntil = now() + 12;
  if (blind) { e.preventDefault(); e.stopPropagation(); }
}, true);
addEventListener('click', (e) => { if (blind) { blind = false; e.preventDefault(); e.stopPropagation(); } }, true);
let resting = 0, restedAt = 0; // a finger lying on the question
let breathed = false;
let slow = null, made = -999; // the button under that finger, and when this page has pressed one for it
let finger = null, second = 0; // the one that breathes, and when another one came down
let thumb = [-999, 0]; // where it breathed last
addEventListener('pointerdown', (e) => {
  clearTimeout(resting); // two fingers on the question left one of two clocks running, and that was a breath nobody held
  resting = 0;
  if (holding) { second = e.timeStamp; return; } // one more finger, or the ball of the thumb, starts nothing
  finger = e.pointerId;
  breathed = false;
  if (!flying() || e.target.closest('input, header, dialog, a, #b-hold')) return;
  if (!e.target.closest('form')) { e.preventDefault(); fold(); thumb = [e.clientX, e.clientY]; down(); return; }
  // on a phone the question lies on top of the thumb pad: a tap answers it, a longer press is a breath, and that one began when the finger came down. Slow fingers get more time on a button
  if (e.pointerType !== 'touch') return;
  // it has just come up under the thumb that was breathing there, and that thumb still means the next breath. It presses nothing, but the one after it does
  if (state.director.open && now() - state.director.askedAt < 3.5 && Math.hypot(e.clientX - thumb[0], e.clientY - thumb[1]) < 70) { thumb = [-999, 0]; breathed = true; down(); return; }
  slow = e.target.closest('button');
  restedAt = now();
  resting = setTimeout(() => { resting = 0; breathed = true; down(restedAt); }, slow ? 1000 : 300);
});
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, (e) => {
  if (holding && k !== 'blur' && e.pointerId !== finger && e.timeStamp - second < 600) return; // it only touched, and the thumb is still down
  if (k === 'pointerup' && resting && slow && now() - restedAt > 0.4 && slow.contains(document.elementFromPoint(e.clientX, e.clientY))) tapFor(slow);
  clearTimeout(resting); resting = 0; up(); if (breathed && flying()) fold(); // only now, because nothing may vanish under a finger
});
/** After half a second a phone no longer calls it a tap, and tells nobody. Many fingers are slower than that. */
function tapFor(b) {
  const waits = setTimeout(() => { made = performance.now(); b.click(); }, 80);
  b.addEventListener('click', () => clearTimeout(waits), { once: true });
}
addEventListener('blur', () => { clearTimeout(leaning); leaning = 0; }); // another window took the space bar away
$('ask').addEventListener('click', (e) => { if (breathed || (e.isTrusted && performance.now() - made < 400)) { breathed = false; e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('contextmenu', (e) => { if (flying()) e.preventDefault(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { up(); if (flying()) state.cabin.ctx.suspend(); return; } // the story waits for you, so the cabin does too
  step();
  if (flying()) { state.cabin.revive(); stayAwake(true); }
});

/** Nobody touches the screen while they only listen, so ask the phone not to go to sleep before the passenger does. */
let lamp = null; // the promise of a lock
function stayAwake(on) {
  if (!on) { lamp?.then((l) => l?.release()).catch(() => {}); lamp = null; return; }
  const gone = () => { lamp = null; return null; }; // also when the phone takes it back, for example while you are away
  lamp ??= navigator.wakeLock?.request('screen').then((l) => { l.addEventListener('release', gone); return l; }, gone);
}
document.addEventListener('screen', () => stayAwake(state.screen === 'flight'));

// after a mouse click on Sound or Words the space bar has to breathe again. Keyboard users keep their place
$('controls').addEventListener('click', (e) => { if (e.detail) document.activeElement?.blur(); });
$('b-sound').onclick = (e) => { state.sound = !state.sound; state.cabin?.mute(!state.sound); e.currentTarget.setAttribute('aria-pressed', String(state.sound)); };
$('b-words').onclick = (e) => { state.words = !state.words; document.body.classList.toggle('nowords', !state.words); e.currentTarget.setAttribute('aria-pressed', String(state.words)); };

// the back button of a phone leads to the gate, and only from there out of the app
document.addEventListener('screen', () => { if (state.screen === 'flight' && !history.state?.air) history.pushState({ air: true }, ''); });
addEventListener('popstate', () => { if (state.held) $('help').close(); else if (state.screen !== 'ticket') toGate(undefined, soFar()); });

const toGate = (n = state.screen === 'landed' ? nextOne(state.who) : state.n, line = null) => {
  const told = state.screen === 'flight' && !state.care && state.said?.plan, no = state.screen === 'flight' && !state.care && (state.said?.none || state.said?.home);
  keepJotted(); // it is in the book, also when they never landed
  const about = state.screen === 'flight' && !state.care && typeof state.went === 'boolean' && state.recalled?.back; // the workout they have asked about, and you have answered
  if (about) { tick(about, state.went); heardOf({ at: about }); }
  if (state.screen === 'flight' && state.winded && !state.care && (state.said || state.director?.breath.cycles.length > 2)) cameFromIt(); // three breaths or an answer, so it was no slip of the finger
  const early = state.screen === 'flight' && !line && !told && !no; // whoever gets up after a moment may like somebody else better, so on a phone the four faces come first
  clearCabin();
  show('ticket');
  choose(state.who, n);
  document.body.classList.toggle('others', early);
  if (told) promised(told); else if (no) smallDoor();
  else if (line) put($('t-goal'), 'so_far', ...line);
  if (told || no || line) $('t-goal').classList.add('told');
};
/** Whoever leaves early has not done it for nothing. The big words say when they go and who is going to ask, and "at six" can be both, so one tap turns it around. */
function promised(plan) {
  const { name, they } = CAST[state.who], theirs = words(`asks_${they}`, { a: nameOf(state.who) }), english = `${name} will ask how it went.`, day = onThatDay(plan);
  pair($('t-goal'), theirs && `${day}. ${theirs}`, theirs ? english : `${day}. ${english}`);
  const other = plan.either && otherHalf(plan);
  if (!other) return;
  const b = Object.assign(document.createElement('button'), { type: 'button', lang: pageLang(), textContent: `${clock(other.at)}?` });
  b.onclick = () => {
    if (isWeekly(plan)) goWeekly(everyWeek().days, other);
    moveList(plan.at, other);
    choose(state.who, state.n);
    promised(other);
    $('t-goal').classList.add('told');
    $('t-goal').querySelector('button').focus({ preventScroll: true });
  };
  $('t-goal').append(' ', b);
}
/** "I do not go to the gym." Then nobody asks again, but ten easy minutes at home are one tap away. */
function smallDoor() {
  pair($('t-goal'), words('easy'), 'If you ever feel like it: ten easy minutes at home count, too.');
  const b = Object.assign(document.createElement('button'), { type: 'button', lang: pageLang(), textContent: words('easy_go') || 'Plan ten easy minutes' });
  b.onclick = () => openPlan(undefined, true);
  $('t-goal').append(' ', b);
}
/** Whoever leaves in the middle reads on the ticket what their breaths have done so far. */
function soFar() {
  const d = state.director, breaths = d?.breath.cycles.length;
  if (state.screen !== 'flight' || !(breaths > 2) || d.short || d.auto || d.fear > d.history[0].fear - 5) return null;
  const he = state.tonight.they === 'he';
  const [from, to] = [d.history[0].fear, d.fear].map(Math.round);
  return [`In ${breaths} breaths ${he ? 'his' : 'her'} fear went from ${from} to ${to}. ${cap(state.tonight.they)} is ${/asleep/.test(d.stage) ? 'asleep now' : 'still awake'}.`, { a: breaths, b: from, c: to }];
}
$('b-leave').onclick = () => toGate(state.n, soFar());
$('b-other').onclick = () => { clearCabin(); show('ticket'); choose(somebodyNew(state.who) || CAST_IDS[(CAST_IDS.indexOf(state.who) + 1) % CAST_IDS.length]); };
const takeSeat = ({ short = false, winded = false } = {}) => { stayAwake(true); state.long = !short && $('s-long').checked; Object.assign(state, { short, winded, begun: false, lying: false }); board(); };
$('b-board').onclick = () => takeSeat({ winded: Boolean(midway()) }); // with half of your plan ticked you come straight from it, whichever button you take
$('b-three').onclick = () => takeSeat({ short: true });
$('b-worked').onclick = () => takeSeat({ winded: true });
const nextFlight = async (long) => {
  stayAwake(true); // here and not later, because some phones only allow it during a tap
  state.long = long;
  state.begun = state.short && state.next.n === 1 && state.next.who === state.who; // after three breaths with somebody the story simply goes on
  state.short = state.winded = false; // by now you have your breath back
  const cabin = new Cabin();
  const awake = cabin.wake(); // at once, while the tap still counts for the browser
  const feel = state.lying ? await feelBelly(felt) : null; // who was lying down stays lying down
  await choose(state.next.who, state.next.n);
  board(cabin, awake, feel);
};
$('b-belly').onclick = async (e) => {
  const b = e.currentTarget;
  if (b.disabled) return;
  b.disabled = true;
  stayAwake(true);
  state.long = $('s-long').checked;
  state.short = state.winded = state.begun = false;
  const cabin = new Cabin();
  const awake = cabin.wake();
  const feel = await feelBelly(felt);
  b.disabled = false;
  if (state.screen !== 'ticket') { feel?.stop(); cabin.close(); return; } // they took an ordinary seat while the phone was still asking
  if (!feel) { stayAwake(false); cabin.close(); $('t-belly').textContent = 'This phone does not tell web pages how it lies. Take seat 14B and hold the screen instead.'; return; }
  state.lying = true;
  board(cabin, awake, feel);
};
$('b-hold').onclick = () => { state.lying = false; noBelly(); state.director?.letGo(now(), true); };
$('b-own').onclick = () => location.reload(); // the made up evening ends with the page, and so does the one that was only for looking
$('b-again').onclick = () => (pretending() ? location.reload() : nextFlight(state.short && $('s-long').checked)); // the three breaths were only in between
$('b-long').onclick = () => nextFlight(true);
$('s-long').onchange = flightTime;
$('b-mic').onclick = (e) => { if (e.detail) e.currentTarget.blur(); speakUp(); }; // the space bar goes back to breathing
$('b-photo').onclick = (e) => { if (e.detail) e.currentTarget.blur(); pickPhoto(); };
$('photo').onchange = (e) => { const [file] = e.target.files; e.target.value = ''; showPhoto(file); }; // emptied, so that the same photo can be picked again
$('photo').addEventListener('cancel', () => clearInterval(state.picking));
$('ask').onsubmit = (e) => { e.preventDefault(); const w = $('said').value.trim(); if (w) { document.activeElement?.blur(); tell(w); } };
for (const k of ['input', 'pointermove', 'focusin']) $('ask').addEventListener(k, (e) => { if (e.pointerType !== 'touch') state.director?.touch(now()); }); // the question waits while you are busy with it. A thumb that breathes on the card is not, and no thumb lies quite still
let wrote = -99; // when the last letter came, or the finger in the field
for (const k of ['input', 'focus']) $('said').addEventListener(k, () => { wrote = now(); backToIt(); });
$('b-ways').onclick = moreWays;
$('b-notes').onclick = () => $('notes').showModal();
for (const b of ['b-log', 'b-log2']) $(b).onclick = () => openLogbook($('logbook'));
$('logbook').addEventListener('wiped', () => { state.ticked = null; toGate(1); });
$('logbook').addEventListener('close', () => { // you may have ticked something in it, or taken a tick away again, and then what the ticket said about that is no news any more
  if (state.ticked && workouts().find((w) => w.at === state.ticked.at)?.went !== state.ticked.went) state.ticked = null;
  if (state.screen === 'ticket') choose(state.who, state.n, false);
});
$('b-plan').onclick = () => openPlan();
$('plan').addEventListener('close', () => { if (state.screen === 'ticket') choose(state.who, state.n, false); }); // there is a plan now, or it is done, and then the ticket says something else
$('b-ring').onclick = () => openRing();
$('b-asks').onclick = () => { const q = new URLSearchParams(location.search); q.set('evening', ''); location.search = q; }; // see below
let lookedAt = Date.now();
/** A page that stays open over night, or in a pocket: a fixed day may have begun, tomorrow has become today, and the workout of this evening is over by now. */
function inTime() {
  if (state.screen !== 'ticket' || document.querySelector('dialog[open]')) return;
  const then = lookedAt;
  lookedAt = Date.now();
  if (fillWeek(state.who) || outdated(then)) choose(state.who, state.n, false);
}
setInterval(() => { inTime(); ringInTime(); tellBell(); }, 10_000);
document.addEventListener('visibilitychange', () => { if (document.hidden) tellBell(); else inTime(); });
$('ring').addEventListener('close', () => { if (state.screen === 'ticket') choose(state.who, state.n, false); }); // you may have told him that you are going today
$('plan').addEventListener('cool', () => { if (state.screen !== 'ticket') toGate(); takeSeat({ winded: true }); }); // every box is ticked, and now the breath may come down
// a finger or a space bar that was still breathing must not wipe the card away before anybody has read it
const tooSoon = () => performance.now() - state.helpAt < 1500;
$('b-ok').onclick = () => { if (!tooSoon()) $('help').close('on'); };
$('b-out').onclick = () => { if (!tooSoon()) $('help').close(); };
$('help').addEventListener('cancel', (e) => { if (tooSoon()) e.preventDefault(); });
$('help').addEventListener('close', () => {
  if (state.held && $('help').returnValue === 'on') { holding = false; flyOn(); return; } // a false alarm should not cost anybody their flight
  state.held = false;
  if (state.screen !== 'landed') toGate();
});
landingButtons();

// ------------------------------------------------------------------ the thumb pad on phones

let tide = 0; // 0 to 1: how far along a slow breath you are, at the pace that is right for you now
let tapped = false;
/** It is full when it is time to let go, and empty when it is time for the next one. A phone also taps your thumb, for closed eyes. */
function moveTide(b, dt, byHand) {
  const rising = b.phase === 'in' || (resting && now() - restedAt > 0.3); // also while nobody knows yet whether this is a breath or a slow tap
  tide = clamp(tide + (rising ? dt / b.guide.in : -dt / b.guide.out));
  if (!rising) tapped = false;
  else if (tide === 1 && !tapped) { tapped = true; if (byHand && !still) navigator.vibrate?.(18); }
}

/** A sheet to draw on, as sharp as the screen. Null while it is hidden. */
function sheet(c) {
  const [w, h] = [c.clientWidth, c.clientHeight];
  if (!w || !h) return null;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  const x = c.getContext('2d');
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, w, h);
  return { x, w, h };
}

/** From where to where, how far your breaths have brought you, and how long it still takes. */
const map = () => ({ from: state.tonight.from[0], to: state.tonight.to[0], far: view.way, wait: state.director?.left(now()) ?? null, hand: words('cal') && HAND });

/** On a laptop the map hangs next to the seat sign. */
function drawPlate() {
  const s = sheet($('way'));
  if (!s) return;
  const p = new Pen(s.x);
  p.begin(0.04 + view.fear * 0.2, pen.boil);
  drawWay(s.x, p, { ...map(), left: 11, right: s.w - 11, y: s.h / 2, type: 16 });
}

const HAND = getComputedStyle(document.documentElement).getPropertyValue('--hand').trim() || 'Kalam, cursive';
let shore = null; // how far down the line is
/** The lower half of a phone is a place for your thumb. It fills like a tide while you breathe in, up to a line, and the line is the map. */
function drawPad(level, d) {
  const s = sheet($('pad'));
  if (!s) return;
  const { x, w, h } = s;
  const p = new Pen(x);
  p.begin(0.04 + view.fear * 0.3, pen.boil);
  // Low enough that what they say never covers it, above the box that talks about it, and lower still while a question lies on top
  const top = $('pad').getBoundingClientRect().top;
  let low = 150 + Math.min(44, (h - 150) * 0.2);
  if (!$('caption').hidden) low = Math.max(low, $('caption').getBoundingClientRect().bottom - top + 26); // three lines and the name of who wrote them
  if (!$('hint').hidden) low = Math.min(low, $('hint').getBoundingClientRect().top - top - 14);
  if (!$('ask').hidden && $('ask').classList.contains('brief')) low = Math.min(h - 40, Math.max(low, $('ask').getBoundingClientRect().bottom - top + 34));
  shore = shore === null ? low : mix(shore, low, 0.35);
  const y = h - 10 - level * (h - 14 - shore);
  const wave = Array.from({ length: 7 }, (_, i) => [(w / 6) * i, y + Math.sin(i * 1.4 + view.t * 0.9) * 5]);
  p.hatch([...wave, [w + 10, h + 20], [-10, h + 20]], { angle: -0.95, gap: 15, w: 1.8, density: 1, color: 'rgba(47,86,115,.75)', raw: true, amp: 0 });
  p.line(wave, 4.5, { color: '#2f5673', taper: 0.1 });
  if (!d || state.feel) return; // with the phone on your belly nobody looks
  const full = level > 0.985;
  if (d.short) for (let k = 0; k < 9; k++) p.line([[(w / 9) * k + 5, shore], [(w / 9) * (k + 0.66), shore]], full ? 5 : 3, { color: '#b63a26', raw: true, amp: 0.3, taper: 0.1 });
  else drawWay(x, p, { ...map(), left: 12, right: w - 12, y: shore, strong: full, lift: clamp(level * 10 - 9) * 5 });
  // only when it is time, or it is an order to somebody who has just put their thumb down. After five breaths they know, and the line speaks every language
  if (d.breath.phase !== 'in' || d.auto || level < 0.85 || d.breath.cycles.length > 4) return;
  const go = words('let_go');
  x.font = `${go && !/^(hi|mr)$/.test(state.tongue) ? 400 : 700} ${full ? 27 : 19}px ${HAND}`; // only Kalam has a bold hand
  x.textAlign = 'center';
  x.fillStyle = '#b63a26';
  x.fillText(go || 'let go', w * 0.6, shore - 12);
}

// ------------------------------------------------------------------ every frame

let lastDraw = 0;
let nextBlink = 2;
let openEyes = 0;
let phase = 'rest';
let phaseAt = 0;
let sighed = 0; // the breath out that has already softened their face
let yawns = 0, yawnAt = -99; // how often tonight, and when the last one began
let busy = 0.02; // seconds between frames, on average
const params = new URLSearchParams(location.search);
const LIGHT = params.has('light'); // for filming: the light stays on
// late in the evening a phone is a lamp in your face, so there it is always a little dimmer
const hour = new Date().getHours();
const LATE = !LIGHT && (hour >= 21 || hour < 5) && matchMedia('(pointer: coarse)').matches ? 0.2 : 0;

function frame() {
  requestAnimationFrame(frame);
  const dt = step();
  if (!state.tonight) return;
  busy += (dt - busy) * 0.04;
  if (busy > 0.06 && stage.sharp > 0.5) { stage.sharp -= 0.25; stage.size(); busy = 0.02; } // smaller is better than later
  const t = now();
  view.t = t % 1000;
  const d = state.director;
  if (d && !d.short) {
    if (!d.counted && d.breath.cycles.length > 2) { d.counted = true; count('breathing'); } // they stayed for three breaths
    if (!d.halfway && d.way(t) >= 0.5) { d.halfway = true; count('halfway'); }
  }
  const ease = (from, to, speed) => from + (to - from) * Math.min(1, dt * speed);

  if (state.held) { view.fear = ease(view.fear, 0.1, 3); view.lookTo = [0.3, 0]; } // behind the help card nobody is afraid
  if (d && state.screen !== 'ticket' && !state.held) {
    state.feel?.feed(t);
    if (d.open && document.activeElement === $('said') && t - wrote < ($('said').value.trim() ? 60 : 20)) d.touch(t); // they are about to write, or half a sentence stands there, so wait for it, but not for somebody who has put the phone away
    if (state.screen === 'flight') d.tick(t, dt);
    if (state.director !== d) return;
    const b = d.breath;
    moveTide(b, dt, !d.auto && !state.feel);
    trail.push([t, b.level]);
    while (trail.length > 2 && trail[1][0] < t - 0.4) trail.shift();
    view.mine = mix(0.06, 0.92, b.level);
    const asleep = d.stage === 'asleep';
    const teaching = state.screen === 'flight' ? d.showing(t) : null;
    const sway = (t - (d.sleptAt ?? t)) * 0.72 - 1.5; // about seven breaths a minute, all their own
    view.theirs = asleep ? 0.5 + 0.5 * Math.sin(sway) : teaching ?? mix(0.06, 0.92, trail[0][1]);
    view.show = ease(view.show, teaching === null ? 0 : 1, 3);
    view.rise = ease(view.rise, asleep ? 0.25 : d.breath.cycles.length < 3 ? 1 : 0.62, 1.2); // the first breaths are the clearest
    view.breath = ease(view.breath, view.theirs, 9);
    const most = { resting: 45, landed: 22 }[d.stage] ?? 100; // with the wheels on the ground everybody is braver
    const giving = d.giving(t);
    view.fear = ease(view.fear, Math.min(d.fear - giving, most) / 100, 1.6);
    if (giving > 3 && !d.auto && sighed !== b.since) { sighed = b.since; view.ease = Math.max(view.ease, 0.54); } // you let go, and it goes through their face
    const heavy = d.stage === 'breathing' ? 0.42 * clamp(1 - view.fear / 0.3 - view.jolt) * clamp((view.way - 0.4) * 2) : 0; // first they stop being afraid, and then they get tired
    const lids = asleep ? 1 : d.stage === 'resting' ? 0.75 : t < view.droopUntil ? Math.max(view.droop, heavy) : heavy;
    view.sleep = ease(view.sleep, lids, lids > view.sleep ? 0.9 : 2 + view.jolt * 4);
    // tired: every breath out shuts their eyes a little longer, and what they say opens them once more
    const tired = d.stage === 'breathing' ? clamp(1.25 - view.fear / 0.42 - view.jolt) * clamp((view.way - 0.28) * 2.4) : 0;
    const late = clamp((view.way - 0.55) * 3); // the last third of the flight
    const shut = tired * (state.cabin.talking || d.talking(t) ? mix(0.2, 0.45, late) : b.phase === 'in' ? mix(0.4, 0.8, late) : 1);
    view.lids = ease(view.lids, shut, shut > view.lids ? 1.7 : 2.6);
    if (b.phase === 'in' && t - yawnAt > 24 && yawns < 2 && tired > 0.3 && !d.talking(t) && !d.open) { yawns++; yawnAt = b.since; } // everybody yawns on a breath in, and so will you
    view.yawn = d.stage === 'breathing' ? Math.sin(clamp((t - yawnAt - 0.3) / 2.3) * Math.PI) ** 0.7 : 0;
    view.dawn = ease(view.dawn, d.stage === 'landed' ? 1 : 0, 0.8);
    view.way = ease(view.way, d.way(t), asleep ? 0.6 : 1.4);
    state.cabin.settle(view.fear);

    const near = state.feel ? 2 : 1; // with your eyes closed their breath is all you have to go by
    if (asleep) {
      const rising = Math.cos(sway) > 0;
      if (rising !== view.rising) { view.rising = rising; state.cabin.breath(rising ? 'in' : 'out', 3.6, 0, near); }
    } else {
      // their breath starts a moment after yours
      if (b.phase !== phase) { phase = b.phase; phaseAt = t; }
      if (phaseAt && t - phaseAt > 0.08) {
        if (phase === 'in') state.cabin.breath('in', b.guide.in + 0.1, view.fear, near);
        if (phase === 'out' && !state.cabin.talking) state.cabin.breath('out', b.guide.out * 0.71, view.fear, near);
        phaseAt = 0;
      }
    }
  }

  if (state.screen === 'ticket') view.fear = ease(view.fear, state.nerves ?? 0.9, 3);
  const lips = t < view.mumble ? 0.3 + 0.3 * Math.sin(t * 17) * Math.sin(t * 5.3) : state.cabin?.mouth() || 0;
  view.talk = ease(view.talk, view.mute || state.held ? 0 : lips, 22);
  view.shake = ease(view.shake, still ? 0 : clamp(view.fear * 0.55 - 0.12) + (state.screen === 'ticket' ? 0.05 : 0), 1.3);
  view.flash *= Math.exp(-dt * 3.4);
  view.ease *= Math.exp(-dt * 0.55);
  view.grin *= Math.exp(-dt * 0.4);
  view.jolt *= Math.exp(-dt * 0.7);
  for (const i of [0, 1]) view.look[i] = ease(view.look[i], view.lookTo[i], 5);
  if (t > openEyes) view.blink = 0;
  if (t > nextBlink) {
    view.blink = 1;
    openEyes = t + 0.12;
    nextBlink = t + 1.6 + Math.random() * (view.fear > 0.6 ? 2 : 4);
    if (state.screen === 'ticket') view.lookTo = [[0.6, 0], [0.2, 0.1], [-0.7, 0]][Math.floor(Math.random() * 3)];
  }

  // your eyes are closed, so the light goes down with the fear. A touch or a phone that is picked up brings it back
  const awake = t < view.lightUntil || t - (state.feel?.belly.moved ?? -99) < 12 || LIGHT;
  if (view.asleep && awake) view.asleep = false;
  const dark = view.asleep ? 0.97 : state.feel?.belly.found && !awake && state.screen !== 'ticket' ? (d?.stage === 'breathing' ? 0.35 + 0.35 * (1 - view.fear) : 0.94) : LATE;
  view.night = ease(view.night, dark, dark <= view.night ? 6 : view.asleep ? 1.5 : 0.5);
  $('night').style.opacity = view.night < 0.01 ? 0 : view.night.toFixed(2);
  $('night').classList.toggle('good', view.asleep);
  if (state.screen === 'landed' && state.feel && awake) noBelly(); // you are looking at the stub, so the light stays on

  // drawn at fifteen frames a second, like something filmed on paper
  if (t - lastDraw >= 1 / 15) paint(t);
}

function paint(t) {
  const d = state.director;
  lastDraw = t;
  if (state.screen === 'ticket') for (const [id, draw, at] of [['b-worked', drawWorked, 7], ['b-three', drawThree, 7], ['b-plan', drawPlan, 3], ['b-ring', drawRing, 2], ['b-asks', drawAsks, 0]]) draw($(id).firstElementChild, still ? at : t);
  if (state.screen === 'landed' && !$('p-steps').hidden) for (const [id, draw, at] of [['b-list', drawPlan, 3], ['b-ring2', drawRing, 2], ['b-eve', drawAsks, 0]]) draw($(id).firstElementChild, still ? at : t);
  if (state.screen === 'ticket' && !$('b-belly').hidden) drawBelly($('b-belly').firstElementChild, still ? 2 : t);
  const fear = still ? Math.round(view.fear * 8) / 8 : view.fear; // with reduced motion no line crawls: the fear leaves the picture step by step
  const nerve = clamp(fear * 1.05 - 0.05);
  pen.begin(nerve, Math.floor(t * (still ? 0 : 3 + nerve * 6)) % 97);
  // a sigh or a joke softens the face for a moment, the rest of the cabin has to be earned
  const face = clamp(Math.max(fear * (1 - 0.55 * Math.max(view.ease, view.grin)), view.jolt * 0.75)); // and a bump goes through it as well
  const child = state.n === 3 ? view.theirs * 0.9 : undefined; // somebody small is copying the one who copies you
  stage.draw(pen, state.who, { ...view, fear, n: state.n, child, t: still ? 1 : view.t, face, blink: view.ease > 0.55 ? 1 : view.blink }, view.shake);
  if (state.screen === 'flight') {
    drawPad(tide, d);
    drawPlate();
    $('h-tide').firstChild.style.transform = `scaleX(${tide.toFixed(3)})`;
    $('h-tide').classList.toggle('full', tide > 0.985);
    $('hint').classList.toggle('down', d?.breath.phase === 'in');
  }
}

const BELLY = true; // false hides the button for lying down, and what the help says about it
if (BELLY && canTilt()) $('b-belly').hidden = $('t-belly').hidden = false;
$('a-belly').hidden = !BELLY;
/** A word in the address that is meant for this one time, and not again when the page is loaded anew. */
const once = (k) => { const yes = params.has(k); params.delete(k); if (yes) history.replaceState(null, '', `${location.pathname}${String(params) && `?${params}`}`); return yes; };
const MADE_UP = 'This logbook is made up, so that you can see the evening after a workout. Nothing of it is kept.';
const link = once('tomorrow');
if (once('evening') || link) { // the fourth step, from the card after a flight, or a link that somebody has sent you. With your own workout, or as long as you have none with a logbook that somebody has made up
  const yours = planned() || (link && readLog().length > 0);
  count(yours ? 'looked' : 'sample');
  if (yours) thatEvening(); else pretend(sample());
  Object.assign($('t-moved'), { hidden: false, textContent: yours ? 'It is that evening now, only to have a look. Nothing of it is kept.' : MADE_UP }).dataset.w = yours ? 'is_evening' : 'sample';
  Object.assign($('b-own'), { hidden: false, textContent: yours ? 'Back to today' : 'Begin your own' }).dataset.w = yours ? 'back_today' : 'own';
}
const carried = !pretending() && unpacked(location.hash), brought = carried && (seen(location.hash) ? carried.plan.at : take(carried, waiting() || 'murugan')); // the plan from your laptop
if (carried) { history.replaceState(null, '', location.pathname + location.search); count('plan-came'); }
addEventListener('hashchange', () => { if (state.screen !== 'flight' && unpacked(location.hash)) location.reload(); }); // the same, into a page that is open already
const wanted = params.get('with');
const nth = Math.trunc(Number(params.get('flight')));
const spoken = (navigator.language || '').slice(0, 2);
const first = Object.hasOwn(CAST, wanted) ? wanted : waiting() || CAST_IDS.find((id) => spoken !== 'en' && CAST[id].lang.startsWith(spoken)) || 'murugan'; // the one from the film

castPicker(first);
const dressed = tonguePicker(first, nth >= 1 && nth <= FLIGHTS ? nth : undefined);
show('ticket');
paper();
const fitAll = () => {
  if (stage.size()) paint(now()); // a new size wipes the paper, so draw at once and not a moment later
  if (state.screen === 'landed') redrawChart();
  if (state.screen === 'flight') armrest();
};
addEventListener('resize', fitAll);
document.addEventListener('screen', fitAll);
fitAll();
requestAnimationFrame(frame);
const own = /^(localhost|127\.)/.test(location.hostname), known = own && meet().catch(() => {}); // a copy on your own computer may have no key, and then the page offers only what is there
const belled = once('bell'), dated = once('cal'); // you have come because somebody has rung, or from the entry in your calendar
if (belled) count('bell-tap');
const HOUR = 36e5;
/** The next one is this evening, or in half an hour, which at five in the morning is another day in the book. */
const soon = (at) => evening(at).toDateString() === evening(Date.now()).toDateString() || at - Date.now() < HOUR;
/** You touch the call only in the evening, or the next morning, and the workout was at six. Or you are in the middle of it. Then nobody asks about shoes, and the ticket knows what comes now. */
const tooLate = () => Boolean(belled || dated || carried) && (Boolean(midway()) || (!soon(upcoming()?.plan.at ?? Infinity) && workouts().some((w) => w.open && !w.ahead && Date.now() - w.at < 16 * HOUR)));
const opens = [['plan', () => openPlan()], ['call', () => { if (!tooLate()) openRing({ ringing: true }); }]].filter(([k]) => once(k)); // from your calendar, or because somebody has sent you here to see it
if (brought) opens.push(['', () => openPlan(undefined, false, brought)]); // but the telephone goes first
Promise.race([Promise.all([dressed, known]), pause(4000)]).then(() => { // in your language, and that may still be on its way
  const free = () => state.screen === 'ticket' && !document.querySelector('dialog[open]'), b = document.querySelector('#ticket [aria-busy]');
  if (free()) opens[0]?.[1]();
  b?.removeAttribute('aria-busy');
  if (free()) b?.click(); // you were faster than the line, see index.html. A link that has opened something counts more
});
setTimeout(worker, 5000); // a browser that is only just starting likes to restart it, and whatever is on its way through it then is lost, the page itself as well. Without it everything still works, only not in airplane mode
navigator.serviceWorker?.addEventListener('message', ({ data }) => { if (data?.go && state.screen !== 'flight' && !document.querySelector('dialog[open]')) location.assign(data.go); }); // the page was open somewhere behind the others
setTimeout(() => { canRing(); meet().then(() => { if (state.bare.length && state.screen === 'ticket') choose(state.who, state.n, false); }, () => {}); }, own ? 0 : 3000); // so that the sheet with the telephone knows it at once
window.__seat = { state, view, now, stopEverything }; // for the browser test
