// Your flight plan: what you will do at your next workout. An agent that was made in Sarvam Cowork writes it, and it may only choose from the list in moves.js,
// see api/plan.js. You tick it off while you are there, and after the last box somebody has kept the seat next to them for you. What you have ticked
// comes back the next time with a little more, and the sheet says what it was before.
import { DAYS, LENGTHS, MOVES, PARTS, PLACES, daysAt, long, repeat } from './moves.js';
import { asCalled, did, evening, everyWeek, fillWeek, finished, goWeekly, isWeekly, keepList, lastTime, lately, moveList, pretending, readLog, saidOf, theDay, theNext, theOneAt, workouts } from './log.js';
import { linkTo } from './carry.js';
import { count } from './count.js';
import { drawnBox } from './went.js';
import { dayName } from './nights.js';
import { kept, stopEverything } from './talk.js';
import { clock, fixedDays, home, hourOf, moveWords, nameOf, nameOfDay, onThatDay, pageLang, stop, word, words, WEEKDAYS } from './tongue.js';
import { $, post, state, still } from './state.js';

const KEY = 'seat14b.gym'; // where you work out, how long, and what hurts, so that nobody has to say it twice. It stays in this browser
const NOW = 'now', HOURS = [6, 7, 18, 19, 20];
/** The hours you can pick. Today it is the next one, and those after work that are still to come. */
export const hoursOn = (day, next = new Date().getHours() + 1) => (day === 0 ? [...new Set([next, 7, 17, 18, 19, 20])].filter((h) => h >= next && h < 24) : HOURS);
const ENGLISH = {
  kind: 'What kind of day?', day_all: 'A bit of everything', day_legs: 'Leg day', day_push: 'Chest day', day_pull: 'Back day',
  where: 'Where?', home: 'At home', gym: 'Gym', outside: 'Outside', length: 'How long?', min: '{a} min', hurts: 'Does anything hurt?', knee: 'Knee', back: 'Back', shoulder: 'Shoulder', wrist: 'Wrist', ankle: 'Ankle',
  when: 'When?', now: 'Now', other_hour: 'Another time', weekly: 'Every week', plan: 'Your flight plan', plan_what: 'What will you do at your next workout?', plan_go: 'Write my flight plan', plan_wait: 'An agent in Sarvam Cowork is writing it. That takes about ten seconds.', about: 'about {a} minutes', seconds: '{a} seconds', minutes: '{a} minutes', each: 'each side',
  plan_by: 'Written by an agent in Sarvam Cowork, only from our list of {a} moves. We check it, and fill it up when it is too short.', plan_late: 'The agent did not answer in time, so this is the plain plan from the same list.',
  plan_stop: 'Stop when something hurts. This is not medical advice.', plan_rest: 'Everything on our list would be hard on what hurts. So this one is a rest day, and that is a good plan too.', plan_off: 'That did not work. Please try once more.',
  plan_spared: 'Easy on what hurts: {a}', plan_doctor: 'Chest pain, fainting or dizziness belongs to a doctor first. So there is no plan today. If it is bad right now, call 112.',
  last_time: 'Last time: {a}', plan_easy: 'So this one goes easy there.', plan_kg: 'Weight',
  plan_sets: '{a} × {b} means: {b} times, then a minute of rest, and {a} sets like that.', plan_first: 'First time at a machine? Set the seat to your height, begin with the lightest weight, and ask a trainer there to show you once.',
  carry: 'Take it to your phone', carry_how: 'Scan this with the camera of your phone. The whole plan is in the code itself, and nothing of it goes through our server.', carry_copy: 'Or copy the link', carry_here: 'Here is your plan. What you tick now stays on this phone.', plan_mine: 'My workout plan',
  plan_again: 'The same again, a little more', plan_same: 'The same moves as the last time, with a little more. We made this with a simple rule, and no agent wrote it.',
  plan_new: 'Write another one', plan_edit: 'Change it', plan_next: 'Plan my next workout', plan_done: 'That was all of it.', plan_cool: 'Now two slow minutes with {a}',
};
const say = (key, numbers = {}) => words(key, numbers) || ENGLISH[key].replace(/\{(\w)\}/g, (_, k) => numbers[k] ?? '');
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null && k !== '')); return n; };

