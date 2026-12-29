// Before your workout the telephone rings, and it is the passenger from the plane. One minute, and it is about the shoes.
// The voice at the other end is an agent that was built in Sarvam Voice Agents, see agents/murugan-rings.md. This is the sheet with the telephone on it, line.js is the line.
import { Pen } from './ink.js';
import { drawPassenger, LOOKS } from './passenger.js';
import { CAST } from './cast.js';
import { inTrouble } from './care.js';
import { count } from './count.js';
import { beQuiet, canRing, letRing, ringing as allowed } from './bell.js';
import { Line, samples } from './line.js';
import { asCalled, book, everyWeek, googleRinging, goWeekly, isWeekly, keepList, midway, moveList, pretending, rang, readLog, ringingCall, saidOf, theNext, theOneAt, toCome, upcoming, workouts } from './log.js';
import { linkTo } from './carry.js';
import { openPlan, dayAndHour, daysUntil, hoursOn } from './plan.js';
import { long } from './moves.js';
import { stopEverything } from './talk.js';
import { clock, fixedDays, hourOf, nameOf, onThatDay, pageLang, stop, tag, words } from './tongue.js';
import { $, post, state, still } from './state.js';

export const PHONES = ['murugan']; // who has one. The others have to be asked on the plane
/** Whoever is on the ticket, if they have a telephone. Undefined when nobody has one. */
export const caller = () => (state.bare.includes('phone') ? undefined : PHONES.includes(state.who) ? state.who : PHONES[0]);

const ENGLISH = {
  ring: 'Let {a} ring me before it', ring_title: '{a} rings you before your workout', ring_what: 'One minute on the phone. Are the shoes on, what is in the way, and what is the smallest first step? Talk in any of eleven languages, {a} follows.',
  ring_none: 'Nobody knows about a workout of yours yet, so in this call we pretend that there is one in twenty minutes.', cal_other: 'Another calendar', ring_now: 'Let it ring now', ring_then: 'Put it into my calendar, half an hour before', ring_open: 'Or leave this page open. Then the phone rings by itself, half an hour before.',
  ring_in: '{a} is calling', ring_yes: 'Answer', ring_no: 'Not now', ring_wait: 'Connecting', ring_on: 'On the line. Just talk.', ring_off: 'Hang up', ring_over: 'The call is over. {a} will keep a seat for you afterwards.',
  ring_lost: 'The line went dead. Please try once more.', ring_busy: 'Too many calls at once. Please try again in a minute.', ring_type: 'No microphone? Answer and type', ring_mic: 'Type, and a voice says it for you.',
  ring_fine: 'This is an AI voice, made with Sarvam Voice Agents. Sarvam records the call. We have set it to be deleted after one day, but it can take longer. Nothing of it stays here.',
  bell: 'Ring me at {b}, also when this page is closed', bell_on: 'Good. {a} rings half an hour before every workout and asks that evening how it went, also when this page is closed. The next time at {b}.', bell_off: 'Please do not ring',
  bell_try: 'Try it: {a} rings in one minute, with this page closed', bell_go: 'Now close this page. {a} rings in one minute.', bell_no: 'This browser does not allow that. Your calendar does.', bell_shoes: 'Your workout is at {b}. Are the shoes on?',
  ring_today: 'I am going today', when: 'When?', asks: '{a} will ask how it went.', plan_mine: 'My workout plan', plan_next: 'Plan my next workout', you: 'You',
};
export const say = (key, numbers = {}) => words(key, numbers) || ENGLISH[key].replace(/\{(\w)\}/g, (_, k) => numbers[k] ?? '');
const el = (tag_, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag_), props); n.append(...kids.filter((k) => k != null && k !== '')); return n; };

