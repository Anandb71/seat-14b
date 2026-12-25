// Puts a flight together: the picture, the sound, the captions, your hands, and the clock.

import { Pen, clamp, mix } from './ink.js';
import { Stage, WORLD } from './scene.js';
import { CAST, CAST_IDS, FLIGHTS, clipList } from './cast.js';
import { Director } from './director.js';
import { Cabin } from './sound.js';
import { paper } from './paper.js';
import { castPicker, choose, packButton, waiting } from './ticket.js';
import { ask, clearCabin, onCard, recall, speakUp, stopEverything, tell } from './talk.js';
import { land, landingButtons, redrawChart } from './landing.js';
import { openLogbook } from './logbook.js';
import { $, cap, later, now, pause, show, state, step, still, view } from './state.js';

const stage = new Stage($('cabin'));
const pen = new Pen(stage.ctx);
const trail = []; // your last moments of breath, so that they can follow a little behind

// ------------------------------------------------------------------ taking the seat

async function board(cabin = new Cabin(), awake = cabin.wake()) {
  const me = ++state.flightNo;
  const f = state.tonight;
  const old = state.cabin;
  state.cabin = cabin;
  state.director = null;
  old?.close();
  await Promise.race([awake.catch(() => {}), pause(1500)]); // no sound card, or a phone that never answers: fly with captions
  if (me !== state.flightNo) { cabin.close(); return; }
  cabin.mute(!state.sound);
  cabin.start();
  cabin.chime();
  Object.assign(state, { calls: [], said: null, answered: null, reply: null, sum: null });
  Object.assign(view, { sleep: 0, dawn: 0, flash: 0, sign: true, ease: 0, grin: 0, show: 0, rise: 1, droop: 0, droopUntil: 0 });
  trail.length = 0;
  ask(false);
  show('flight');
  $('caption').hidden = $('hint').hidden = $('mine').hidden = true;

  // the first lines are decoded now, the rest during the small talk. On a slow line the captions start without the voice
  let m = { clips: {} };
  const list = Promise.resolve(state.manifest[f.id] ?? choose(f.id, f.n)).then((x) => { m = x; });
  await Promise.race([list, pause(2500)]);
  const ready = async (file) => {
    const k = `${f.id}/${file}`;
    if (cabin.clips.has(k)) return;
    try { await list; const bytes = await state.files.get(k); if (bytes) cabin.clips.set(k, await cabin.decode(bytes.slice(0))); } catch {}
  };
  await Promise.race([Promise.all(['open', 'pride', 'copy'].map((l) => ready(f.lines[l].clip))), pause(2500)]);
  if (me !== state.flightNo) { cabin.close(); return; }
  Promise.all(clipList(f.id, f.n).map((c) => ready(c.file)));

  const d = (state.director = new Director({
    lines: f.lines,
    plan: f.plan,
    seconds: (clip) => m.clips[clip]?.dur ?? 2.4,
    fear: $('s-calm').checked ? Math.min(f.fear, 58) : f.fear,
    listen: $('s-listen').checked,
    long: state.long ? 320 : 0, // five minutes of breathing, and a little small talk before it
    on: { say, hint, ask, bump, stage: onStage },
  }));
  later(() => cabin.bump(0.7), 700);
  view.flash = still ? 0 : 1;
  d.begin(now());
  recall(d, f);
}

const HEARD_BACK = new Set(['kind', 'funny', 'honest', 'rude', 'alarm', 'what']);

function say(clip, meta) {
  const L = state.tonight.lines;
  const { line, live } = meta;
  const { text, en } = live || L[line];
  const buffer = live ? live.buffer : state.cabin.clips.get(`${state.who}/${clip}`);
  if (buffer) state.cabin.speak(buffer);
  if (live ? live === state.reply : HEARD_BACK.has(line)) state.answered = live || L[line]; // only what was really said aloud
  const drowsy = clip.endsWith('.hush') || L[line]?.feel === 'hush' || (live && live === state.reply?.callback);
  if (state.director?.open) onCard(text, en, state.tonight.lang);
  caption(text, en, state.tonight.lang, drowsy);
  // small acting: where they look, and the ease that goes through a face with a good sigh
  const helping = state.n === 3 && line !== 'tale4';
  if (line === 'pride') view.lookTo = state.n === 3 ? [-0.8, 0.1] : [0.35, 0.7];
  else if (L[line]?.moods || line === 'first' || line === 'see') view.lookTo = helping ? [-0.7, 0.1] : [0.12, -0.08];
  else if (line !== 'bump') view.lookTo = [0.75, 0.05];
  if (L[line]?.feel === 'relief' || L[line]?.feel === 'hush') view.ease = 1;
  if (L[line]?.feel === 'laugh') view.grin = 1;
  if (drowsy) {
    view.droop = 0.5 * (1 - view.fear);
    view.droopUntil = now() + meta.seconds + 0.6;
  }
}

