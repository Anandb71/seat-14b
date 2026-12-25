// Puts the flight together: the ticket, the picture, the sound, the director and the landing.

import { Pen, clamp, mix } from './ink.js';
import { Stage, WORLD } from './scene.js';
import { drawPassenger, LOOKS } from './passenger.js';
import { CAST, CAST_IDS, FLIGHTS, clipList, flight } from './cast.js';
import { Director } from './director.js';
import { Cabin } from './sound.js';
import { paper } from './paper.js';
import { Mic, toBase64 } from './mic.js';
import { chart, stubImage } from './stub.js';
import { readLog, addFlight, km, nights, boardingCall } from './log.js';

const $ = (id) => document.getElementById(id);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tall = () => innerWidth / innerHeight <= 1.15;
const params = new URLSearchParams(location.search);

const state = {
  who: null,
  n: 1, // which of the three flights with this passenger
  tonight: null, // flight(who, n): lines, replies, route
  screen: 'ticket',
  director: null,
  cabin: null,
  files: new Map(), // clip name -> promise of bytes, fetched while the ticket is being read
  manifest: {},
  words: true,
  sound: true,
  long: false,
  calls: [], // what the flight recorder shows
};

const view = { fear: 0.9, breath: 0, theirs: 0, mine: 0, sleep: 0, talk: 0, blink: 0, flash: 0, dawn: 0, look: [0.4, 0], lookTo: [0.4, 0], shake: 0.25, sign: true, t: 0, ease: 0, grin: 0 };
const trail = []; // your last few hundred milliseconds of breath, so that they can follow a little behind

const stage = new Stage($('cabin'));
const pen = new Pen(stage.ctx);