/** When it is, in English, for the agent. */
function when({ at, hour }) {
  const minutes = Math.round((at - Date.now()) / 6e4);
  if (hour && minutes < 100) return minutes > 1 ? `in about ${minutes > 25 ? Math.round(minutes / 10) * 10 : Math.round(minutes / 5) * 5 || 5} minutes` : 'right now';
  const noon = (t) => new Date(t).setHours(12, 0, 0, 0), days = Math.round((noon(at) - noon(Date.now())) / 864e5); // he has a calendar of his own, so for him the day changes at midnight, and not when the night is over
  const [day, ...rest] = dayAndHour({ at, hour }).split(' ');
  return `${[days < 1 ? 'today' : days < 2 ? 'tomorrow' : '', day, asCalled(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })].filter(Boolean).join(', ').replace(/, (?=\d)/, ' ')}${rest.length ? `, at ${rest.join(' ')}` : ''}`;
}

/** An old telephone, twice short and then a pause. Returns what makes it stop. */
function chime() {
  const sound = new AudioContext(), out = sound.createGain();
  sound.resume().catch(() => {});
  out.gain.value = 0;
  out.connect(sound.destination);
  const tones = [400, 450].map((f) => { const o = sound.createOscillator(); o.frequency.value = f; o.connect(out); o.start(); return o; });
  for (let i = 0; i < 9; i++) for (const s of [0, 0.6]) { const t = sound.currentTime + 0.1 + i * 3 + s; out.gain.setTargetAtTime(0.09, t, 0.01); out.gain.setTargetAtTime(0, t + 0.4, 0.01); }
  return () => { tones.forEach((o) => o.stop()); sound.close().catch(() => {}); };
}

const S = 168; // how wide a portrait is
/** The passenger, down to the shoulders. phone: with the receiver at one ear */
function paint(c, who, t, { lips = 0, shake = 0, phone = true, scale = 2 } = {}) {
  const pen = new Pen(c);
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.fillStyle = '#cfc3d0';
  c.fillRect(0, 0, S, S);
  c.translate(S / 2 + shake, S * 0.55);
  c.scale(0.42, 0.42);
  pen.begin(0.05, still ? 5 : Math.floor(t * 4) % 97);
  drawPassenger(pen, LOOKS[who], { fear: 0.12, look: [Math.sin(t * 0.4) * 0.3, 0.1], breath: 0.5 + 0.5 * Math.sin(t * 1.2), talk: lips, t, blink: t % 4.1 < 0.13 ? 1 : 0 });
  if (phone) receiver(pen);
}
/** The same person while you look. mouth: 0 to 1, how far it is open just now. */
function portrait(who, mouth, shaking) {
  const canvas = el('canvas', { width: S * 2, height: S * 2, ariaHidden: 'true' }), c = canvas.getContext('2d'), t0 = performance.now();
  let lips = 0;
  const draw = () => {
    if (!canvas.isConnected) return;
    const t = (performance.now() - t0) / 1000;
    lips += ((mouth() || 0) - lips) * 0.6;
    paint(c, who, t, { lips, shake: shaking() && !still ? Math.sin(t * 60) * 1.2 * (t % 3 < 1 ? 1 : 0) : 0 });
    setTimeout(() => requestAnimationFrame(draw), still ? 200 : 66);
  };
  requestAnimationFrame(draw);
  return canvas;
}
/** One picture of somebody, for the notification that sw.js shows. */
export function face(who, phone) {
  const canvas = el('canvas', { width: 192, height: 192 });
  paint(canvas.getContext('2d'), who, 1, { phone, scale: 192 / S });
  return canvas.toDataURL();
}
/** A black receiver from the time when telephones had a weight. */
function receiver(pen) {
  const back = [[-138, -42], [-162, -20], [-170, 34], [-158, 92], [-128, 122]], front = [[-112, 104], [-132, 80], [-140, 34], [-134, -4], [-116, -26]];
  pen.wash([...back, ...front], '#2b2724', { raw: true, amp: 0.6 });
  pen.wash([[-142, -50], [-108, -58], [-96, -24], [-128, -10]], '#2b2724', { raw: true, amp: 0.6 });
  pen.wash([[-136, 88], [-102, 82], [-84, 116], [-116, 132]], '#2b2724', { raw: true, amp: 0.6 });
  pen.line([[-152, -18], [-160, 34], [-150, 84]], 3, { raw: true, amp: 0.5, taper: 0.4, color: '#7a7168' });
}

