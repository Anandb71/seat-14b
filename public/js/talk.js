// The question, your answer, and what comes back. Also the one place where the story stops for real life.
import { inTrouble } from './care.js';
import { forget } from './log.js';
import { Mic, toBase64 } from './mic.js';
import { pastWith } from './ticket.js';
import { $, now, post, show, state, view } from './state.js';

export function ask(open) {
  $('ask').hidden = !open;
  document.body.classList.toggle('asking', open);
  if (!open) { state.mic?.cancel(); return; }
  $('hint').hidden = true;
  const who = state.tonight;
  const q = who.lines.ask;
  const small = (en) => { const s = document.createElement('small'); s.lang = 'en'; s.textContent = en; return s; };
  $('ask-q').lang = who.lang;
  $('ask-q').replaceChildren(q.text, ...(q.en ? [small(q.en)] : []));
  $('live').textContent = `${who.name} asks: ${q.en || q.text} You can answer, or just keep breathing.`;
  $('slips').replaceChildren(...who.replies.map((r) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.lang = who.lang;
    b.textContent = r.text;
    if (r.en) b.append(small(r.en));
    b.onclick = () => {
      if (state.director?.stage !== 'asking') return;
      state.said = r;
      state.director.answer({ line: r.id }, now());
      b.blur();
    };
    return b;
  }));
  $('said').value = '';
  $('said').placeholder = 'or type it';
  $('b-mic').hidden = !Mic.ok();
}

/** Have a line that our server wrote spoken by the voice model. */
async function perform(line, as) {
  const v = await post('/api/voice', { who: state.who, as, text: line.text, sig: line.sig });
  if (!v.ok) throw new Error('no voice');
  const buffer = await state.cabin.decode(await v.arrayBuffer());
  return { text: line.text, en: line.en, buffer, seconds: buffer.duration };
}

/** Something typed or spoken. The passenger says "hmm" at once, and the real answer lands on a later breath out. */
export async function tell(words) {
  if (inTrouble(words)) return stopEverything(); // before anything is sent, so it works with no network at all
  const d = state.director;
  if (d?.stage !== 'asking') return;
  // until someone has judged what you said, the only safe answer is that the engine is loud
  const reply = (state.reply = { fallback: 'what', ready: false });
  d.answer(reply, now());
  const t0 = performance.now();
  try {
    const r = await post('/api/reply', { who: state.who, flight: state.n, said: words });
    const j = await r.json();
    if (j.mood === 'distress') return stopEverything(); // even if they have just left the seat
    if (d !== state.director) return;
    if (!r.ok) throw new Error(j.error);
    state.calls.push({ what: 'Sarvam Prism judged it while Sarvam 105B wrote the reply', ms: performance.now() - t0, note: j });
    if (j.mood === 'ok' || j.mood === 'alarm') state.said = { text: words }; // insults and noise do not belong on a boarding pass
    if (j.mood !== 'ok') {
      reply.line = j.mood; // rude, alarm or what: there is a recorded answer for each
      d.soothed(j.mood === 'what' ? 0 : -1, now());
      return;
    }
    reply.fallback = 'honest';
    d.soothed(j.feel?.soothing ?? 0, now());
    if (!j.answer) { reply.line = 'honest'; return; }
    const t1 = performance.now();
    if (j.later) perform(j.later, 'later').then((l) => {
      reply.callback = l;
      state.calls.push({ what: 'The same for the line they mumble as they fall asleep', ms: performance.now() - t1 });
    }).catch(() => {});
    Object.assign(reply, await perform(j.answer, 'answer'), { ready: true });
    state.calls.push({ what: 'Sarvam text to speech performed the new line', ms: performance.now() - t1 });
  } catch (e) {
    if (d !== state.director) return;
    reply.line = reply.fallback;
    state.calls.push({ what: 'No live answer this time, so a recorded one was used', ms: performance.now() - t0, note: String(e.message || e) });
  }
}

/** On a later flight, ask for one line about what you said last time. It has about a minute to arrive. */
export async function recall(d, f) {
  const said = pastWith(f.id).filter((x) => x.said).at(-1)?.said;
  if (f.n === 1 || !said) return;
  const t0 = performance.now();
  try {
    const r = await post('/api/reply', { who: f.id, flight: f.n, said, again: true });
    const j = await r.json();
    if (d !== state.director) return;
    if (j.mood === 'distress') { forget(said); return stopEverything(); }
    if (!r.ok) throw new Error(j.error);
    if (!j.answer) { state.calls.push({ what: 'Your last answer was read again, but the line about it was not good enough to say', ms: performance.now() - t0, note: j }); return; }
    d.memory = await perform(j.answer, 'answer');
    state.calls.push({ what: 'Remembering your last flight: Prism, Sarvam 105B and the voice', ms: performance.now() - t0, note: j });
  } catch (e) { // the recorded line covers for it
    if (d === state.director) state.calls.push({ what: 'They could not remember it live this time, so a recorded line was used', ms: performance.now() - t0, note: String(e.message || e) });
  }
}

const sorry = (text) => { $('said').placeholder = $('live').textContent = text; };

export async function speakUp() {
  const b = $('b-mic');
  if (state.mic) { state.mic.stop(); return; }
  const d = state.director;
  const mic = (state.mic = new Mic());
  let waiting;
  try {
    b.classList.add('on');
    b.textContent = $('live').textContent = 'Listening';
    waiting = setInterval(() => { d.quietSince = now(); d.askedAt = now(); }, 500); // the question stays open while you talk
    const blob = await mic.listen();
    b.textContent = 'One moment';
    if (!blob || state.director !== d || d.stage !== 'asking') return;
    const t0 = performance.now();
    const r = await post('/api/hear', { who: state.who, mime: blob.type, audio: await toBase64(blob) });
    const j = await r.json();
    if (inTrouble(j.text)) return stopEverything();
    if (state.director !== d || d.stage !== 'asking') return;
    if (!r.ok) throw new Error(j.error);
    state.calls.push({ what: 'Saaras v4 wrote down what you said', ms: performance.now() - t0, note: { heard: j.text, lang: j.lang } });
    if (j.text) await tell(j.text);
    else sorry('the engine was too loud, try typing it');
  } catch (e) {
    sorry(e?.name === 'NotAllowedError' || e?.name === 'NotFoundError' ? 'no microphone here, but you can type' : 'that did not get through, try typing it');
  } finally {
    clearInterval(waiting);
    if (state.mic === mic) state.mic = null;
    b.classList.remove('on');
    b.textContent = 'Speak';
  }
}

/** Get off the plane at once: no sound, no late answers, no microphone. */
export function clearCabin() {
  state.flightNo++;
  ask(false);
  state.mic?.cancel();
  const c = state.cabin;
  c?.quiet();
  c?.end(0.8);
  setTimeout(() => { if (state.cabin === c && state.screen !== 'flight') c?.ctx.suspend(); }, 1600);
  state.director = null;
  $('caption').hidden = $('hint').hidden = true;
  Object.assign(view, { sleep: 0, dawn: 0, sign: true });
}

export function stopEverything() {
  clearCabin();
  state.said = state.answered = state.reply = null; // never kept, never repeated
  view.shake = 0;
  view.fear = state.nerves = 0.1;
  show('ticket');
  $('help').showModal();
  $('h-title').focus();
  state.helpAt = performance.now();
}