/** On a phone the lower half of the screen is a place for your thumb. It fills like a tide while you breathe in. */
function drawPad(level) {
  const c = $('pad');
  const w = c.clientWidth;
  const h = c.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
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

// ------------------------------------------------------------------ the ticket

const asked = Math.trunc(Number(params.get('flight')));

const first = (() => {
  const name = params.get('with');
  if (Object.hasOwn(CAST, name)) return name;
  const lang = (navigator.language || '').slice(0, 2);
  return CAST_IDS.find((id) => CAST[id].lang.startsWith(lang) && lang !== 'en') || 'iqbal';
})();

function castPicker() {
  const box = $('cast');
  for (const id of CAST_IDS) {
    const who = CAST[id];
    const label = document.createElement('label');
    label.className = 'face';
    label.innerHTML = `<input type="radio" name="who" value="${id}"><canvas width="150" height="150" aria-hidden="true"></canvas><span>${who.name}</span><em lang="${who.lang}">${who.langNative}</em>`;
    const input = label.querySelector('input');
    input.checked = id === first;
    input.addEventListener('change', () => choose(id));
    box.append(label);
    const c = label.querySelector('canvas').getContext('2d');
    c.fillStyle = '#cfc3d0';
    c.fillRect(0, 0, 150, 150);
    c.translate(74, 84);
    c.scale(0.37, 0.37);
    const p = new Pen(c);
    p.begin(0.05, 5);
    drawPassenger(p, LOOKS[id], { fear: 0.18, look: [0.2, 0], breath: 0.2, t: 1 });
  }
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const pastWith = (id) => readLog().filter((f) => f.who === id);

/** The story moves on every time you fly: out, home, and the night they become the calm one. */
const nextFlight = (id) => Math.min(FLIGHTS, pastWith(id).reduce((m, f) => Math.max(m, f.n || 1), 0) + 1);

async function choose(id, n = nextFlight(id)) {
  state.who = id;
  state.n = n;
  const f = (state.tonight = flight(id, n));
  $('t-from').textContent = f.from[0];
  $('t-to').textContent = f.to[0];
  $('t-name').textContent = `${f.name}, ${f.age}`;
  $('t-line').textContent = f.note;
  state.nerves = f.fear / 100; // how they look while you read the ticket
  $('t-n').replaceChildren(...Array.from({ length: FLIGHTS }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = i + 1;
    b.setAttribute('aria-pressed', String(i + 1 === n));
    b.setAttribute('aria-label', `Flight ${i + 1} of ${FLIGHTS} with ${f.name}`);
    b.onclick = () => choose(id, i + 1);
    return b;
  }));
  if (!state.manifest[id]) state.manifest[id] = fetch(`/voice/${id}.json`).then((r) => r.json()).catch(() => ({ clips: {} }));
  const m = await state.manifest[id];
  for (const { file } of clipList(id, n)) {
    const k = `${id}/${file}`;
    if (m.clips[file] && !state.files.has(k)) state.files.set(k, fetch(`/voice/${k}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(k)))));
  }
}

// ------------------------------------------------------------------ taking the seat

function show(screen) {
  state.screen = screen;
  document.body.dataset.screen = screen;
  $('ticket').hidden = screen !== 'ticket';
  $('flight').hidden = screen !== 'flight';
  $('landed').hidden = screen !== 'landed';
  $('controls').hidden = screen !== 'flight';
  requestAnimationFrame(() => stage.size());
}

async function board() {
  const id = state.who;
  const f = state.tonight;
  const m = await state.manifest[id];
  state.cabin?.close();
  const cabin = (state.cabin = new Cabin());
  await cabin.wake();
  cabin.mute(!state.sound);
  cabin.start();
  cabin.chime();
  const listen = $('s-listen').checked;
  const calmer = $('s-calm').checked;
  state.calls = [];
  state.live = null;
  state.sum = null;
  Object.assign(view, { sleep: 0, dawn: 0, flash: 0, sign: true });
  trail.length = 0;
  show('flight');
  $('caption').hidden = $('hint').hidden = $('ask').hidden = true;

  // the first lines are decoded now, the rest while the small talk is going on
  const ready = async (file) => {
    const k = `${id}/${file}`;
    if (cabin.clips.has(k) || !state.files.has(k)) return;
    try { cabin.clips.set(k, await cabin.decode((await state.files.get(k)).slice(0))); } catch { state.files.delete(k); }
  };
  await Promise.all(['open', 'pride', 'copy'].map((l) => ready(f.lines[l].clip)));
  Promise.all(clipList(id, f.n).map((c) => ready(c.file)));

  const d = new Director({
    lines: f.lines,
    plan: f.plan,
    seconds: (clip) => m.clips[clip]?.dur ?? 2.2,
    fear: calmer ? Math.min(f.fear, 58) : f.fear,
    listen,
    long: state.long ? 300 : 0,
    on: { say, hint, ask, bump, stage: onStage, guide: () => {} },
  });
  state.director = d;
  setTimeout(() => cabin.bump(0.7), 700);
  view.flash = still ? 0 : 1;
  d.begin(performance.now() / 1000);
  recall(d, f);
}

/** On a later flight, ask for one line about what you said last time. It has about a minute to arrive. */
async function recall(d, f) {
  const said = pastWith(f.id).filter((x) => x.said).at(-1)?.said;
  if (f.n === 1 || !said) return;
  const t0 = performance.now();
  try {
    const j = await (await post('/api/reply', { who: f.id, flight: f.n, said, again: true })).json();
    if (!j.answer) return;
    d.memory = await perform(j.answer, 'answer');
    state.calls.push({ what: 'Remembering your last flight: Prism, Sarvam 105B and the voice', ms: performance.now() - t0, note: j });
  } catch {} // the recorded line covers for it
}

function say(clip, meta) {
  const L = state.tonight.lines;
  const line = meta.line;
  const { text, en } = meta.live || L[line];
  const buffer = meta.live ? meta.live.buffer : state.cabin.clips.get(`${state.who}/${clip}`);
  if (buffer) state.cabin.speak(buffer);
  caption(text, en, state.tonight.lang);
  // small acting: where they look, and the ease that goes through a face with the first good sigh
  if (line === 'pride') view.lookTo = state.n === 3 ? [-0.8, 0.1] : [0.35, 0.7];
  else if (L[line]?.moods) view.lookTo = state.n === 3 && line !== 'tale4' ? [-0.7, 0.1] : [0.12, -0.08];
  else if (line !== 'bump') view.lookTo = [0.75, 0.05];
  if (line === 'relief' || line === 'honest' || L[line]?.feel === 'hush') view.ease = 1;
  if (L[line]?.feel === 'laugh') view.grin = 1;
}

let captionTimer;
function caption(text, en, lang) {
  const box = $('caption');
  $('c-line').textContent = text;
  $('c-line').lang = lang;
  $('c-en').textContent = en || '';
  box.hidden = false;
  box.style.setProperty('--f', clamp((view.fear - 0.25) * 1.5));
  box.classList.toggle('shake', !still && view.fear > 0.3);
  const [x, y] = stage.at(WORLD.faceX + 205, 300);
  box.style.left = `${Math.min(x, innerWidth - box.offsetWidth - 20)}px`;
  box.style.top = `${Math.max(76, y)}px`;
  box.style.setProperty('--tall', `${box.offsetHeight}px`);
  $('live').textContent = en || text;
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => { box.hidden = true; }, 5200);
}

function hint(kind) {
  const h = $('hint');
  const word = matchMedia('(pointer: coarse)').matches ? 'Hold anywhere' : 'Hold <kbd>space</kbd>';
  if (kind === 'how') h.innerHTML = `${word} to breathe in. Let go to breathe out.<br>${cap(state.tonight.they)} copies you.`;
  if (kind === 'pulse') { h.classList.add('pulse'); h.hidden = false; }
  if (kind === 'how') { h.classList.remove('pulse'); h.hidden = false; }
  if (kind === 'listen') { h.textContent = 'Just listen, and breathe along with the hand.'; h.classList.remove('pulse'); h.hidden = false; setTimeout(() => { h.hidden = true; }, 6000); }
  if (kind === 'pressed') setTimeout(() => { h.hidden = true; }, 14000);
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
    if (state.long) { $('hint').textContent = 'Asleep. Keep breathing if you like. We land when five minutes are up.'; $('hint').hidden = false; setTimeout(() => { $('hint').hidden = true; }, 7000); }
  }
  if (name === 'landed') land();
}

// ------------------------------------------------------------------ the question

function ask(open) {
  const f = $('ask');
  f.hidden = !open;
  document.body.classList.toggle('asking', open);
  if (!open) { state.mic?.stop(); return; }
  $('hint').hidden = true;
  const who = state.tonight;
  $('slips').replaceChildren(...who.replies.map((r) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.lang = who.lang;
    b.textContent = r.text;
    if (r.en) { const s = document.createElement('small'); s.lang = 'en'; s.textContent = r.en; b.append(s); }
    b.onclick = () => {
      state.said = r;
      state.answered = who.lines[r.id];
      state.director.answer({ line: r.id }, performance.now() / 1000);
    };
    return b;
  }));
  $('said').value = '';
  $('b-mic').hidden = !Mic.ok();
}

/** Have a line that our server wrote spoken by the voice model. */
async function perform(line, as) {
  const v = await post('/api/voice', { who: state.who, as, text: line.text, sig: line.sig });
  if (!v.ok) throw new Error('no voice');
  const buffer = await state.cabin.decode(await v.arrayBuffer());
  return { text: line.text, en: line.en, buffer, seconds: buffer.duration };
}

const post = (path, body) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

/** Something typed or spoken. The passenger says "hmm" at once, and the real answer lands on your next breath out. */
async function tell(words) {
  const d = state.director;
  const id = state.who;
  const now = () => performance.now() / 1000;
  const reply = { fallback: 'honest', ready: false };
  state.said = { text: words };
  d.answer(reply, now());
  const t0 = performance.now();
  try {
    const r = await post('/api/reply', { who: id, flight: state.n, said: words });
    if (!r.ok) throw new Error((await r.json()).error);
    const j = await r.json();
    state.calls.push({ what: 'Sarvam Prism and Sarvam 105B, at the same time', ms: performance.now() - t0, note: j });
    if (d !== state.director) return;
    if (j.mood === 'distress') return stopEverything();
    if (j.mood === 'rude' || j.mood === 'alarm' || j.mood === 'what') { reply.line = j.mood; d.soothed(j.mood === 'what' ? 0 : -1, now()); if (j.mood === 'rude') state.said = null; state.answered = state.tonight.lines[j.mood]; return; }
    d.soothed(j.feel?.soothing ?? 0, now());
    if (!j.answer) return;
    const t1 = performance.now();
    const later = j.later ? perform(j.later, 'later').then((l) => { reply.callback = l; }).catch(() => {}) : null;
    Object.assign(reply, await perform(j.answer, 'answer'), { ready: true });
    state.answered = j.answer;
    state.calls.push({ what: "Sarvam's text to speech, the new line performed", ms: performance.now() - t1 });
    await later;
  } catch (e) {
    state.calls.push({ what: 'Live answer not available, so a recorded one was used', ms: performance.now() - t0, note: String(e.message || e) });
    state.answered = state.tonight.lines.honest;
  }
}

async function speakUp() {
  const b = $('b-mic');
  if (state.mic) { state.mic.stop(); return; }
  try {
    state.mic = new Mic();
    b.classList.add('on');
    b.textContent = 'Listening';
    const d = state.director;
    const hold = setInterval(() => { d.quietSince = performance.now() / 1000; }, 500);
    const blob = await state.mic.listen();
    clearInterval(hold);
    b.textContent = 'One moment';
    if (!blob) return;
    const t0 = performance.now();
    const r = await post('/api/hear', { who: state.who, mime: blob.type, audio: await toBase64(blob) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error);
    state.calls.push({ what: 'Saaras v4 wrote down what you said', ms: performance.now() - t0, note: { heard: j.text, lang: j.lang } });
    if (state.director !== d || d.stage !== 'asking') return;
    if (j.text) await tell(j.text);
    else $('said').placeholder = 'the engine was too loud, try typing it';
  } catch {
    $('said').placeholder = 'no microphone here, but you can type';
  } finally {
    state.mic = null;
    b.classList.remove('on');
    b.textContent = 'Speak';
  }
}

function stopEverything() {
  state.cabin.end(1);
  state.cabin.quiet();
  state.director = null;
  view.shake = 0;
  view.fear = 0.1;
  $('caption').hidden = $('hint').hidden = $('ask').hidden = true;
  $('help').hidden = false;
  $('b-ok').focus();
}

// ------------------------------------------------------------------ landing

function land() {
  const d = state.director;
  const id = state.who;
  const who = state.tonight;
  const sum = (state.sum = d.summary());
  const name = who.name.split(' ')[0];
  const said = state.said?.text;
  view.sign = true;
  state.cabin.chime();
  const log = addFlight({ at: Date.now(), who: id, n: state.n, seconds: sum.seconds, breaths: sum.breaths, start: sum.paceStart, end: sum.paceEnd, asleep: sum.passengerAsleep, listened: sum.listened, said: said || null });
  const total = log.reduce((a, f) => a + f.seconds, 0);

  setTimeout(() => {
    if (state.director !== d) return;
    show('landed');
    state.title = sum.passengerAsleep ? `${who.name} fell asleep next to you.` : `${who.name} was only resting, ${who.they} says.`;
    $('l-title').textContent = state.title;
    const p = $('l-pace');
    if (sum.listened) p.textContent = 'You listened today. That counts.';
    else if (sum.paceStart && sum.paceEnd) p.textContent = `Your pace: first two breaths ${sum.paceStart.toFixed(0)} a minute, last three ${sum.paceEnd.toFixed(0)} a minute.`;
    else p.textContent = 'Too few breaths tonight to say anything about your pace.';
    const talk = $('l-talk');
    talk.replaceChildren();
    if (said) {
      const line = (who, text, lang) => { const q = document.createElement('p'); const b = document.createElement('b'); b.textContent = who; q.append(b, text); if (lang) q.lang = lang; talk.append(q); };
      line('You', said);
      if (state.answered) line(name, state.answered.text + (state.answered.en ? ` (${state.answered.en})` : ''), who.lang);
    }
    $('l-facts').innerHTML = `<div><dt>Tonight</dt><dd>${km(sum.seconds)} km</dd></div><div><dt>All flights</dt><dd>${km(total)} km</dd></div><div><dt>Nights flown</dt><dd>${nights(log)}</dd></div>`;
    const n = nextFlight(id);
    $('l-next').textContent = state.n < FLIGHTS ? NEXT[state.n](name, who) : `${name} will keep your seat. Any night you like.`;
    $('b-again').textContent = state.n < FLIGHTS ? `Take flight ${n}` : 'Fly again';
    $('b-long').hidden = state.long;
    recorder();
    chart($('chart'), sum, name);
    $('b-again').focus({ preventScroll: true });
  }, 3600);
  setTimeout(() => state.cabin.end(4), 4200);
}

const NEXT = {
  1: (name, who) => `Tomorrow ${name} flies home, and ${who.they} will be in your row again.`,
  2: (name, who) => `Next time somebody else on the plane is scared, and ${name} thinks ${who.they} can help.`,
};

function recorder() {
  const box = $('recorder');
  const ol = box.querySelector('ol');
  ol.replaceChildren();
  const li = (html) => { const x = document.createElement('li'); x.innerHTML = html; ol.append(x); };
  const safe = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  li(`Your breathing chose between recorded takes of the same sentence: shaky, plain or hushed. ${state.sum.calmBreaths} of ${state.sum.breaths} breaths were calm.`);
  for (const c of state.calls) {
    let note = '';
    if (c.note?.heard) note = ` It heard <q>${safe(c.note.heard)}</q>.`;
    if (c.note?.feel) note = ` Soothing ${c.note.feel.soothing.toFixed(2)}, rude ${c.note.feel.rude.toFixed(2)}, alarming ${c.note.feel.alarming.toFixed(2)}.${c.note.answer ? ` It wrote <q>${safe(c.note.answer.text)}</q>.` : ''}`;
    if (typeof c.note === 'string') note = ` (${safe(c.note)})`;
    li(`${safe(c.what)}: ${Math.round(c.ms)} ms.${note}`);
  }
  if (!state.calls.length) li('No live calls this time. Type or speak an answer on the next flight and this list will show every call and how long it took.');
}

// ------------------------------------------------------------------ hands

let holding = false;
const flying = () => state.screen === 'flight' && state.director;
function down() { if (!flying() || holding) return; holding = true; state.cabin.wake(); if (state.director.stage === 'asking' && document.activeElement === $('said')) return; const b = state.director.breath.phase; state.director.press(performance.now() / 1000); if (state.director.breath.phase !== b) view.quietFor = 0; }
function up() { if (!holding) return; holding = false; if (flying()) state.director.release(performance.now() / 1000); }

addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || e.repeat || !flying()) return;
  if (/INPUT|BUTTON|SUMMARY|A/.test(e.target.tagName)) return;
  e.preventDefault();
  down();
});
addEventListener('keyup', (e) => { if (e.code === 'Space') { if (flying() && !/INPUT|BUTTON/.test(e.target.tagName)) e.preventDefault(); up(); } });
addEventListener('pointerdown', (e) => { if (flying() && !e.target.closest('button, form, input, #help, dialog')) { e.preventDefault(); down(); } });
for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, up);
addEventListener('contextmenu', (e) => { if (flying()) e.preventDefault(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) up(); });
addEventListener('resize', () => { stage.size(); if (state.screen === 'landed') chart($('chart'), state.sum, state.tonight.name.split(' ')[0]); });

$('b-board').onclick = () => { state.long = $('s-long').checked; board(); };
$('b-again').onclick = async () => { state.long = false; await choose(state.who); board(); };
$('b-long').onclick = async () => { state.long = true; await choose(state.who); board(); };
$('b-other').onclick = () => { state.director = null; Object.assign(view, { sleep: 0, dawn: 0 }); choose(state.who); show('ticket'); };
$('b-leave').onclick = () => { state.cabin?.end(0.6); state.cabin?.quiet(); state.director = null; Object.assign(view, { sleep: 0, dawn: 0 }); show('ticket'); };
$('b-ok').onclick = () => { $('help').hidden = true; show('ticket'); };
$('b-notes').onclick = () => { $('notes').showModal(); paper(); };
$('b-sound').onclick = (e) => { state.sound = !state.sound; state.cabin?.mute(!state.sound); e.target.setAttribute('aria-pressed', String(state.sound)); };
$('b-words').onclick = (e) => { state.words = !state.words; document.body.classList.toggle('nowords', !state.words); e.target.setAttribute('aria-pressed', String(state.words)); };
$('b-mic').onclick = speakUp;
$('ask').onsubmit = (e) => { e.preventDefault(); const w = $('said').value.trim(); if (w) tell(w); };
$('said').oninput = () => { if (state.director) state.director.quietSince = performance.now() / 1000; };
$('s-long').onchange = (e) => { $('t-time').textContent = e.target.checked ? '5 minutes' : '100 seconds'; };

const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
$('b-save').onclick = async () => {
  const blob = await stubImage({ id: state.who, who: state.tonight, sum: state.sum, title: state.title, quote: state.said?.text, answer: state.answered?.text });
  const file = new File([blob], 'seat-14b.png', { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) navigator.share({ files: [file] }).catch(() => {});
  else download(blob, 'seat-14b.png');
};
$('b-cal').onclick = () => download(new Blob([boardingCall(state.tonight.name, new Date(Date.now() + 864e5))], { type: 'text/calendar' }), 'seat-14b.ics');

// ------------------------------------------------------------------ every frame

let before = performance.now() / 1000;
let lastDraw = 0;
let nextBlink = 2;
let phase = 'rest';
let phaseAt = 0;

function frame() {
  requestAnimationFrame(frame);
  const now = performance.now() / 1000;
  const dt = Math.min(0.1, now - before);
  before = now;
  view.t = now % 1000;
  const d = state.director;

  if (d && state.screen !== 'ticket') {
    if (state.screen === 'flight') d.tick(now, dt);
    const b = d.breath;
    trail.push([now, b.level]);
    while (trail.length > 2 && trail[1][0] < now - 0.4) trail.shift();
    view.mine = mix(0.06, 0.92, b.level);
    const asleep = d.stage === 'asleep' || (d.stage === 'landed' && state.sum?.passengerAsleep && now - d.t < 0.3);
    const own = asleep ? 0.5 + 0.5 * Math.sin((now - (d.sleptAt || now)) * 0.72 - 1.5) : null;
    view.theirs = own ?? mix(0.06, 0.92, trail[0][1]);
    view.breath += (view.theirs - view.breath) * Math.min(1, dt * 9);
    view.fear += (d.fear / 100 - view.fear) * Math.min(1, dt * 1.6);
    const wantSleep = d.stage === 'asleep' ? 1 : 0;
    view.sleep += (wantSleep - view.sleep) * Math.min(1, dt * (wantSleep ? 0.9 : 3));
    view.dawn += ((d.stage === 'landed' ? 1 : 0) - view.dawn) * Math.min(1, dt * 0.8);
    state.cabin.settle(view.fear);

    // their breath starts a moment after yours
    if (b.phase !== phase) { phase = b.phase; phaseAt = now; }
    if (phaseAt && now - phaseAt > 0.08) {
      if (phase === 'in') state.cabin.breath('in', 3.6, view.fear);
      if (phase === 'out' && !state.cabin.talking) state.cabin.breath('out', 3.2, view.fear);
      phaseAt = 0;
    }
    if (d.stage === 'asleep') {
      const s = Math.sin((now - d.sleptAt) * 0.72 - 1.5);
      const rising = Math.cos((now - d.sleptAt) * 0.72 - 1.5) > 0;
      if (rising !== view.rising) { view.rising = rising; state.cabin.breath(rising ? 'in' : 'out', 3.6, 0); }
      void s;
    }
  }

  if (state.screen === 'ticket') view.fear += (state.nerves - view.fear) * Math.min(1, dt * 3);
  view.talk += ((state.cabin?.mouth() || 0) - view.talk) * Math.min(1, dt * 22);
  view.shake += ((still ? 0 : clamp(view.fear * 0.55 - 0.12) + (state.screen === 'ticket' ? 0.05 : 0)) - view.shake) * Math.min(1, dt * 1.3);
  view.flash *= Math.exp(-dt * 3.4);
  view.ease *= Math.exp(-dt * 0.55);
  view.grin *= Math.exp(-dt * 0.4);
  for (const i of [0, 1]) view.look[i] += (view.lookTo[i] - view.look[i]) * Math.min(1, dt * 5);
  nextBlink -= dt;
  view.blink = nextBlink < 0 ? 1 : 0;
  if (nextBlink < -0.13) { nextBlink = 1.4 + Math.random() * (view.fear > 0.6 ? 2 : 4); if (state.screen === 'ticket') view.lookTo = [[0.6, 0], [0.2, 0.1], [-0.7, 0]][Math.floor(Math.random() * 3)]; }

  // drawn at fifteen frames a second, like something filmed on paper
  if (now - lastDraw < 1 / 15) return;
  lastDraw = now;
  const nerve = clamp(view.fear * 1.05 - 0.05);
  pen.begin(nerve, Math.floor(now * (still ? 0 : 3 + nerve * 6)) % 97);
  // a sigh or a joke softens the face for a moment, the rest of the cabin has to be earned
  const face = clamp(view.fear * (1 - 0.55 * Math.max(view.ease, view.grin)));
  const eyes = view.ease > 0.55 ? 1 : view.blink;
  stage.draw(pen, state.who, { ...view, face, blink: eyes }, view.shake);
  if (state.screen === 'flight') drawPad(d?.breath.level || 0);
}

castPicker();
choose(first, asked >= 1 && asked <= FLIGHTS ? asked : undefined);
show('ticket');
paper();
stage.size();
requestAnimationFrame(frame);
if (tall()) document.body.classList.add('tall');
window.__seat = { state, view }; // handy for the end to end test