const EARLY = 30 * 6e4;
const writing = () => document.activeElement?.matches('input[maxlength]') && document.activeElement.value; // a box that you have ticked has a value, too
let sheet = null; // this one, while it is open. It can ring as well, or whoever leaves it open would wait for nothing
/** Nobody is rung in the middle of a flight, of another sheet or of a sentence, and whoever has just landed gets a minute to read the card. */
const busy = () => state.screen === 'flight' || (state.screen === 'landed' && performance.now() - state.landedAt < 6e4) || document.querySelector('dialog[open]:not(#ring)') || state.mic || writing();
/** Is it time? While the page is open nobody needs a calendar: half an hour before a workout with an hour the phone rings by itself. Once for each. */
export function ringInTime(now = Date.now()) {
  const next = pretending() ? null : upcoming(now), left = next?.plan.hour ? next.plan.at - now : 0;
  if (left <= 0 || left > EARLY || next.plan.rang || !caller() || !Line.ok() || busy()) return;
  rang(next.plan.at);
  if (midway(now)) return; // some of the boxes are ticked, so nobody rings about the shoes, not even ten minutes later
  if (sheet) sheet(); else openRing({ ringing: true, loud: true });
}

/** The sheet. ringing: it is already ringing when it opens, because you have come from your calendar, or because it is time. loud: nobody has touched anything just now, so it has to be heard. about: the workout on the card that you come from, which may not be the next one in the book. */
export function openRing({ ringing = false, loud = false, about = 0 } = {}) {
  if ($('ring').open || !caller()) return;
  const dialog = $('ring'), inside = dialog.querySelector('.inside');
  const who = caller(), name = nameOf(who).split(' ')[0];
  let entry = (about && theOneAt(about)) || toCome();
  let phase = ringing ? 'ringing' : 'before', line = null, quiet = null, note = '', heavy = false, late = 0, asked = '', title = '', kept = false;
  let unread = [], reading = false, helped = false, spoken = false; // your sentences that nobody has read yet
  let can = false, answered = '', agreed = false; // may somebody ring although this page is closed, and what came of it when you tried. agreed: you have said yes just now, and then you want to read that it is so
  const talk = el('div', { className: 'talk hand', role: 'log' });
  let ended = -Infinity, byYou = false; // when the last call was over, and whether it was you who hung up
  const hangUp = () => { byYou = true; line?.end(); };
  let typing = false, typed = false, instead = null; // is there no microphone, was your last sentence a typed one, and what to do when you would rather type than say yes to your browser
  const field = el('input', { className: 'hand', maxLength: 160, placeholder: words('type') || 'or type it', ariaLabel: words('type') || 'or type it', enterKeyHint: 'send', autocomplete: 'off', spellcheck: false });
  const form = el('form', { className: 'type', onsubmit: (e) => { e.preventDefault(); write(); } }, field, el('button', { className: 'go', textContent: words('say') || 'Say it' }));
  const face = portrait(who, () => line?.mouth(), () => phase === 'ringing');

  const button = (key, onclick, className = 'go', numbers = {}) => el('button', { type: 'button', className, textContent: say(key, numbers), onclick });
  const PHASES = {
    before: () => [
      can && inTime() && allowed() ? '' : el('p', { className: 'hand', textContent: say('ring_what', { a: name }) }),
      el('p', { textContent: entry ? `${words('workout') || 'Your next workout'}: ${onThatDay(entry.plan)}${stop()}` : say('ring_none') }),
      entry && fixedDays() ? el('p', { className: 'fine', textContent: fixedDays() }) : '',
      ...hours(),
      byItself(),
      answered ? el('p', { className: 'hand', role: 'status', textContent: answered }) : can ? el('p', {}, button('bell_try', () => allow(true), 'link', { a: name })) : '', // also when the browser has just said no, and then there is no button any more
      button('ring_now', () => ring(), can && inTime() && !allowed() ? 'go light' : 'go'),
      entry || pretending() ? '' : el('p', {}, button('plan_next', () => { dialog.close(); openPlan(); }, 'link')),
      entry?.plan.hour && !pretending() && !(can && allowed()) ? calendar() : '', // on the evening that is only looked at, the day would be a wrong one
      !can && inTime() ? el('p', { className: 'fine', textContent: say('ring_open') }) : '',
      el('p', { className: 'fine', textContent: say('ring_fine') }),
    ],
    ringing: () => [readLog().length ? '' : el('p', { className: 'hand', textContent: say('ring_what', { a: name }) }), el('div', { className: 'two' }, button('ring_yes', () => answer(), 'go yes'), button('ring_no', () => { stopBell(); dialog.close(); }, 'go no')), el('p', {}, button('ring_type', () => answer(true), 'link')), el('p', { className: 'fine', textContent: say('ring_fine') })],
    wait: () => [el('p', { className: 'hand', role: 'status', textContent: say('ring_wait') }), instead ? el('p', {}, button('ring_type', instead, 'link')) : '', button('ring_off', hangUp, 'go off')],
    line: () => [el('p', { className: 'tiny', textContent: typing ? say('ring_mic') : say('ring_on') }), talk, form, button('ring_off', hangUp, 'go off')],
    after: () => [
      el('p', { className: 'hand', role: 'status', textContent: say('ring_over', { a: name }) }),
      heavy ? el('p', { className: 'person', innerHTML: (words('person') || 'Need a real person? Tele MANAS, free, any hour: 14416').replace('14416', '<a href="tel:14416">14416</a>') }) : '',
      talk.children.length ? talk : '', // what the two of you have said, until you close this
      spoken ? '' : button('ring_now', () => ring()), // he has not heard a word of yours, so once more
      spoken && !entry && !heavy && !pretending() ? button('ring_today', today) : '',
      ...(spoken && !heavy && can && inTime() && (!allowed() || agreed) ? [el('p', { textContent: `${words('workout') || 'Your next workout'}: ${onThatDay(entry.plan)}${stop()}` }), byItself()] : []),
      spoken && !heavy && !byYou && talk.lastElementChild?.className === 'you' ? button('ring_now', () => ring(), 'go light') : '', // he had hung up before he heard your last sentence
      kept ? el('p', { textContent: `${words('workout') || 'Your next workout'}: ${onThatDay(entry.plan)}${stop()} ${words(`asks_${CAST[who].they}`, { a: name }) || say('asks', { a: name })}` }) : '',
      !heavy && (entry || !pretending()) ? button(entry?.plan.list ? 'plan_mine' : 'plan_next', () => { dialog.close(); openPlan(); }, entry ? 'go' : 'go light') : '', // he may just have told you to press it
    ],
  };
  const inTime = () => entry?.plan.hour && entry.plan.at - Date.now() > EARLY;
  /** You have named a day and no hour, and without one nobody knows when to ring. So here they are, and one tap is enough. */
  function hours() {
    if (!entry || entry.plan.hour || pretending()) return [];
    const { at } = entry.plan, all = hoursOn(daysUntil(at)).map((h) => new Date(at).setHours(h, 0, 0, 0));
    const pick = (to) => { const all = isWeekly(entry.plan); moveList(at, { at: to, hour: true }); if (all) goWeekly(everyWeek().days, { at: to, hour: true }); entry = theOneAt(to) || theNext(); draw(); inside.querySelector('button')?.focus({ preventScroll: true }); };
    return all.length ? [el('p', { className: 'tiny', textContent: say('when') }), el('div', { className: 'pick', role: 'group', ariaLabel: say('when') }, ...all.map((to) => el('button', { type: 'button', textContent: hourOf(to), onclick: () => pick(to) })))] : [];
  }
  /** He rings by himself, also when this page is closed. That needs one yes from you, and it is easy to take back. */
  function byItself() {
    if (!can || !inTime()) return '';
    const b = clock(entry.plan.at - EARLY);
    return allowed() ? el('p', { className: 'hand', role: 'status' }, `${say('bell_on', { a: name, b })} `, button('bell_off', async () => { await beQuiet(); draw(); }, 'link')) : button('bell', () => allow(false), 'go', { b });
  }
  async function allow(trial) {
    const b = document.activeElement;
    if (b?.matches('#ring button')) Object.assign(b, { disabled: true, textContent: words('wait') || 'One moment' });
    const slow = setTimeout(() => { if (['before', 'after'].includes(phase)) draw(); }, 15_000); // nobody has said yes or no yet, and the button may be pressed again
    const yes = await letRing(trial);
    agreed ||= yes && !trial;
    clearTimeout(slow);
    can = Boolean(await canRing()) && Notification.permission !== 'denied';
    answered = yes ? (trial ? say('bell_go', { a: name }) : '') : say('bell_no');
    if (['before', 'after'].includes(phase)) draw();
  }
  if (!pretending()) canRing().then((key) => { can = Boolean(key); if (can && ['before', 'after'].includes(phase)) draw(); });

  /** "Tonight I want to hear how it went." Then somebody has to write down that you are going, and one tap is enough for that. */
  function today() {
    const at = Math.ceil((Date.now() + 20 * 6e4) / 3e5) * 3e5; // that is what he was told as well
    keepList(undefined, { at, hour: true, rang: true }, who);
    entry = theOneAt(at);
    kept = true;
    draw();
  }

  function draw() {
    inside.lang = pageLang();
    inside.dataset.phase = phase;
    inside.replaceChildren(el('h2', { className: 'hand', textContent: { before: say('ring_title', { a: name }), ringing: say('ring_in', { a: name }) }[phase] || name }), face, ...(note ? [el('p', { className: 'hand', role: 'status', textContent: note })] : []), ...PHASES[phase]().filter(Boolean)); // what went wrong stands above the buttons, where you see it
    note = '';
    if (phase === 'line' && typing) { field.placeholder = ''; field.focus(); }
    if (phase === 'after') talk.scrollTop = talk.scrollHeight;
    goesOn();
  }
  /** Is there more below the edge? Then it fades out there, like the plan. */
  const goesOn = () => inside.classList.toggle('more', inside.scrollHeight - inside.clientHeight - inside.scrollTop > 8);
  inside.onscroll = goesOn;
  const turn = (to, more = '') => { phase = to; note = more; draw(); };

  /** Half an hour before it, in your own calendar, with a link that lets the telephone ring. */
  function calendar() {
    const inThere = () => book(entry.plan.at, 'call');
    const here = `${location.origin}/?call&cal${state.tongue ? `&speak=${state.tongue}` : ''}`, link = entry.plan.list ? linkTo(entry.plan, here, true) : here; // he should know what is on the plan, also when it is another phone that he rings
    const text = [`Seat 14B. ${say('ring_in', { a: name })}`, say('ring_title', { a: name })];
    const file = el('button', { type: 'button', className: 'link', textContent: say('cal_other'), title: 'call.ics', onclick: () => { const a = el('a', { href: URL.createObjectURL(new Blob([ringingCall(entry.plan, link, text)], { type: 'text/calendar' })), download: 'call.ics' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); inThere(); } });
    return el('p', { className: 'links' }, el('a', { className: 'link', target: '_blank', rel: 'noopener', href: googleRinging(entry.plan, link, text), textContent: say('ring_then'), onclick: inThere }), file);
  }

  /** Half an hour before it one ringing is enough, wherever it came from. A call that you only try out the day before does not count. */
  const once = () => { if (entry?.plan.hour && entry.plan.at - Date.now() <= EARLY) rang(entry.plan.at); };
  const stopBell = () => { quiet?.(); quiet = null; clearTimeout(late); if (!still) navigator.vibrate?.(0); if (title) document.title = title; title = ''; };
  function ring() {
    once();
    quiet = chime();
    title ||= document.title;
    document.title = say('ring_in', { a: name }); // you may be looking at another tab
    if (!still) navigator.vibrate?.([400, 200, 400, 1600, 400, 200, 400]);
    late = setTimeout(() => { stopBell(); if (phase === 'ringing') turn('before'); }, 27_000); // nobody has picked up
    turn('ringing');
  }

  async function answer(silent = false) {
    stopBell();
    if (!Line.ok()) { turn('before', say('ring_lost')); return; }
    typing = silent;
    typed = byYou = false;
    instead = null;
    const heard = (by, text) => { if (by !== 'you') typed = false; if (!(typed && typing)) said(by, text, typed); }; // of a typed sentence the line sends back what they have heard. You know what you have typed, and without a microphone there is nothing else
    const mine = (line = new Line({ said: heard, up: () => turn('line'), over })); // here, while your finger is still on the button, or a phone stays silent
    turn('wait');
    talk.replaceChildren();
    const past = workouts().filter((w) => !w.ahead).at(-1);
    const t0 = performance.now();
    try {
      const type = () => { typing = true; instead = null; return mine.listen(false); };
      const mic = silent ? type() : new Promise((ok, no) => { mine.listen().catch(type).then(ok, no); setTimeout(() => { if (phase !== 'wait' || typing || mine.stream) return; instead = () => { type().then(ok, no); draw(); }; draw(); }, 2500); }); // no microphone, or it may not be used? Then you type. And the browser may still be asking you
      const asked = post('/api/ring', {
        who, tongue: state.tongue, flew: readLog().some((f) => f.who === who && !f.short), when: entry ? when(entry.plan) : 'in twenty minutes', where: entry?.plan.list?.where, first: entry?.plan.list?.moves.map(([id]) => id), ...(entry?.plan.list && { minutes: Math.max(1, Math.round(long(entry.plan.list.moves) / 60)), easy: entry.plan.list.easy }), said: saidOf(entry),
        ...(past && { last: { when: dayAndHour(past), went: past.went, said: past.said } }),
      }).then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.error), { busy: r.status === 429 }); return j; });
      const [j] = await Promise.all([asked, mic]);
      if (j.mood === 'distress') return trouble(saidOf(entry));
      state.calls.push({ what: 'Our server asked Sarvam Voice Agents for a line, and your browser called the agent itself', ms: performance.now() - t0 });
      count('ring');
      await mine.awake;
      mine.dial(j);
    } catch (e) {
      console.error('ring', e.message);
      note = say(e.busy ? 'ring_busy' : 'ring_lost');
      mine.end('failed');
    }
  }

  function over(why) {
    if (phase === 'gone') return;
    soon(false);
    if (why === 'failed') turn('before', note);
    else if (why === 'lost') turn('before', say('ring_lost'));
    else if (phase === 'wait') turn('before');
    else { if (why === 'done') count('ring-done'); ended = performance.now(); turn('after'); }
  }

  const trouble = (words) => { helped = true; phase = 'gone'; line?.end(); dialog.close(); stopEverything(words); };

  /** Is somebody in trouble? Asked twice, and null when nobody could say. */
  async function careful(sentence) {
    for (const wait of [0, 800]) {
      await new Promise((ok) => setTimeout(ok, wait));
      try {
        const r = await post('/api/ring', sentence, { signal: AbortSignal.timeout(6000) });
        if (r.ok) return await r.json();
        console.error('care', r.status);
      } catch (e) { console.error('care', e.message); }
    }
    return null;
  }

  /** One sentence after another, each as long as it is by then. Nobody talks on a line that nobody reads, so when it does not work the call is over. */
  async function readOn() {
    if (reading) return;
    reading = true;
    while (unread.length && !helped) {
      const { heard, asked, whole } = unread.shift(); // what you type is complete, and what they hear of you may go on
      const care = await careful({ heard, asked, ...(!whole && { grows: true }) });
      if (care?.mood === 'distress') trouble(heard); // also when they have already hung up
      else if (!care || care.gentle) heavy = true;
      if (!care && phase === 'line') { note = say('ring_lost'); line?.end('failed'); } else if (heavy && phase === 'after') draw();
    }
    reading = false;
  }

  /** Both of you, in writing. What you say is read with the same care as an answer on the plane: first here, then on the server. echo: that is only what they have understood of a sentence you have typed, or you have said something as well. It is read, and not shown */
  function said(by, text, echo = false, fresh = false) {
    if (by === 'you' && echo) { if (inTrouble(text)) trouble(text); else { unread = [...unread.filter((s) => s.p !== 'echo'), { p: 'echo', heard: text.slice(-400), asked: asked.slice(-300) }]; readOn(); } return; }
    talk.querySelector('.soon')?.remove();
    const last = talk.lastElementChild, more = by === 'you' && !fresh && last?.className === 'you'; // your sentence has grown
    if (more && last.lastChild.textContent === text) return;
    if (more) last.lastChild.textContent = text;
    else talk.append(el('p', { className: by }, el('b', { textContent: by === 'you' ? say('you') : name }), text));
    while (talk.children.length > 8) talk.firstChild.remove();
    talk.scrollTop = talk.scrollHeight;
    if (by !== 'you') { asked = text; return; }
    spoken = true;
    if (inTrouble(text)) { trouble(text); return; }
    const p = talk.lastElementChild;
    unread = [...unread.filter((s) => s.p !== p), { p, heard: text.slice(-400), asked: asked.slice(-300), whole: fresh }];
    readOn();
  }

  /** Your sentence is on its way, and it takes him a few seconds. Without a sign of that it looks as if nobody were on the line. */
  function soon(yes) {
    talk.querySelector('.soon')?.remove();
    if (yes) talk.append(el('p', { className: 'soon', ariaHidden: 'true' }, el('b', { textContent: name }), el('i', { textContent: '\u2026' })));
    talk.scrollTop = talk.scrollHeight;
  }

  /** You type, and a voice says it for you. What you have typed is read with the same care as what you say. */
  async function write() {
    const text = field.value.replace(/\s+/g, ' ').trim(), mine = line;
    if (!text) return;
    field.value = '';
    typed = true;
    said('you', text, false, true);
    if (phase !== 'line') return;
    soon(true);
    try {
      const r = await post('/api/ring', { speak: text, tongue: state.tongue }, { signal: AbortSignal.timeout(9000) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      if (j.mood === 'distress') trouble(text);
      else if (mine === line && phase === 'line') mine.tell(samples(j.audio));
    } catch (e) {
      console.error('typed', e.message);
      soon(false);
      if (mine === line && phase === 'line' && !field.value) field.value = text; // so that you can send it once more
    }
  }

  sheet = () => {
    if (!['before', 'after'].includes(phase)) return;
    entry = toCome();
    if (performance.now() - ended < 6e5) once(); else ring(); // you have only just hung up, and that was the call
  };
  dialog.addEventListener('close', () => { sheet = null; stopBell(); if (phase !== 'gone') { phase = 'gone'; line?.end(); } }, { once: true });
  draw();
  dialog.showModal();
  goesOn();
  if (loud) ring(); else if (ringing) once();
}