let captionTimer;
function caption(text, en, lang, drowsy) {
  const box = $('caption');
  $('c-line').textContent = text;
  $('c-line').lang = lang;
  $('c-en').textContent = en || '';
  box.hidden = false;
  box.style.setProperty('--f', clamp((view.fear - 0.25) * 1.5));
  box.classList.toggle('shake', !still && view.fear > 0.3);
  const [x, y] = stage.at(WORLD.faceX + (drowsy ? 290 : 205), 300); // a sleepy head tips over to this side
  box.style.left = `${Math.min(x, innerWidth - box.offsetWidth - 20)}px`;
  box.style.top = `${Math.max(76, y)}px`;
  $('live').textContent = en || text;
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => { box.hidden = true; }, 5200);
}

function hint(kind) {
  const h = $('hint');
  const { they } = state.tonight;
  const touch = matchMedia('(pointer: coarse)').matches;
  const put = (html, { tide = false, gone } = {}) => {
    $('h-text').innerHTML = html;
    $('h-tide').hidden = !tide;
    h.classList.remove('pulse', 'small');
    h.hidden = false;
    $('live').textContent = $('h-text').textContent;
    clearTimeout(state.hintTimer);
    if (gone) state.hintTimer = later(settle, gone);
  };
  // on a laptop the key and the tide of your breath stay in the corner. A phone has the whole lower half for that
  const settle = () => { if (touch || !state.director?.presses) h.hidden = true; else h.classList.add('small'); };
  if (kind === 'how') put(`Hold ${touch ? 'anywhere' : '<kbd>space</kbd>'} and breathe in, about four seconds. <br>Let go and breathe out, a little longer. ${cap(they)} copies you.`, { tide: !touch, gone: state.director?.pressed && 16000 });
  if (kind === 'pulse') { h.classList.remove('small'); h.classList.add('pulse'); h.hidden = false; }
  if (kind === 'awake') put(`Only resting. Go down with ${they === 'he' ? 'his' : 'her'} hand and ${they} may still fall asleep. We land when five minutes are up.`, { tide: !touch, gone: 16000 });
  if (kind === 'pressed') { clearTimeout(state.hintTimer); state.hintTimer = later(settle, 16000); }
  if (kind === 'follow') put(`A little slower. Breathe with ${they === 'he' ? 'his' : 'her'} hand: up is in, down is out.`, { tide: !touch, gone: 15000 });
  if (kind === 'listen') put('Just listen, and breathe along with the hands.', { gone: 6000 });
  if (kind === 'long') put('Asleep. Keep breathing if you like. We land when five minutes are up.', { gone: 7000 });
}

function bump() {
  state.cabin.bump(1);
  view.shake = still ? 0 : 1.6;
  view.flash = still ? 0 : 1;
  view.lookTo = [-0.9, -0.1];
}

function onStage(name) {
  if (name === 'asleep') {
    view.sign = false;
    $('hint').hidden = true;
    if (state.long) hint('long');
  }
  if (name === 'landed') land();
}

// ------------------------------------------------------------------ hands

let holding = false;
const flying = () => state.screen === 'flight' && state.director;
function down() { if (!flying() || holding) return; holding = true; state.cabin.wake(); state.director.press(now()); }
function up() { if (!holding) return; holding = false; if (flying()) state.director.release(now()); }

