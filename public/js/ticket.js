// The boarding pass: who sits next to you, and which of their three flights this is.
import { Pen } from './ink.js';
import { drawPassenger, LOOKS } from './passenger.js';
import { CAST, CAST_IDS, FLIGHTS, clipList, flight } from './cast.js';
import { readLog, tonight } from './log.js';
import { ALL, arc, arcWords, longDay, twelve, unflown } from './nights.js';
import { packEverybody, packed, packedNow, recordingOf } from './pack.js';
import { $, cap, state } from './state.js';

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
    label.innerHTML = `<input type="radio" name="who" value="${id}"><canvas width="150" height="150" aria-hidden="true"></canvas><span>${who.name}</span><em lang="${who.lang}">${who.langNative}</em>`;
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

/** The small line under the button: what to expect the first time, and where the twelve nights end every time after. */
function welcome(f) {
  const log = readLog();
  const last = pastWith(f.id).at(-1);
  const tongue = f.lang === 'en-IN' ? '' : `${cap(f.they)} speaks ${f.langName}, with English on screen. `;
  if (!log.length) return `Two minutes before bed, for twelve nights. ${tongue}Answer in English or any Indian language, ${f.they} will remember. Sound on, please.`;
  const news = last ? `Last time ${f.name} ${last.asleep ? 'fell asleep' : 'only pretended to sleep'}.` : tongue.trim() || (log.some((x) => x.who === f.id) ? `So far you took a few breaths with ${f.name}.` : `You have not met ${f.name} yet.`);
  const end = arc(log).last;
  return `${news} ${end ? `One a night, and the twelfth lands on ${longDay(end)}.` : arcWords(log)}`;
}

/** Which of the twelve this is. Two in one evening are two flights, but still one night. */
function place(f) {
  const log = readLog();
  const all = twelve(log);
  const flown = all.filter((x) => x.flown).length;
  const again = all.find((x) => x.who === f.id && x.n === f.n).flown;
  $('t-when').textContent = again ? 'Flight' : tonight(log) === flown + 1 ? 'Night' : 'In all';
  $('t-of').textContent = again ? 'once more' : `${flown + 1} of ${ALL}`;
}

function voiceList(id) {
  state.manifest[id] ??= fetch(`/voice/${id}.json`)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .catch(() => { delete state.manifest[id]; return { clips: {} }; }); // try again next time instead of staying silent
  return state.manifest[id];
}

export async function choose(id, n = nextFlight(id)) {
  state.who = id;
  state.n = n;
  const f = (state.tonight = flight(id, n));
  state.nerves = f.fear / 100; // how they look while you read the ticket
  document.querySelector(`#cast input[value="${id}"]`).checked = true;
  $('t-from').textContent = f.from[0];
  $('t-to').textContent = f.to[0];
  $('t-route').textContent = `${f.from[1]} to ${f.to[1]}`;
  $('t-name').textContent = `${f.name}, ${f.age}`;
  $('t-line').textContent = f.note;
  $('t-calm').textContent = welcome(f);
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
  $('b-log').hidden = !readLog().length;
  return fetchVoices(f);
}

/** All recordings of one flight. On a slow line the first words matter most, so the rest waits until those have arrived. */
export async function fetchVoices(f) {
  const m = await voiceList(f.id);
  const order = ['open', 'pride', 'copy', ...f.plan];
  const place = ({ line }) => (order.includes(line) ? order.indexOf(line) : order.length);
  const files = clipList(f.id, f.n).filter(({ file }) => m.clips[file]).sort((a, b) => place(a) - place(b)).map(({ file }) => [`${f.id}/${file}`, m.clips[file].v]);
  const first = Promise.all(files.slice(0, 5).map(([k, v]) => voice(k, v)));
  for (const [k, v] of files.slice(5)) voice(k, v, first);
  return m;
}

/** What the crew says to people who lie down. */
export async function fetchCrew() {
  const m = await voiceList('crew');
  for (const { file } of clipList('crew')) if (m.clips[file]) voice(`crew/${file}`, m.clips[file].v);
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
  b.hidden = false;
  const ready = () => { b.textContent = 'Airplane mode: packed'; b.disabled = true; };
  packed(voiceList).then((yes) => yes && ready());
  b.onclick = async () => {
    b.disabled = true;
    try { await packEverybody(voiceList, (n, all) => { b.textContent = `Packing ${n} of ${all}`; }); await packedNow(voiceList); ready(); } catch { b.textContent = 'Not everything fitted. Try again'; b.disabled = false; }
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
