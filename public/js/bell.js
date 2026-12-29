// Somebody can ring although this page is closed. The browser hands out an address, our server knocks there at the right minute, see lib/bell.js, and sw.js shows who it is.
// The knock itself is empty. Who rings, when your workout is and what stands on the buttons lies in a box in this browser, so it is there in your language, and nobody else reads it.
import { CAST } from './cast.js';
import { bells, pretending, upcoming } from './log.js';
import { count } from './count.js';
import { clock, nameOf, pageLang, wants, words } from './tongue.js';
import { caller, face, say } from './ring.js';
import { post, state } from './state.js';
import { waiting } from './ticket.js';
import { worker } from './pack.js';

const KEY = 'seat14b.bell', BOX = 'seat14b.bell'; // what you have allowed, and what sw.js looks into
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const keep = (more) => { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), ...more })); } catch {} };

let met;
/** What our server has a key for. It was too busy to answer? Then whoever needs to know it next asks once more. */
export const meet = () => (met ??= post('/api/bell', {}).then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error); if (Array.isArray(j.bare)) state.bare = j.bare; return j; }).catch((e) => { met = undefined; throw e; }));

let open, able = false; // the open half of our server's key, and whether there is one
/** Can this browser be woken, and has our server a key? On an iPhone only when this page lives on the home screen. */
export const canRing = () => (open ??= (async () => {
  if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && 'caches' in window) || Notification.permission === 'denied') return '';
  const { key = '' } = await meet();
  able = Boolean(key);
  return key;
})().catch(() => { open = undefined; return ''; }));

/** Have you allowed it, and not changed your mind? */
export const ringing = () => Boolean(read().on) && 'Notification' in window && Notification.permission === 'granted';
/** It would work, as far as we know by now, and nobody has asked you yet. */
export const couldRing = () => able && !ringing() && Notification.permission !== 'denied';

/** sw.js, and you may be faster here than the page has asked for it. */
const atWork = () => { worker(); return soon(navigator.serviceWorker.ready); };
const soon = (promise, ms = 9000) => Promise.race([promise, new Promise((_, no) => { setTimeout(no, ms, new Error('the browser does not answer')); })]);
/** A browser that nobody has ever woken introduces itself to its maker first, and Chrome puts that off for as long as anything moves on the page. So for these few seconds nothing does. */
async function stillness(doing) {
  const draw = window.requestAnimationFrame, held = [];
  window.requestAnimationFrame = (f) => held.push(f);
  try { return await doing(); } finally { window.requestAnimationFrame = draw; held.forEach((f) => draw(f)); }
}
/** The address of this browser, a new one if our key has changed. */
async function address() {
  const key = await canRing(), { pushManager } = await atWork();
  const bytes = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const old = await pushManager.getSubscription();
  if (old && String(new Uint8Array(old.options.applicationServerKey)) === String(bytes)) return old.endpoint;
  await old?.unsubscribe();
  return (await stillness(() => soon(pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes }), 30_000))).endpoint;
}

/** This browser gives its address back. Whoever knocks there after this finds nobody. */
async function moveOut() { await (await (await atWork()).pushManager.getSubscription())?.unsubscribe(); }

/** What sw.js is going to show. ring: half an hour before a workout, otherwise the evening after it. trial: in a minute, to see that it works. */
function note({ ring, trial, at, until, plan }) {
  const who = ring || trial ? caller() : waiting() || caller();
  if (ring || trial) {
    const a = nameOf(who).split(' ')[0];
    return { who, at, until, trial, ring: true, title: say('ring_in', { a }), text: plan?.hour ? say('bell_shoes', { b: clock(plan.at) }) : say('ring_what', { a }), yes: say('ring_yes'), no: say('ring_no'), go: trial ? '/?call' : '/?call&bell', lang: pageLang() }; // a trial rings whatever the hour is, see tooLate in main.js
  }
  const [theirs, english] = wants(who, plan, at);
  return { who, at, until, title: nameOf(who), text: theirs || english, go: '/?bell', lang: theirs ? pageLang() : 'en' };
}

let told = '', again = 0, telling; // what lies in the box, when we may ask our server once more if it was not there, and the look that is still going on
/** Puts what is going to be said into the box, and asks our server to knock at those minutes. Your plans change in many places, so this looks again every few seconds and does nothing as long as they are the same. One look at a time, otherwise two of them ask for the same minute. */
export const tellBell = () => (telling = Promise.resolve(telling).then(tell, tell));
async function tell() {
  const { on, trial = 0, asked = [], to: before } = read(), now = Date.now(), trying = trial > now - 6e4;
  if (pretending() || !(on || trying) || !('Notification' in window) || Notification.permission !== 'granted' || now < again) return false;
  const all = [...(on ? bells(now) : []), ...(trying ? [{ trial: true, at: trial, until: trial + 6e5, plan: upcoming(now)?.plan }] : [])];
  const notes = all.map(note), box = JSON.stringify(notes);
  if (box === told) return true;
  const faces = {}, faceOf = ({ who, ring }) => (faces[`${who} ${Boolean(ring)}`] ??= face(who, Boolean(ring)));
  try {
    await (await caches.open(BOX)).put('/bell', new Response(JSON.stringify(notes.map((n) => ({ ...n, face: faceOf(n) }))), { headers: { 'Content-Type': 'application/json' } }));
    const ahead = notes.filter((n) => n.at > now), old = asked.filter((t) => t > now);
    if (old.some((t) => !ahead.some((n) => n.at === t))) await moveOut(); // you have told them already, or the day is another one, and nobody can take back a knock. At the old address it finds nobody
    const to = ahead.length ? await address() : undefined, known = to === before ? old : []; // at a new address nobody has been asked to knock
    const fresh = ahead.filter((n) => !known.includes(n.at));
    const done = [...known];
    for (let i = 0; i < fresh.length; i += 4) { // our server takes four at a time, and with fixed days it is two weeks of them
      const some = fresh.slice(i, i + 4);
      if (!(await post('/api/bell', { to, times: some.map((n) => [n.at, n.until]) }, { keepalive: true })).ok) throw new Error('nobody can ring just now');
      keep({ to, asked: done.concat(some.map((n) => n.at)) });
      done.push(...some.map((n) => n.at));
    }
    keep({ to, asked: done });
    told = box;
    return true;
  } catch (e) {
    console.error('bell', e.message);
    again = now + 6e4;
    return false;
  }
}

/** You want to be rung. trial: only once, in a minute. False when the browser or our server says no. */
export async function letRing(trial) {
  try {
    if (await Notification.requestPermission() !== 'granted') return false;
    keep(trial ? { trial: Date.now() + 6e4 } : { on: true });
    again = 0;
    if (await tellBell()) { count(trial ? 'bell-try' : 'bell'); return true; }
  } catch (e) { console.error('bell', e.message); }
  keep(trial ? { trial: 0 } : { on: false });
  return false;
}

/** And you do not want it any more. */
export function beQuiet() {
  keep({ on: false, trial: 0 });
  return (telling = Promise.resolve(telling).then(hush, hush)); // after a look that is still going on, which would put everything back
}
async function hush() {
  if (read().on) return; // you have changed your mind once more in the meantime
  keep({ to: undefined, asked: [] });
  told = '';
  try {
    await caches.delete(BOX);
    await moveOut();
  } catch (e) { console.error('bell', e.message); }
}