const TYPING = 'input, textarea, button, summary, a, label';
addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target === $('l-title')) return e.preventDefault(); // still breathing when the card came, so do not scroll it away
  if (e.code !== 'Space' || !flying() || e.target.closest?.(TYPING)) return;
  e.preventDefault();
  if (!e.repeat) down();
});
addEventListener('keyup', (e) => { if (e.code === 'Space') { if (flying() && !e.target.closest?.(TYPING)) e.preventDefault(); up(); } });
let resting; // a finger lying on the question
let breathed = false;
addEventListener('pointerdown', (e) => {
  breathed = false;
  if (!flying() || e.target.closest('input, header, dialog, a')) return;
  if (!e.target.closest('form')) { e.preventDefault(); document.activeElement?.blur?.(); down(); return; }
  // on a phone the question lies on top of the thumb pad: a tap answers it, a longer press is a breath
  if (e.pointerType === 'touch') resting = setTimeout(() => { breathed = true; down(); }, 350);
});
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => { clearTimeout(resting); up(); });
$('ask').addEventListener('click', (e) => { if (breathed) { breathed = false; e.preventDefault(); e.stopPropagation(); } }, true);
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

const toGate = (n = state.n) => { clearCabin(); show('ticket'); choose(state.who, n); };
$('b-leave').onclick = () => toGate();
$('b-other').onclick = () => { clearCabin(); show('ticket'); choose(state.who); };
$('b-board').onclick = () => { stayAwake(true); state.long = $('s-long').checked; board(); };
const nextFlight = async (long) => {
  stayAwake(true); // here and not later, because some phones only allow it during a tap
  state.long = long;
  const cabin = new Cabin();
  const awake = cabin.wake(); // at once, while the tap still counts for the browser
  await choose(state.next.who, state.next.n);
  board(cabin, awake);
};
$('b-again').onclick = () => nextFlight(false);
$('b-long').onclick = () => nextFlight(true);
$('s-long').onchange = (e) => { $('t-time').textContent = e.target.checked ? '5 minutes' : '2 minutes'; };
$('b-mic').onclick = (e) => { if (e.detail) e.currentTarget.blur(); speakUp(); }; // the space bar goes back to breathing
$('ask').onsubmit = (e) => { e.preventDefault(); const w = $('said').value.trim(); if (w) { document.activeElement?.blur(); tell(w); } };
for (const k of ['input', 'pointermove', 'focusin']) $('ask').addEventListener(k, () => state.director?.touch(now())); // the question waits while you are busy with it
$('b-notes').onclick = () => $('notes').showModal();
for (const b of ['b-log', 'b-log2']) $(b).onclick = () => openLogbook($('logbook'));
$('logbook').addEventListener('wiped', () => toGate(1));
// a finger or a space bar that was still breathing must not wipe the card away before anybody has read it
const tooSoon = () => performance.now() - state.helpAt < 1500;
$('b-ok').onclick = () => { if (!tooSoon()) $('help').close(); };
$('help').addEventListener('cancel', (e) => { if (tooSoon()) e.preventDefault(); });
$('help').addEventListener('close', () => { if (state.screen !== 'landed') toGate(); });
landingButtons();

// ------------------------------------------------------------------ the thumb pad on phones

/** The lower half of a phone is a place for your thumb. It fills like a tide while you breathe in. */
function drawPad(level) {
  const c = $('pad');
  const w = c.clientWidth;
  const h = c.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  const x = c.getContext('2d');
  x.setTransform(dpr, 0, 0, dpr, 0, 0);
  x.clearRect(0, 0, w, h);
  const p = new Pen(x);
  p.begin(0.04 + view.fear * 0.3, pen.boil);
  const y = h - 10 - level * (h - 34);
  const wave = Array.from({ length: 7 }, (_, i) => [(w / 6) * i, y + Math.sin(i * 1.4 + view.t * 0.9) * 5]);
  p.hatch([...wave, [w + 10, h + 20], [-10, h + 20]], { angle: -0.95, gap: 15, w: 1.8, density: 1, color: 'rgba(47,86,115,.75)', raw: true, amp: 0 });
  p.line(wave, 4.5, { color: '#2f5673', taper: 0.1 });
}

// ------------------------------------------------------------------ every frame

let lastDraw = 0;
let nextBlink = 2;
let openEyes = 0;
let phase = 'rest';
let phaseAt = 0;
let busy = 0.02; // seconds between frames, on average