/** What you chose the last time. Whatever is in storage, this is something that we can use. */
function choice() {
  let kept = {};
  try { kept = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  return { where: PLACES.includes(kept.where) ? kept.where : PLACES[0], minutes: LENGTHS.includes(kept.minutes) ? kept.minutes : 20, easy: PARTS.filter((p) => Array.isArray(kept.easy) && kept.easy.includes(p)), kept: PLACES.includes(kept.where) };
}
const remember = (c) => { if (!pretending()) try { localStorage.setItem(KEY, JSON.stringify({ where: c.where, minutes: c.minutes, easy: c.easy })); } catch {} };

/** "2 × 8, each side", "45 seconds" or "5 minutes" */
function amount([id, rounds, n]) {
  const m = MOVES[id];
  const once = m.unit === 'x' ? String(n) : n < 120 ? say('seconds', { a: n }) : say('minutes', { a: Math.round(n / 30) / 2 });
  return `${rounds > 1 ? `${rounds} × ` : ''}${once}${m.each ? `, ${say('each')}` : ''}`;
}
const heavy = (kg) => (kg ? ` (${kg} kg)` : '');
/** A plan on one line, for the card and for your calendar. done: only what you have ticked, for the logbook. */
export const inShort = (list, done = false) => list.moves.filter(([id]) => !done || list.done.includes(id)).map((m) => `${moveWords(m[0])[0]} ${amount(m)}${heavy(done && list.kg?.[m[0]])}`).join(', ');
/** How far you have come since the first time, move by move, for the logbook. Only what has grown. */
export function grown(most = 6) {
  const first = lastTime(Infinity, true), now = Object.entries(lastTime());
  return now.filter(([id, { move, kg }]) => MOVES[id] && (move[2] > first[id].move[2] || kg > first[id].kg)).slice(0, most)
    .map(([id, { move, kg }]) => `${moveWords(id)[0]}: ${amount(first[id].move)}${heavy(first[id].kg)} → ${amount(move)}${heavy(kg)}`);
}
export const lasting = (list) => say('about', { a: Math.max(1, Math.round(long(list.moves) / 60)) });

/** What we know about you, for the agent: the day in English, what you said about it, and how the last few went. */
export const dayAndHour = ({ at, hour }) => `${asCalled(at).toLocaleDateString('en-GB', { weekday: 'long' })}${hour ? ` ${new Date(at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '').toLowerCase()}` : ''}`;
const history = () => workouts().filter((w) => !w.ahead).slice(-3).reverse().map((w) => ({ when: dayAndHour(w), days: Math.round((Date.now() - w.at) / 864e5), went: w.went, said: w.said }));

/** What you ticked the last time, for the server: every move with its numbers, and how many days ago that was. */
const before = (at) => Object.values(lastTime(at)).map(({ move, at: then }) => [...move, Math.max(0, Math.round((Date.now() - then) / 864e5))]);

const sameEvening = (at) => evening(at).toDateString() === evening(Date.now()).toDateString();
/** Something on it is ticked, or a weight stands next to it. */
const begun = (list) => list.done.length > 0 || Object.keys(list.kg || {}).length > 0;

/** What people call a day like that. Not when something hurts, and then the agent reads it anyway. */
const KINDS = {
  legs: /\b(legs?|squats?|lunges?|calf|calves|glutes?|hamstrings?|quads?|hip thrusts?)\b/i,
  push: /\b(chest|bench|push(?:[- ]?ups?| day)|triceps|dips)\b/i,
  pull: /\b(back day|pull(?:[- ]?ups?| day)|chin[- ]?ups?|rows|rowing|deadlifts?|lats|biceps)\b/i,
};
const ACHES = /\b(hurt|pain|sore|ache|aching|injur|sprain|strain|pulled)/i;
/** The same in the other languages, and only for what lies behind you: "pair ki kasrat" was a leg day, whether something hurts now or not. */
const start = '(?<![\\p{L}\\p{M}])';
const THEIRS = {
  legs: new RegExp(`${start}(लेग|पैर|टांग|टाँग|जाँघ|स्क्व|पाया|पायां|லெக்|கால்|தொடை|ஸ்குவா|లెగ్|కాళ్ల|కాలి|స్క్వా|ಲೆಗ್|ಕಾಲಿ|ಕಾಲು|ಸ್ಕ್ವಾ|ലെഗ്|കാല്|കാൽ|കാലിന|സ്ക്വാ|লেগ|পায়ের|পায়ের|স্কোয়া|લેગ|પગ(?!ાર|લ)|સ્ક્વ|ਲੈੱਗ|ਲੱਤ|ਪੈਰ|ਸਕੁਐ|ଲେଗ୍|ଗୋଡ଼)|\\b(pair|pairon|paon|taang)\\s+(ki|ke|ka|kiya|kiye|kari)\\b`, 'iu'),
  push: new RegExp(`${start}(चेस्ट|छाती|செஸ்ட்|நெஞ்சு|மார்பு|చెస్ట్|ఛాతీ|ఛాతి|ಚೆಸ್ಟ್|ಎದೆ|ചെസ്റ്റ്|നെഞ്ച|চেস্ট|বুকের|ચેસ્ટ|છાતી|ਚੈਸਟ|ਛਾਤੀ|ଚେଷ୍ଟ୍|ଛାତି)|\\bchhaa?ti\\s+(ki|ke|ka)\\b`, 'iu'),
  pull: new RegExp(`${start}(बैक डे|बॅक डे|पीठ की|பேக் டே|முதுகு|బ్యాక్ డే|వీపు|ಬ್ಯಾಕ್ ಡೇ|ಬೆನ್ನಿನ|ബാക്ക് ഡേ|ব্যাক ডে|পিঠের|બેક ડે|પીઠની|ਬੈਕ ਡੇ|ਪਿੱਠ ਦੀ|ବ୍ୟାକ୍ ଡେ|ପିଠି)`, 'iu'),
};
/** "Tomorrow at seven, at home." Then that is where, unless you have chosen a place before. On the way home from the gym is something else. */
const AT_HOME = new RegExp(`\\b(?:at|from) home\\b|\\bghar\\s?(?:pe|par|mein|me|se)\\b|${start}(?:(?:घर|ਘਰ)\\s?(?:पर|पे|में|ही|से|ਵਿੱਚ|ਵਿਚ|ਹੀ|ਤੇ)|घरी|घरच्या|ਘਰੇ|বাড়িতে|বাড়িতে|ঘরে|ઘરે|ઘરમાં|ଘରେ|ఇంట్లో|ఇంటి దగ్గర|ಮನೆಯಲ್ಲ|ಮನೆಲ|வீட்டுல|வீட்ல|வீட்டில|വീട്ടില|വീട്ടിൽ)`, 'iu');
const noon = (at) => evening(at).setHours(12, 0, 0, 0);
/** How many days from today, or from tonight as long as the night lasts. */
export const daysUntil = (at) => Math.round((noon(at) - noon(Date.now())) / 864e5);
const two = (n) => String(n).padStart(2, '0');
const desk = matchMedia('(hover: hover) and (pointer: fine)').matches; // nobody takes a laptop to the gym

/** What your last workout was for, when it is only a day or two before the one at that moment: a leg day that you have ticked off, or that you have told somebody about. Those muscles still have a rest. */
function spentOn(at) {
  const w = workouts().findLast((x) => x.went && x.at < at), said = w?.said || '';
  if (!w || Math.round((noon(at) - noon(w.at)) / 864e5) > 2) return '';
  return (w.list?.done.length && w.list.focus) || DAYS.find((d) => KINDS[d].test(said) || THEIRS[d].test(said)) || '';
}

const read = new Map(); // your words, and what hurts in them, so that nobody reads the same ones twice
let latest = 0; // counts the sheets, because an answer may come when the next one is open already
let under = null; // the sheet whose plan is being written just now. Whoever closes it and opens it again finds it like that, and not a second one that knows nothing about the first
/** The sheet. changed: called when there is something new on it, so that whatever lies underneath can show it. small: ten easy minutes at home, for whoever says that they do not go to any gym. brought: the moment of a plan that has just come here from another screen, see carry.js. about: the one on the card that you come from, which may not be the next one in the book. */
export function openPlan(changed = () => {}, small = false, brought = 0, about = 0) {
  if (under && !brought) return under();
  const dialog = $('plan'), inside = dialog.querySelector('.inside'), nth = (latest += 1);
  let entry = (brought && theOneAt(brought)) || (about && theOneAt(about)) || theNext(); // the workout it is for, if you have told anybody about one
  const c = choice();
  if (small || (state.said?.home && !entry && !c.kept)) Object.assign(c, { where: 'home', minutes: LENGTHS[0] }); // "I do not go to any gym"
  if (!c.kept && AT_HOME.test(entry?.said || '')) c.where = 'home';
  let days = workouts().some((w) => w.went && daysUntil(w.at) === 0) ? 2 : 1; // a day in between is a good idea
  const shown = new Set(); // the moves that somebody has shown you already
  const touched = new Set(); // the parts of your body that you have tapped here yourself
  let itself = null, aches = []; // itself: what has just been pressed without you, and when. aches: what hurts, as Prism has read it in your words
  let leapt = -1e4, undo = null; // leapt: when the sheet has gone from the plan to the questions without you. undo: what was picked before the questions opened
  /** Your finger was on its way to the plan, and now there is a question in that place. */
  const slip = () => performance.now() - leapt < 600;
  let oclock = null, busy = false, editing = false, ill = false, away = false; // away: it is just on its way to your phone. oclock: 18.5 is half past six
  let every = everyWeek()?.days ?? []; // the days on which you always go
  /** You have picked it, or you have said it on a flight. Whatever else you have said there, the agent reads it. */
  const named = () => { const said = entry?.said?.toLowerCase() || ''; return DAYS.find((d) => [ENGLISH[`day_${d}`], words(`day_${d}`)].some((w) => w && said.includes(w.toLowerCase()))) || (!ACHES.test(said) && DAYS.find((d) => KINDS[d]?.test(said))) || ''; };
  let kind = entry?.plan.list ? entry.plan.list.focus || '' : named();
  const over = !brought && entry && finished(entry) ? entry.plan.at : 0; // all of it is ticked, so this sheet is about the next one, like the button that has opened it

  /** One question and its answers. more: a second row of answers to the same question. end: something behind the question. */
  const chips = (key, list, chosen, pick, label, more, end = '') => {
    const box = el('div', { className: 'pick', role: 'group' }, ...list.map((x) => {
      const b = el('button', { type: 'button', textContent: label(x), onclick: () => { if (slip()) return; const i = [...inside.querySelectorAll('.pick')].indexOf(box); pick(x); draw(); inside.querySelectorAll('.pick')[i]?.children[list.indexOf(x)]?.focus({ preventScroll: true }); } });
      b.setAttribute('aria-pressed', chosen(x));
      return b;
    }));
    box.dataset.q = key;
    box.setAttribute('aria-label', say(more || key));
    return more ? [box] : [el('p', { className: 'tiny', textContent: say(key) + end, ariaHidden: 'true' }), box];
  };

  let since = noon(Date.now());
  /** The sheet has been open since yesterday? Then the day after tomorrow is tomorrow by now. */
  const turned = () => { const n = Math.round((noon(Date.now()) - since) / 864e5); since = noon(Date.now()); if (n && days !== NOW) { days = Math.max(0, days - n); if (!theDay(asked())) days = 1; } }; // today, without an hour or when it is over, is no day for a workout
  /** The day you have picked here, as a moment. days: 0 is today. */
  const picked = () => (turned(), days !== NOW && theDay(asked())) || { at: Math.floor(Date.now() / 6e4) * 6e4, hour: true };
  const asked = () => ({ days, ...(oclock !== null && { time: `${two(Math.floor(oclock))}:${two(Math.round((oclock % 1) * 60))}` }) });
  const pickDay = (d) => { days = d; const all = hoursOn(d), yours = oclock; if (d === 0 && (oclock === null || oclock < all[0])) oclock = all.find((h) => h >= 17) ?? all[0]; moved(oclock === yours); }; // an hour that you have not picked yourself is only for today
  const hours = () => [...new Set([...hoursOn(days), ...(oclock === null ? [] : [oclock, ...(entry?.plan.either ? [(oclock + 12) % 24] : [])])])].sort((a, b) => a - b); // "at nine" can be both
  /** Any other hour, for whoever goes at half past five. It is over for today? Then it is the one of tomorrow. */
  function otherHour() {
    const day = days, input = el('input', { type: 'time', value: oclock === null || hoursOn(days).includes(oclock) ? '' : `${two(Math.floor(oclock))}:${two(Math.round((oclock % 1) * 60))}` });
    input.onchange = () => {
      const [h, m] = input.value.split(':').map(Number);
      if (!Number.isInteger(m)) return;
      const fits = Boolean(theDay({ days: day, time: input.value })); // on the way to 19:30 the box says 01:30 for a moment, and that is no hour for every week
      days = fits ? day : 1;
      oclock = h + m / 60;
      moved(fits);
      draw();
    };
    return el('label', { className: 'other' }, `${say('other_hour')} `, input);
  }
  const own = () => !entry || editing;
  /** One that is in the book already is on its new day at once. Only a new one waits until its list is written. On a fixed day the new hour is the one for every week. */
  function moved(all = true) {
    const to = picked();
    if (all && every.length && (to.hour || everyWeek()?.h == null) && days !== NOW && every.includes(asCalled(to.at).getDay())) goWeekly(every, to);
    if (!entry) return;
    moveList(entry.plan.at, to);
    entry = theOneAt(to.at) || { ...entry, plan: { ...entry.plan, ...to } };
    changed();
  }
  /** You want to change the day, so the one that it has now stands there first. also: what hurts since this plan was written. Then the sheet comes back to that question by itself. */
  function edit(also = []) {
    const { at, hour, list } = entry.plan, d = new Date(at), morning = Math.max(at, new Date(at).setHours(5, 0, 0, 0)); // half past four belongs to the day that begins, not to the night before
    undo = { easy: c.easy, kind, touched: [...touched] };
    if (list) Object.assign(c, { where: list.where, minutes: list.minutes }); // it may have come from your laptop, and this phone has never heard of the place
    c.easy = PARTS.filter((p) => c.easy.includes(p) || list?.easy?.includes(p) || also.includes(p)); // you had only said it, and now it stands there
    [editing, days, oclock] = [true, Math.min(7, Math.max(0, daysUntil(morning))), hour ? d.getHours() + d.getMinutes() / 60 : null];
    draw();
    if (also.length) inside.querySelector('[data-q="hurts"]').scrollIntoView({ block: 'center' }); else listen();
  }
  /** You want this plan all the same. What you have taken off is fine. What you had spoken of and have left pressed still hurts, so nobody asks again about this plan, but the next one is easy on it. Whatever else you have picked there is forgotten. */
  function keepIt() {
    if (slip()) return;
    const { list } = entry.plan, parts = PARTS.filter((p) => !list.easy?.includes(p)), pressed = (p) => c.easy.includes(p);
    const sore = parts.filter((p) => pressed(p) && aches.includes(p)), fine = parts.filter((p) => !pressed(p) && (touched.has(p) || off().includes(p)));
    if (sore.length || fine.length) save({ ...list, sore, fine, knew: heard().map(mark) }, entry.plan);
    [c.easy, kind] = [undo.easy, undo.kind];
    touched.clear();
    for (const p of undo.touched) touched.add(p);
    editing = false;
    draw();
    inside.scrollTop = 0;
  }
  /** Every word that counts here: what you have said about this workout, or nothing, and then the rest, the newest first. */
  function spoken() {
    const tonight = kept().filter((x) => sameEvening(x.at)); // you may have got up before they landed, and then it is in no flight
    const said = saidOf(entry) || tonight.findLast((x) => x.round === 5)?.you.text, all = (f) => [f?.said, f?.also?.[0], ...(f?.more || []).map(([x]) => x)];
    const after = readLog().findLast((f) => (f.winded || f.back) && Date.now() - f.at < 4 * 864e5); // the flight after your last workout. Whoever goes on fixed days names no day on it, but maybe a knee
    return [said, ...new Set([...all(lately()), ...tonight.map((x) => x.you.text), ...all(entry), ...all(after)].filter((x) => x && x !== said))];
  }
  /** That, for the agent and for whoever reads what hurts, and how the last few went. */
  function told() {
    const [said, ...rest] = spoken();
    return { said, also: rest.join(' / ').slice(0, 480) || undefined, before: history() }; // our server reads no more than that, so the oldest words stand at the end
  }
  const heard = () => [...new Set([...spoken(), history()[0]?.said].filter(Boolean))];
  /** Which words those were, without keeping them a second time. */
  const mark = (x) => [...x].reduce((n, l) => (n * 31 + l.codePointAt(0)) | 0, 7);
  /** What you have said about these parts of your body with your finger. You are believed as long as you have not said anything new. Old words may be gone by then. */
  const stands = (what) => { const { knew, [what]: parts } = entry?.plan.list || {}; return Array.isArray(knew) && Array.isArray(parts) && heard().every((x) => knew.includes(mark(x))) ? parts : []; };
  const off = () => stands('fine'), stillSore = () => stands('sore'); // tapped off again, so it is fine, or left pressed when you went back to your plan
  /** You have told somebody on the plane that your knee hurts? Then it is pressed already when you get here. What you have tapped yourself stays as it is.
   *  And when the plan is older than that, nobody has begun it, and it is hard on your knee, the sheet asks once more. After chest pain or fainting it does not show it, as long as those words count. */
  async function listen() {
    const yours = told(), key = heard().join(' / ');
    if (!key || pretending()) return;
    const t0 = performance.now(), again = read.has(key);
    if (!again) read.set(key, post('/api/plan', { hurts: true, where: c.where, minutes: c.minutes, ...yours }).then((r) => r.json()).then(({ easy, doctor }) => ({ easy: PARTS.filter((p) => easy.includes(p)), doctor })).catch(() => { read.delete(key); return { easy: [] }; })); // then it is read when the plan is written
    const { easy, doctor: danger } = await read.get(key), hurts = easy.filter((p) => !touched.has(p) && !off().includes(p)), more = hurts.filter((p) => !c.easy.includes(p)), had = entry?.plan.list, list = !editing && had;
    aches = easy;
    if (hurts.length && !again) state.calls.push({ what: 'Prism read what you had said, so what hurts was pressed already in your flight plan', ms: performance.now() - t0 });
    if (nth !== latest || !dialog.open || busy) return;
    if (danger && had && !begun(had) && !away) {
      ill = true; // it stays in the book, because sore muscles can sound like that, too
      draw();
      return;
    }
    if (list) {
      const hard = hurts.filter((p) => !list.easy?.includes(p) && !stillSore().includes(p) && list.moves.some(([id]) => MOVES[id].not.includes(p)));
      if (begun(list) || away || !hard.length) return;
      if (performance.now() - t0 > 50) leapt = performance.now();
      edit(hard);
      return;
    }
    if (!more.length) return;
    if (performance.now() - t0 > 50) itself = { more, at: performance.now() };
    c.easy = PARTS.filter((p) => c.easy.includes(p) || more.includes(p));
    const held = document.activeElement, all = () => [...inside.querySelectorAll('.pick')], box = held?.closest('.pick'), at = all().indexOf(box), i = box ? [...box.children].indexOf(held) : 0;
    draw();
    (box ? all()[at]?.children[i] : held?.id ? $(held.id) : null)?.focus({ preventScroll: true });
  }
  /** What your fixed days go by: the hour they have, or the one of this workout. Without an hour nobody asks for the days. But if you have said them on a flight, they stand here all the same. */
  const whole = Boolean(everyWeek()) && everyWeek().h == null; // your days had no hour when you opened this, so you may also untap all of them and pick new ones
  function weeklyBy() {
    const w = every.length && everyWeek(), plan = own() ? picked() : entry.plan;
    return w ? { at: new Date().setHours(w.h ?? 12, w.m ?? 0, 0, 0), hour: w.h != null } : plan.hour && (!own() || days !== NOW) ? plan : whole ? { at: new Date().setHours(12, 0, 0, 0) } : null;
  }
  function everyWeekOn(d) {
    const by = weeklyBy();
    every = every.includes(d) ? every.filter((x) => x !== d) : [...every, d];
    goWeekly(every, by);
    changed();
  }

  /** Is anything in it more than it was? Not after two weeks without a workout, and then the words do not say so. In every language that part stands behind the first comma. */
  const grew = (old, moves) => moves.some(([id, , n]) => old.some((m) => m[0] === id && m[2] < n));
  const plainly = (key, grown) => (grown ? say(key) : say(key).replace(/,[^.\u0964]*/, ''));

  /** What you did the last time, on a day like the one that you have picked, with a little more of what you ticked. Beginners get better by doing the same again. */
  function sameAgain() {
    const list = workouts().findLast((w) => w.list?.done.length && (!kind || w.list.focus === kind))?.list, { at } = own() ? picked() : entry.plan;
    const moves = list && repeat(list.moves, { where: list.where, minutes: list.minutes, focus: list.focus, easy: c.easy, last: before(at) });
    return moves ? el('button', { type: 'button', className: 'same', id: 'f-same', onclick: () => { if (!slip()) write(list); } }, el('b', { textContent: plainly('plan_again', grew(list.moves, moves)) }), el('small', { textContent: `${[...(list.focus ? [say(`day_${list.focus}`)] : []), say(list.where), lasting({ moves })].join(', ')}: ${inShort({ moves })}` })) : '';
  }

  function questions() {
    turned();
    const mine = own(), next = [1, 2, 3, 4], kinds = daysAt(c.where, c.easy), by = weeklyBy();
    if (new Date().getHours() >= 5 && hoursOn(0).length) next.splice(0, 4, 0, 1, 2, 3); // before that the night still belongs to yesterday, and its tomorrow is today
    if (days !== NOW && !next.includes(days)) next.push(days);
    if (!kinds.includes(kind)) kind = '';
    return [
      el('p', { className: 'hand', textContent: say('plan_what') }),
      over && !entry && theOneAt(over) ? el('p', { className: 'links' }, el('button', { type: 'button', className: 'link', id: 'f-mine', textContent: `\u2713 ${say('plan_mine')}`, onclick: () => { entry = theOneAt(over); draw(); } })) : '',
      ...(mine ? [
        ...chips('when', [NOW, ...next], (d) => d === days, pickDay, (d) => (d === NOW ? say('now') : dayName(d ? theDay({ days: d }).at : Date.now(), pageLang(), innerWidth <= 430))),
        ...(days !== NOW ? chips('hours', hours(), (h) => h === oclock, (h) => { oclock = h === oclock && days ? null : h; moved(); }, (h) => hourOf(new Date().setHours(Math.floor(h), Math.round((h % 1) * 60), 0, 0)), 'when') : []),
        ...(days !== NOW ? [otherHour()] : []),
        editing && entry?.plan.list ? el('p', { className: 'links' }, el('button', { type: 'button', className: 'link', id: 'f-keep', textContent: `\u2190 ${say('plan_mine')}`, onclick: keepIt })) : '', // only another day, and the same plan
      ] : [el('p', { className: 'links' }, el('b', { textContent: onThatDay(entry.plan) }), el('button', { type: 'button', className: 'link', id: 'f-day', textContent: say('plan_edit'), onclick: () => edit() }))]),
      ...(by ? chips('weekly', WEEKDAYS, (d) => every.includes(d), everyWeekOn, nameOfDay, '', every.length && by.hour ? `, ${clock(by.at)}` : '') : []),
      sameAgain(),
      ...chips('kind', ['', ...kinds], (k) => k === kind, (k) => { kind = k; }, (k) => say(`day_${k || 'all'}`)),
      ...chips('where', PLACES, (p) => p === c.where, (p) => { c.where = p; }, say),
      ...chips('length', LENGTHS, (m) => m === c.minutes, (m) => { c.minutes = m; }, (a) => say('min', { a })),
      ...chips('hurts', PARTS, (p) => c.easy.includes(p), (p) => { touched.add(p); if (itself?.more.includes(p) && performance.now() - itself.at < 600) return; /* your finger was on its way already, and it means yes */ c.easy = PARTS.filter((x) => (x === p ? !c.easy.includes(p) : c.easy.includes(x))); }, say),
    ];
  }

  /** The agent needs a few seconds, and meanwhile you can watch it write. */
  function waiting(same) {
    const lines = [58, 74, 46, 66].map((w) => { const li = el('li', { className: 'scribble' }, drawnBox('')); li.style.setProperty('--w', `${w}%`); li.append(el('i')); return li; });
    const p = el('p', { className: 'hand', role: 'status', textContent: say(same ? 'plan_again' : 'plan_wait') });
    return [p, picture('march', 0, { play: 0, forever: true, seen: () => {} }), el('ol', { className: 'moves', ariaHidden: 'true' }, ...lines)];
  }

  /** Chest pain, or somebody has fainted: no list of moves today, and no way around it. */
  const doctor = () => [el('p', { className: 'hand', role: 'status', innerHTML: say('plan_doctor').replace('112', '<a href="tel:112">112</a>') })];

  /** How heavy? You know that better than any list. It stays in your browser, and the next time it stands there again. */
  function weight(id, was) {
    const input = el('input', { type: 'text', inputMode: 'decimal', maxLength: 9, value: entry.plan.list.kg?.[id] ?? '', placeholder: was ?? '' });
    const keep = (whole) => {
      again();
      const before = begun(entry.plan.list), { [id]: old, ...kg } = entry.plan.list.kg || {}, n = Number(/^[^\d-]*(\d+(?:[.,]\d+)?)/.exec(input.value)?.[1].replace(',', '.')); // "20 kg" is a weight, too
      if (n > 0 && n < 500) kg[id] = n;
      if (whole) input.value = kg[id] ?? '';
      save({ ...entry.plan.list, kg }, entry.plan);
      if (begun(entry.plan.list) !== before) inside.querySelector('.links').replaceWith(onwards());
    };
    input.oninput = () => keep(); // with every digit, because a phone is put away in the middle of it
    input.onchange = () => keep(true);
    return el('label', {}, `${say('plan_kg')} `, input, ' kg');
  }

  /** Whoever sits next to you shows you every move, once when you get to see it, one after the other in the beginning, and the next one again after every tick. The words next to it say the same, so nobody has to see it. */
  function picture(id, i, more = {}) {
    const c = el('canvas', { className: 'fig' });
    c.setAttribute('aria-hidden', 'true');
    import('./figures.js').then((f) => f.show(c, id, state.who, { calm: still, play: !shown.has(id) && (shown.size ? 0 : i * 350), seen: () => shown.add(id), ...more })).catch(() => c.remove());
    return c;
  }

  /** Down into the seat, straight from the workout. */
  const cool = () => { dialog.close(); dialog.dispatchEvent(new Event('cool')); };
  /** What comes after the list. Nothing on it is ticked yet? Then it may become another one. From the first tick or the first weight on it is what you have done, and that stays in the book. */
  function onwards() {
    const link = (key, id, onclick) => el('button', { type: 'button', className: 'link', id, textContent: say(key), onclick });
    const enough = !finished(entry) && did(entry).length > 0 && sameEvening(entry.plan.at) && el('button', { type: 'button', className: 'go', id: 'f-enough', textContent: say('plan_cool', { a: nameOf(state.who).split(' ')[0] }), onclick: cool }); // not everything, but that was it for today
    return el('p', { className: 'links' }, ...(enough ? [enough] : []), ...(begun(entry.plan.list) || finished(entry) ? [link('plan_next', 'f-next', another)] : [link('plan_new', 'f-new', () => write(undefined, entry.plan.list.moves)), link('plan_edit', 'f-edit', () => edit())]));
  }

  /** Nothing was ever ticked before this one? Then somebody has to say what the numbers mean, and what to do at a machine that you have never sat at: each of them once, where you need it first. */
  function tips(moves) {
    const sets = moves.find(([id, rounds]) => rounds > 1 && MOVES[id].unit === 'x'), machine = moves.find(([id]) => MOVES[id].seat);
    return (m) => [m === sets && say('plan_sets', { a: m[1], b: m[2] }), m === machine && say('plan_first')].filter(Boolean).map((textContent) => el('p', { className: 'tip', textContent }));
  }

  function written() {
    const { plan } = entry, { list } = plan, done = new Set(did(entry)), hurts = PARTS.filter((p) => list.easy?.includes?.(p)), last = lastTime(plan.at), help = Object.keys(last).length ? () => [] : tips(list.moves);
    const row = (m, i) => {
      const [id] = m, [name, how] = moveWords(id);
      const b = el('button', { type: 'button', className: 'mark', onclick: () => tickOff(id) }, drawnBox(done.has(id) ? 'yes' : ''), el('b', { textContent: name }), el('span', { textContent: amount(m) }));
      b.setAttribute('aria-pressed', done.has(id));
      const was = !['warm', 'calm'].includes(MOVES[id].for) && last[id];
      const more = [MOVES[id].kg && weight(id, was?.kg ?? list.was?.[id]), was && el('span', { textContent: say('last_time', { a: `${amount(was.move)}${was.kg ? `, ${was.kg} kg` : ''}` }) })].filter(Boolean);
      return el('li', { className: done.has(id) ? 'ticked' : '' }, b, picture(id, i), el('p', { className: 'hand', textContent: how }), ...help(m), more.length ? el('p', { className: 'was' }, ...more) : '');
    };
    const all = list.moves.every(([id]) => done.has(id));
    return [
      brought === plan.at && !desk ? el('p', { className: 'hand', role: 'status', textContent: say('carry_here') }) : '',
      el('p', {}, `${onThatDay(plan)}${stop()} ${[...(list.focus ? [say(`day_${list.focus}`), say(list.where).toLowerCase()] : [say(list.where)]), lasting(list)].join(', ')}${stop()}`),
      isWeekly(plan) ? el('p', { className: 'tiny', id: 'f-week', textContent: fixedDays() }) : '',
      list.why && (list.spoken ?? state.tongue ?? '') === (state.tongue || '') ? el('p', { className: 'hand', textContent: list.why }) : '', // one sentence, in the language that you had picked by then
      DAYS.includes(list.spent) ? el('p', { className: 'tiny', id: 'f-spent', textContent: `${say('last_time', { a: say(`day_${list.spent}`).toLowerCase() })}${stop()} ${say('plan_easy')}` }) : '',
      hurts.length ? el('p', { className: 'tiny', id: 'f-spared', textContent: say('plan_spared', { a: hurts.map((p) => say(p).toLowerCase()).join(', ') }) }) : '',
      el('ol', { className: 'moves' }, ...list.moves.map(row)),
      all ? el('p', { className: 'hand done', role: 'status', textContent: say('plan_done') }) : '',
      onwards(),
      el('p', { className: 'fine', textContent: `${list.by ? say('plan_by', { a: Object.keys(MOVES).length }) : (list.same ? plainly('plan_same', list.more) : state.bare.includes('agent') ? 'There is no agent in this copy of the app, so this plan comes from our list by a simple rule.' : say('plan_late'))} ${say('plan_stop')}` }),
    ];
  }

  /** You were there. Was it going to be on another day, or hours later? Then it was today, and the day it had is free again. day: that one, until it is over, because one tick may have been too many. */
  function wasToday() {
    const { at, hour, list } = entry.plan;
    if (at <= Date.now() || (sameEvening(at) && !(hour && at - Date.now() > 3 * 36e5))) return; // hours before the time is the same as on another day
    const to = { at: Math.floor(Date.now() / 6e4) * 6e4, hour: true };
    keepList({ ...list, day: { at, hour } }, entry.plan, state.who);
    moveList(at, to, true);
    fillWeek(state.who);
    entry = theOneAt(to.at);
  }
  /** Then it is still ahead of you, on the day that it had. */
  function notYet() {
    const { at, list: { day, ...list } } = entry.plan;
    moveList(at, day, true);
    entry = theOneAt(day.at);
    keepList(list, { ...entry.plan, went: undefined }, state.who);
    entry = theOneAt(day.at);
  }

  /** This one is done, all of it or as far as you came, so on to the next. A day in between is a good idea. */
  function another() {
    if (!finished(entry)) { again(); wasToday(); save(entry.plan.list, { ...entry.plan, went: true }); }
    fillWeek(state.who);
    const to = theNext(), then = Math.max(0, daysUntil(entry.plan.at)); // whoever wants to see how this works ticks off tomorrow's already today
    entry = to && !finished(to) ? to : undefined; // or the one that you have already told somebody about
    [days, oclock, editing, kind] = [Math.min(3, then + 2), null, false, named()];
    draw();
    inside.scrollTop = 0;
    if (!entry?.plan.list) listen();
  }

  /** The whole plan as a square for the camera of your phone. */
  function leaving() {
    const link = linkTo(entry.plan, home()), sheet = el('canvas', { id: 'f-square', role: 'img', ariaLabel: say('carry') });
    import('./square.js').then(({ square }) => {
      const dark = square(link), n = dark.length + 8, one = Math.max(4, Math.floor(270 / n)) * Math.min(2, Math.ceil(devicePixelRatio || 1)), x = sheet.getContext('2d'); // four empty ones on every side belong to it
      sheet.width = sheet.height = n * one;
      sheet.style.width = `${sheet.width / Math.min(2, Math.ceil(devicePixelRatio || 1))}px`;
      x.fillStyle = '#fffaf0'; x.fillRect(0, 0, sheet.width, sheet.width); x.fillStyle = '#15120d';
      dark.forEach((row, b) => row.forEach((on, a) => on && x.fillRect((a + 4) * one, (b + 4) * one, one, one)));
    }).catch(() => sheet.remove());
    const copy = el('button', { type: 'button', className: 'link', id: 'f-copy', textContent: say('carry_copy'), onclick: () => navigator.clipboard?.writeText(link).then(() => { copy.textContent = `\u2713 ${say('carry_copy')}`; }, () => {}) });
    return [el('p', { className: 'hand', textContent: say('carry_how') }), sheet, el('p', { className: 'links' }, copy)];
  }

  /** The one button that this sheet is about. It stands next to "Close", so that it is there however small the screen is. */
  function todo() {
    if (busy || ill) return '';
    if (!entry?.plan.list || editing) return el('button', { type: 'button', className: 'go', id: 'f-go', textContent: say('plan_go'), onclick: () => { if (!slip()) write(); } });
    const { moves } = entry.plan.list, done = did(entry), turn = (to) => () => { away = to; draw(); inside.scrollTop = 0; $('f-do').firstChild.focus({ preventScroll: true }); };
    if (away) return el('button', { type: 'button', className: 'go', id: 'f-back', textContent: say('plan_mine'), onclick: turn(false) });
    if (desk && !done.length && !pretending()) return el('button', { type: 'button', className: 'go', id: 'f-carry', textContent: say('carry'), onclick: turn(true) });
    return moves.every(([id]) => done.includes(id)) ? el('button', { type: 'button', className: 'go', id: 'f-cool', textContent: say('plan_cool', { a: nameOf(state.who).split(' ')[0] }), onclick: cool }) : '';
  }

  /** Does it go on below the edge? Then it fades out there, so that nobody takes the third exercise for the last one. */
  const goesOn = () => inside.classList.toggle('more', inside.scrollHeight - inside.clientHeight - inside.scrollTop > 8);
  inside.onscroll = goesOn;

  function draw(more) {
    inside.lang = pageLang();
    const fresh = [el('h2', { className: 'hand', textContent: say('plan') }), ...[busy ? waiting(busy !== true) : ill ? doctor() : entry?.plan.list && !editing ? (away ? leaving() : written()) : questions()].flat(), ...(more ? [el('p', { className: 'hand', role: 'status', textContent: more })] : [])];
    const typing = inside.querySelector('.other:focus-within'), i = typing ? fresh.findIndex((n) => n.className === 'other') : -1; // whoever is in the middle of an hour keeps the box they are typing in
    if (i < 0) inside.replaceChildren(...fresh);
    else { for (const n of [...inside.childNodes]) if (n !== typing) n.remove(); typing.before(...fresh.slice(0, i)); typing.after(...fresh.slice(i + 1)); }
    $('f-do').lang = pageLang();
    $('f-do').replaceChildren(todo());
    if (more) inside.scrollTop = inside.scrollHeight;
    goesOn();
  }

  /** The same plan may lie open twice, and the other one has a tick that this one does not know. */
  const again = () => { const now = theOneAt(entry.plan.at); if (now?.plan.list) entry = now; };

  function tickOff(id) {
    again();
    const full = finished(entry) && entry.plan.list.done.length > 0; // you have ticked all of them yourself
    if (full && entry.plan.list.day?.at > Date.now()) notYet();
    const had = did(entry), done = had.includes(id) ? had.filter((x) => x !== id) : [...had, id];
    const all = entry.plan.list.moves.every(([m]) => done.includes(m)), next = entry.plan.list.moves.find(([m]) => !done.includes(m));
    if (next && done.includes(id)) shown.delete(next[0]);
    if (all && !entry.plan.list.counted) count('plan-done');
    if (all) wasToday();
    const { list } = entry.plan;
    save({ ...list, done, own: true, last: Date.now(), counted: list.counted || all || undefined }, all && sameEvening(entry.plan.at) ? { ...entry.plan, went: true } : full ? { ...entry.plan, went: undefined } : entry.plan); // or one tick was too many
    draw();
    inside.querySelectorAll('.moves button')[list.moves.findIndex(([m]) => m === id)]?.focus({ preventScroll: true });
    if (all) inside.querySelector('.done').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  }

  function save(list, plan) {
    keepList(list, plan, state.who);
    entry = theOneAt(plan.at) || theNext();
    changed();
    if (!dialog.open) dialog.dispatchEvent(new Event('close')); // you did not wait for it, and the ticket has to know as well
  }

  const show = () => { if (!dialog.open) dialog.showModal(); goesOn(); };
  /** same: the list that you want once more, and then no agent is asked. But whatever hurts by now counts all the same. seen: the moves in front of you, when you want another plan than this one. */
  async function write(same, seen) {
    if (busy) return;
    entry ||= { plan: picked() };
    let { easy } = c;
    if (seen) { // another one instead of this one: for the same place and the same time, and easy on whatever this one is easy on. But what you have only said is not remembered like something that you have tapped
      const { list } = entry.plan;
      Object.assign(c, { where: list.where, minutes: list.minutes });
      easy = PARTS.filter((p) => c.easy.includes(p) || ((list.easy?.includes(p) || stillSore().includes(p)) && !touched.has(p)));
    }
    busy = same || true;
    if (same) { Object.assign(c, { where: same.where, minutes: same.minutes }); kind = same.focus || ''; }
    shown.clear();
    editing = false;
    remember(c);
    draw();
    under = () => { draw(); show(); };
    const { plan } = entry, yours = told(), fine = PARTS.filter((p) => !easy.includes(p) && (touched.has(p) || off().includes(p))); // you have tapped it off again, so it is fine, whatever you had said
    const t0 = performance.now(), last = same ? '' : spentOn(plan.at), spent = last !== kind && last;
    let j = {}, ok = false;
    try {
      const r = await post('/api/plan', { when: dayAndHour(plan), where: c.where, minutes: c.minutes, easy, ...(fine.length && { fine }), focus: kind, ...(spent && { spent }), ...yours, last: before(plan.at), again: same?.moves, seen, tongue: state.tongue }, { signal: AbortSignal.timeout(40_000) });
      j = await r.json();
      ok = r.ok;
    } catch {}
    busy = false;
    under = null;
    if (j.mood === 'distress') { dialog.close(); stopEverything(yours.said); return; }
    if (ok && j.moves) {
      state.calls.push(j.same ? { what: 'Your last flight plan once more, with a little more of what you had ticked. That is a rule of ours, and no agent was asked', ms: performance.now() - t0 } : { what: j.by ? 'An agent in Sarvam Cowork wrote your flight plan' : 'The agent for your flight plan did not answer, so it is the plain one from the list', ms: j.by ? performance.now() - t0 : 0 });
      if (j.by || j.same) count(j.same ? 'plan-again' : 'plan');
      save({ where: c.where, minutes: c.minutes, ...(kind && { focus: kind }), ...(spent && { spent }), easy: j.easy || easy, ...(fine.length && { fine, knew: heard().map(mark) }), moves: j.moves, ...(j.why && { why: j.why, spoken: state.tongue || '' }), ...(j.by && { by: j.by }), ...(j.same && { same: true, more: grew(same.moves, j.moves) }), done: [] }, plan);
      draw();
      return;
    }
    ill = Boolean(ok && j.doctor);
    if (ill && plan.list) save(undefined, plan); // the old one is not a good idea any more
    else if (!entry.at) entry = undefined; // nothing was written, so there is no such workout yet
    draw(ill ? '' : say(ok && j.rest ? 'plan_rest' : 'plan_off'));
  }

  if (over) another(); else draw();
  show();
  if (!over) listen();
}