function frame() {
  requestAnimationFrame(frame);
  const dt = step();
  if (!state.tonight) return;
  busy += (dt - busy) * 0.04;
  if (busy > 0.06 && stage.sharp > 0.5) { stage.sharp -= 0.25; stage.size(); busy = 0.02; } // smaller is better than later
  const t = now();
  view.t = t % 1000;
  const d = state.director;
  const ease = (from, to, speed) => from + (to - from) * Math.min(1, dt * speed);

  if (d && state.screen !== 'ticket') {
    if (state.screen === 'flight') d.tick(t, dt);
    if (state.director !== d) return;
    const b = d.breath;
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
    view.fear = ease(view.fear, Math.min(d.fear, most) / 100, 1.6);
    const lids = asleep ? 1 : d.stage === 'resting' ? 0.75 : t < view.droopUntil ? view.droop : 0;
    view.sleep = ease(view.sleep, lids, lids ? 0.9 : 2);
    view.dawn = ease(view.dawn, d.stage === 'landed' ? 1 : 0, 0.8);
    state.cabin.settle(view.fear);

    if (asleep) {
      const rising = Math.cos(sway) > 0;
      if (rising !== view.rising) { view.rising = rising; state.cabin.breath(rising ? 'in' : 'out', 3.6, 0); }
    } else {
      // their breath starts a moment after yours
      if (b.phase !== phase) { phase = b.phase; phaseAt = t; }
      if (phaseAt && t - phaseAt > 0.08) {
        if (phase === 'in') state.cabin.breath('in', 3.6, view.fear);
        if (phase === 'out' && !state.cabin.talking) state.cabin.breath('out', 3.2, view.fear);
        phaseAt = 0;
      }
    }
  }

  if (state.screen === 'ticket') view.fear = ease(view.fear, state.nerves ?? 0.9, 3);
  view.talk = ease(view.talk, state.cabin?.mouth() || 0, 22);
  view.shake = ease(view.shake, still ? 0 : clamp(view.fear * 0.55 - 0.12) + (state.screen === 'ticket' ? 0.05 : 0), 1.3);
  view.flash *= Math.exp(-dt * 3.4);
  view.ease *= Math.exp(-dt * 0.55);
  view.grin *= Math.exp(-dt * 0.4);
  for (const i of [0, 1]) view.look[i] = ease(view.look[i], view.lookTo[i], 5);
  if (t > openEyes) view.blink = 0;
  if (t > nextBlink) {
    view.blink = 1;
    openEyes = t + 0.12;
    nextBlink = t + 1.6 + Math.random() * (view.fear > 0.6 ? 2 : 4);
    if (state.screen === 'ticket') view.lookTo = [[0.6, 0], [0.2, 0.1], [-0.7, 0]][Math.floor(Math.random() * 3)];
  }

  // drawn at fifteen frames a second, like something filmed on paper
  if (t - lastDraw < 1 / 15) return;
  lastDraw = t;
  const nerve = clamp(view.fear * 1.05 - 0.05);
  pen.begin(nerve, Math.floor(t * (still ? 0 : 3 + nerve * 6)) % 97);
  // a sigh or a joke softens the face for a moment, the rest of the cabin has to be earned
  const face = clamp(view.fear * (1 - 0.55 * Math.max(view.ease, view.grin)));
  const child = state.n === 3 ? view.theirs * 0.9 : undefined; // somebody small is copying the one who copies you
  stage.draw(pen, state.who, { ...view, n: state.n, child, t: still ? 1 : view.t, face, blink: view.ease > 0.55 ? 1 : view.blink }, view.shake);
  if (state.screen === 'flight') {
    drawPad(d?.breath.level || 0);
    $('h-tide').firstChild.style.transform = `scaleX(${(d?.breath.level || 0).toFixed(3)})`;
    $('hint').classList.toggle('down', d?.breath.phase === 'in');
  }
}

const params = new URLSearchParams(location.search);
const wanted = params.get('with');
const nth = Math.trunc(Number(params.get('flight')));
const spoken = (navigator.language || '').slice(0, 2);
const first = Object.hasOwn(CAST, wanted) ? wanted : waiting() || CAST_IDS.find((id) => spoken !== 'en' && CAST[id].lang.startsWith(spoken)) || 'iqbal';

castPicker(first);
choose(first, nth >= 1 && nth <= FLIGHTS ? nth : undefined);
show('ticket');
packButton();
paper();
const fitAll = () => { stage.size(); if (state.screen === 'landed') redrawChart(); };
addEventListener('resize', fitAll);
document.addEventListener('screen', fitAll);
fitAll();
requestAnimationFrame(frame);
navigator.serviceWorker?.register('/sw.js').catch(() => {}); // it still works without, only not in airplane mode
window.__seat = { state, view, now, stopEverything }; // for the browser test
