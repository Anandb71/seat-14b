// Decides what the passenger says, and when. The one rule: they only speak on your breath out.
//
// Pure logic, no audio and no DOM, so the whole flight can be played in a unit test. The director is told
// what happened (press, release, tick, reply) and answers through the `on` callbacks.

import { Breath, Descent, pace, CALM, GUIDE, LONGEST_IN } from './breath.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// What a calm breath takes away, breath by breath. Each of the first ones already has to show, or nobody knows that it was them.
const DROPS = [13, 13, 12, 10, 10, 10, 10, 14, 18, 15, 14];

export const START_FEAR = 90;
export const SLEEPY = 40; // above this nobody mumbles, and nobody falls asleep
export const PATIENCE = 5; // seconds before a breath out is taken as "I would rather not say"

const UNHURRIED = 6.5; // seconds from one line to the next, however fast you still breathe
const STILL_FAST = 5; // seconds for a breath. Quicker than that, and the story has its own pace after a workout
const FIRST_MINUTE = 60; // seconds after a workout, until somebody who is as fast as before hears about it
const PANTING = 3.4; // seconds. Two breaths in a row that are shorter, and somebody is out of breath, whatever they pressed on the ticket
const STILL = 8; // seconds without a finger moving while a question is open. That is an answer too
const STAYS = 22; // seconds that a question is there at least. The story goes on before that, but somebody who wants to say something may still be looking for the words
const LAP = 2; // seconds. A question took your hands off the screen. Once everything is said about it the story goes on, and nobody has to start it again
const PAUSE = 9; // the same anywhere else in the story. Before that you may only be breathing out slowly
const ROUGH = 78; // no bump makes anybody more frightened than this
const SECOND = /^(ask2|next)$/;
const ASKS = /^(ask2?|did|next)$/;
const TURN = /^(ask2?|did|next|memory|last)$/; // before these the last question is over
/** Somebody has told them about your workout before they had met you. They bring it up once they have found their breath, and before they ask anything else. */
export const atTheGate = (plan, heard) => { const rest = plan.filter((l) => l !== 'memory'), i = Math.min(1, rest.indexOf('ask')); return heard && i >= 0 ? [...rest.slice(0, i), 'memory', ...rest.slice(i)] : plan; };

/** On your first evening with somebody they ask one thing only, and early, and the plane shakes only in the beginning. After a minute most people have seen how it works, and by then somebody has to have asked them when they go next. */
export const onlyOne = (plan) => { const rest = plan.filter((l) => !/^(ask2?|answer2?|bump)$/.test(l)); return [...rest.slice(0, 2), 'ask', 'answer', ...rest.slice(2)]; };

/** The two questions belong together: what they ask first, how good that felt, and when you go next. After that nobody wants to know anything any more, and there is only the story and your breath. */
const inOneGo = (plan) => {
  const did = plan.indexOf('did'), early = plan.indexOf('memory') === 1 ? 2 : 1;
  if (plan[0] === 'first' && did > early) plan = [...plan.slice(0, early), 'did', 'answer', ...plan.slice(early, did), ...plan.slice(did + 2)]; // on a later evening whoever comes straight from the gym is asked about that at once
  const from = plan.findIndex((l, i) => l === 'answer' && plan.includes('next', i)), next = plan.indexOf('next');
  if (from < 0) return plan;
  const talk = [...(plan.indexOf('relief') > from && plan.indexOf('relief') < next ? ['relief'] : []), ...plan.slice(next, next + 2)];
  const rest = plan.filter((l, i) => i <= from || !(talk.includes(l) && (l === 'relief' || i === next || i === next + 1)));
  return [...rest.slice(0, from + 1), ...talk, ...rest.slice(from + 1)];
};
// For the map in front of you, in seconds: the hello, one part of the story at a slow breath and straight from a workout, and from the last whisper to the ground
const [HELLO, PART, QUICK, DOWN] = [10, 8, 9.5, 14];
const THUMB = 2; // seconds. You have just let go of the screen and are about to tap an answer, so nobody says yet that silence is fine

export const RUNGS = ['hush', 'plain', 'shaky'];

// Half a minute: one sentence, said again on every breath out until it is a whisper. Three calm breaths are enough.
const SHORT = [44, 26, 20, 14, 12];
const SHORT_MOST = 6; // for somebody who is on the way there
const SHORT_ENOUGH = 4; // for everybody else, because half a minute was promised

export function moodFor(fear) {
  if (fear >= 50) return 'shaky';
  if (fear >= 37) return 'plain';
  return 'hush';
}

export class Director {
  /**
   * @param {object} o
   * @param {object} o.lines   tonight's lines, from flight() in cast.js
   * @param {string[]} o.plan  one entry per breath out: line names, plus 'answer', 'answer2' and 'last'.
   * @param {string} [o.jolt]  the plane also shakes on the breath in before this line
   * @param {(clip:string)=>number} o.seconds  how long a clip lasts
   * @param {object} o.on      say(clip, meta), hint(name), ask(open), bump(), stage(name)
   * @param {number} [o.fear]
   * @param {boolean} [o.listen]  breathe along without pressing anything
   * @param {number} [o.long]     stay in the air this many seconds, breathing next to someone asleep
   * @param {boolean} [o.talks]   can somebody write new answers right now? Then they ask you a second time, even if you said nothing the first time
   * @param {boolean} [o.short]   only three breaths. The plan is one line, again and again
   * @param {string[]} [o.hello]  what they say before you take over
   * @param {boolean} [o.winded]  you come straight from a workout, so your breath may start fast and get slower step by step
   * @param {boolean} [o.did]     and then they ask what you did today, instead of the first question
   * @param {boolean} [o.goes]    they ask when you go again, instead of the second one: after a workout, and when the one you had told them about is over
   * @param {boolean} [o.soon]    say at once how it works, because half of the screen would be empty without it
   * @param {object} [o.belly]    the phone lies on your belly and feels you breathe: { still(), begin(), learn(asked) }, see belly.js
   */
  constructor({ lines, plan, jolt = null, seconds, on, fear = START_FEAR, listen = false, long = 0, short = false, talks = true, belly = null, winded = false, did = false, goes = did, soon = false, hello = ['open', 'pride', 'copy'] }) {
    this.lines = lines;
    this.only = !plan.includes('ask2'); // one question tonight, see onlyOne
    this.plan = short ? Array(SHORT_MOST).fill(plan.find((l) => lines[l]?.moods)) : inOneGo(plan.map((l) => (did && l === 'ask' ? 'did' : goes && l === (this.only ? 'ask' : 'ask2') ? 'next' : l)));
    this.jolts = new Set([jolt, 'bump'].filter(Boolean)); // before which lines it still has to shake
    this.short = short;
    this.winded = winded; // also when nobody said so, but the first two breaths did
    this.worked = winded; // only when you said so
    this.goes = goes;
    this.soon = soon;
    this.hello = hello;
    this.scale = fear / START_FEAR; // later flights start calmer, so every step is smaller
    this.seconds = seconds;
    this.on = on;
    this.descent = winded ? new Descent() : null;
    this.breath = new Breath(winded ? this.descent.guide : GUIDE);
    this.fear = fear;
    this.floor = 0;
    this.stage = 'boarding';
    this.step = 0;
    this.queue = [];
    this.talkingUntil = 0;
    this.lastClip = null;
    this.rushed = 0;
    this.quick = 0;
    this.helped = true;
    this.nags = 0;
    this.nagStep = -9;
    this.extra = 0; // breaths while we wait for them to be calm enough for their last words
    this.after = 0; // quiet breaths after those
    this.auto = listen;
    this.chose = listen; // asked to just listen, so one stray tap should not leave them alone
    this.long = long;
    this.listened = listen;
    this.belly = belly;
    this.led = 0; // breaths that the crew has led
    this.asked = []; // when you were asked to breathe in and out
    this.soft = this.tried = !!belly; // your eyes are closed, so nobody wakes you up at the end
    this.history = [{ t: 0, fear }];
    this.spoken = []; // which take of each story line you heard
    this.pressed = false;
    this.presses = 0;
    this.took = 0; // breaths that you began and let go of yourself, also the last one, of which nobody can know how long it was
    this.reply = null;
    this.round = 1; // they ask you something twice
    this.turns = 0; // how often they have done so
    this.noticed = null; // a line about how you breathe, written while you said nothing
    this.saw = null; // the same one, once they have said it
    this.wondered = false; // one of the two was about something you had told them on an earlier flight
    this.question = did ? 'did' : 'ask'; // which one is open, or was the last one: 'ask', 'ask2', 'did', 'next', or 'memory' when they wonder how something went
    this.first = null; // your first answer, once the second question is on its way
    this.urged = null; // their answer to an excuse. It asks once more, see eager in lib/reply.js
    this.hummed = false; // they have said "hmm" while they waited for your second answer
    this.talks = talks;
    this.recalling = false; // a live line about your last flight is being written
    this.waited = 0;
    this.open = false; // the question is on the screen. The story does not stop for it
    this.told = false; // you have said when you go again before they could ask
    this.following = null; // when is your next workout, asked in words that follow from your first answer. It may come too late, and then they ask it as always
    this.nextLine = null; // that line, once they have asked it
    this.leaving = false; // they have said that silence is fine, so the story goes on, and the question may go in a while
    this.touched = -9; // when somebody last typed, spoke or moved over it
    this.lap = false; // where your hands are since the last question
    this.outs = 0; // breaths out
    this.mile = { step: 0, outs: 0 }; // where the story was when it last went on, and when that was
    this.clock = Infinity;
    this.flown = 0;
    this.t = 0;
  }

  begin(t) {
    this.t0 = t;
    this.t = t;
    this.set('intro');
    let at = t + 1.1;
    for (const clip of this.short ? ['open', 'copy'] : this.belly ? ['open', 'pride'] : this.hello) {
      this.queue.push({ at, clip });
      at += this.seconds(clip) + 0.75;
      if (clip === 'open' && !this.belly) this.hintAt = this.soon ? t + 0.4 : at; // the one instruction comes early, while they are still talking
    }
    if (this.belly) {
      this.on.hint?.('belly');
      this.chose = true; // until the phone can feel you, you only follow
      for (const clip of ['lie', 'put', 'close', 'copy']) {
        this.queue.push({ at, clip });
        at += this.seconds(clip) + (clip === 'put' ? 1.8 : 0.7);
      }
    }
    this.introEnds = at;
    this.quietSince = at;
  }

  set(stage) {
    this.stage = stage;
    this.on.stage?.(stage);
  }

  talking(t) {
    return t < this.talkingUntil;
  }

  clipFor(line) {
    const l = this.lines[line];
    if (!l) return line;
    return l.moods ? `${l.clip}.${this.voice()}` : l.clip;
  }

  /** A fright can take the voice up at once, but it comes down one step at a time. Nobody goes from shaking to whispering. */
  voice() {
    this.rung = Math.max(RUNGS.indexOf(moodFor(this.fear)), (this.rung ?? 2) - 1);
    return RUNGS[this.rung];
  }

  speak(line, t, meta = {}) {
    const clip = this.clipFor(line);
    this.lastClip = clip;
    const secs = meta.seconds ?? this.seconds(clip);
    this.saidAt = t;
    this.talkingUntil = t + secs;
    if (this.lines[line]?.moods) this.spoken.push({ line, clip, mood: clip.split('.').pop() });
    this.on.say?.(clip, { line, ...meta, seconds: secs });
  }

  feel(delta, t) {
    this.fear = clamp(this.fear + delta, this.floor, 92);
    this.history.push({ t: t - this.t0, fear: this.fear });
  }

  press(t, byHand = true) {
    this.t = t;
    if (byHand) {
      this.auto = this.lap = false;
      this.presses++;
      if (!this.pressed) { this.pressed = true; this.on.hint?.('pressed'); }
    }
    this.quietSince = t;
    if (this.stage === 'intro') {
      // an eager breath skips the small talk, but never cuts a sentence. After a workout they still talk about that, only sooner. With
      // three breaths nothing is left to say, or the first breath out would be taken up by it and not count
      this.queue = this.queue.filter((q) => (this.short ? false : this.winded ? q.clip !== 'open' && q.clip !== 'pride' : q.clip === this.hello.at(-1) && q.at < t + 1.5));
      let at = Math.max(t + 0.4, this.talkingUntil + 0.5);
      if (this.winded) for (const q of this.queue) { Object.assign(q, { at: Math.min(q.at, at), out: true }); at = q.at + this.seconds(q.clip) + 0.75; }
      this.set('breathing');
    }
    if (this.open && t - this.breath.since > 9) this.breath.forget(); // they stopped to read, so that was not a breath
    if (this.leaving && !this.busy(t) && (t - this.askedAt > STAYS || TURN.test(this.plan[this.step]))) this.close(); // only now, and never when you let go: that is when your thumb is free to answer
    if (this.quietly()) {
      const c = this.breath.press(t, byHand);
      if (c && this.descend(c).kind === 'calm' && this.stage === 'resting') { this.feel(-8, t); if (this.fear <= 14) this.sleep(t); }
      return;
    }
    if (this.stage !== 'breathing') return;
    const cycle = this.breath.press(t, byHand);
    if (cycle) this.finish(cycle, t);
  }

  /** On a long flight, and with your eyes closed, you go on breathing next to someone who is already asleep. */
  quietly() {
    return (this.long > 0 || this.soft) && (this.stage === 'asleep' || this.stage === 'resting');
  }

  /** The phone lies on your belly, but which way does it tip when you breathe in? The crew leads two breaths to find out. */
  lead(t) {
    const b = this.breath;
    if (!this.led) {
      if (this.talking(t) || this.queue.length) return;
      this.waitedFrom ??= t;
      if (!this.belly.still() && t - this.waitedFrom < 15) return; // you are still looking for a good place
      this.belly.begin();
    } else if (b.phase === 'in') {
      if (t - b.since < GUIDE.in) return;
      this.asked.push([t, 'out']);
      this.release(t);
      this.speak(`out${this.led}`, t); // what the passenger wanted to say comes right after this
      return;
    } else {
      if (t - b.since < GUIDE.out || this.talking(t) || this.queue.length) return;
      if (this.led > 1 && this.belly.learn(this.asked) > 0.5) return this.follow(t);
      if (this.led > 2) return this.letGo(t);
    }
    this.asked.push([t, 'in']);
    this.press(t, false);
    this.speak(`in${++this.led}`, t);
  }

  /** From here on your real breath leads. */
  follow(t) {
    this.belly.found = true;
    this.chose = false;
    this.quietSince = t;
    this.speak('found', t);
  }

  /** The phone feels nothing, or you would rather hold the screen. */
  letGo(t, byHand = false) {
    this.belly = null;
    this.chose = this.auto = this.listened = !byHand;
    this.queue = this.queue.filter((q) => !this.lines[q.clip]?.crew);
    this.quietSince = t;
    if (byHand) { this.soft = false; this.breath.forget(); } // your eyes are open, and no finger is down yet
    this.on.hint?.(byHand ? 'how' : 'lost');
    if (!byHand) this.speak('lost', t);
  }

  /** Somebody who begins out of breath is met where they are, whichever button it was. */
  pant() {
    const two = this.breath.cycles;
    if (this.winded || this.belly || two.length !== 2 || !two.every((c) => c.byHand && c.in > 0.4 && c.total > 1 && c.total < (this.short ? 4 : PANTING))) return;
    this.winded = true;
    this.descent = new Descent();
    this.descent.add(two[0].total);
  }

  /** After a workout a breath is measured by the ones before it, and they can only get as calm as you do. */
  descend(cycle) {
    this.pant();
    if (!this.winded) return cycle;
    if (cycle.answered) { cycle.kind = 'calm'; return cycle; } // the next ones are not measured by a pause
    cycle.kind = this.descent.add(cycle.total);
    this.breath.guide = this.descent.guide;
    this.floor = 50 * (1 - this.descent.down);
    return cycle;
  }

  /** Long after the workout, and still as fast as in the beginning. */
  stuck() {
    return this.winded && this.t - this.t0 > FIRST_MINUTE && this.descent.down < 0.3;
  }

  /** Nobody breathes with them, so they manage a little by themselves, and no more. Whoever has breathed with them for a while, or talks to them, is somebody: they stay calm when you only listen to the rest. */
  alone() {
    return !this.chose && !this.reply && !this.first && this.breath.own().length < (this.short ? 1 : 3);
  }

  /** What a calm breath takes away at this point of the story, or one that is only half as slow. */
  worth(kind, alone) {
    let drop = this.extra || this.after ? 12 : ((this.short ? SHORT : DROPS)[this.step - 1] ?? 6) * this.scale;
    if (this.warm() && this.eased === this.step) drop *= 0.15; // many quick breaths between two lines are worth hardly more than one
    return kind === 'calm' ? drop : drop * (this.short && !alone ? 0.6 : 0.45);
  }

  /** What this breath out is about to take away. Whoever looks at them sees it while they let go, and not only at the next breath in. */
  giving(t) {
    const b = this.breath;
    if (this.stage !== 'breathing' || b.phase !== 'out' || b.inFor < 0.5) return 0;
    const alone = !b.byHand && this.alone();
    const enough = this.winded ? (this.descent.now ?? 0) * 0.85 : CALM; // from here on it counts as a calm one
    const done = clamp((t - b.since) / Math.max(1, enough - b.inFor), 0, 1);
    return clamp(this.worth(alone || this.stuck() ? 'middling' : 'calm', alone), 0, Math.max(0, this.fear - this.floor)) * done;
  }

  /** The plane drops a little, and the next line is about it. Never so far that all your breaths were for nothing. */
  jolt(line, t) {
    this.jolts.delete(line);
    if (line === 'bump' && this.fear > ROUGH) { this.step++; return; } // already frightened enough, so nothing happens and nobody talks about it
    this.feel(clamp(ROUGH - this.fear, 0, (line === 'bump' ? 16 : 8) * this.scale), t);
    this.on.bump?.();
  }

  /** A breath is complete. This is where fear moves. */
  finish(cycle, t) {
    let { kind } = this.descend(cycle);
    const alone = !cycle.byHand && this.alone();
    const stuck = this.stuck();
    if (alone || (stuck && kind === 'calm')) kind = 'middling';
    const drop = kind === 'rushed' ? 0 : this.worth(kind, alone);
    this.eased = this.step;
    this.helped = kind !== 'rushed' && !stuck && !(this.winded && !(this.descent.down > 0.02)); // as fast as they came in: nothing has worked yet
    this.quick = alone || kind === 'calm' ? 0 : this.quick + (kind === 'rushed' && this.breath.cycles.length > 1 ? 2 : 1); // two ordinary breaths, or one rushed one. The very first may be somebody trying out the button
    if (kind !== 'rushed') { this.feel(-drop, t); this.rushed = 0; }
    else if (++this.rushed > 1) this.feel(8, t);
    if (this.short) return;
    if (this.step >= this.plan.length) this.maybeSleep(t, kind);
    else if (this.plan[this.step] === 'last' && this.fear >= SLEEPY && this.extra >= (alone ? 0 : this.helped ? 4 : 2)) this.rest(t);
    else if (this.jolts.has(this.plan[this.step])) this.jolt(this.plan[this.step], t);
  }

  /** One more that was yours. A tap is no breath. */
  credit() {
    if (this.breath.byHand && this.breath.inFor >= 1) this.took++;
  }

  release(t) {
    this.t = t;
    this.quietSince = t;
    if (this.quietly()) { if (this.breath.release(t)) this.credit(); return; }
    if (this.stage !== 'breathing') return;
    if (!this.breath.release(t)) return;
    this.credit();
    this.outs++;
    const quiet = this.queue.find((q) => q.clip === 'quiet');
    if (quiet && !this.reply) { quiet.at = t + 0.3; return; } // you have breathed in before they could say it, so this breath out is for that
    if (this.talking(t) || this.askAt) return; // still finishing the last sentence, or the question is just about to open, so this breath out is quiet
    if (this.warm() && (this.queue.length || (t - this.saidAt < UNHURRIED && !(this.breath.cycles.at(-1)?.total > 5)))) return; // the breaths are quick, the story is not
    if (this.quick >= 2 && !(this.open && !this.leaving) && this.slowDown(t)) return;
    const { noticed } = this;
    if (noticed) { // it is about this moment. Whoever has answered after all gets the answer
      this.noticed = null;
      if (!this.reply && !this.quick && this.round === 1 && this.withYou()) { this.saw = noticed; this.queue.push({ at: t + 0.3, clip: 'live', live: noticed }); return; }
    }
    if (this.plan[this.step] === 'memory' && this.recalling && !this.memory && !ASKS.test(this.plan[this.step + 1]) && this.waited++ < 2) { // it is still on its way, so tell another bit first
      const [m, next] = this.plan.slice(this.step, this.step + 2);
      this.plan.splice(this.step, 2, next, m);
    }
    if ((this.plan[this.step] === 'did' || (this.goes && this.plan[this.step] === 'ask')) && this.memory?.asks && this.plan.includes('memory', this.step)) this.plan.splice(this.step, 0, ...this.plan.splice(this.plan.indexOf('memory', this.step), 1)); // how leg day went comes first, and then nobody has to ask what it was today
    let beat = this.plan[this.step];
    if (beat === 'memory' && !this.memory && !this.lines.memory) beat = this.plan[++this.step]; // on a first flight there is nothing to remember, only what was said at the gate, and that came too late
    if ((beat === 'relief' || beat === 'see') && !this.helped) beat = this.plan[++this.step]; // never claim it worked when it did not
    if (SECOND.test(beat) && ((beat === 'next' && this.told) || !(this.only || (this.talks && (this.reply || this.withYou()))))) beat = this.plan[(this.step += 2)]; // whoever only listens is asked once, and nobody is asked what they have said already
    if (!beat) { this.after++; return; } // their last words are said, so from here you only breathe together
    if (beat === 'last' && this.fear >= SLEEPY) {
      this.extra++;
      this.queue.push({ at: t + 0.3, clip: this.helped && this.extra % 2 === 0 ? 'relief' : 'again' });
      return;
    }
    if (beat === 'answer' || beat === 'answer2') {
      const a = this.reply;
      if (!a && this.open && (this.busy(t) || t - this.askedAt < (beat === 'answer' ? PATIENCE - 1 : PATIENCE))) return; // it has only just opened, or you are typing
      if (a && !a.line && !a.ready && !this.overdue(a, t)) return; // the words are on their way, breathe once more
      if (!a && beat === 'answer') this.leaving = this.open;
      if (a || beat === 'answer') { this.sayAnswer(t, !a && this.open && this.withYou() ? THUMB : 0.3); return; }
      if (this.open && !this.leaving && this.withYou()) {
        this.leaving = true;
        if (this.first && !this.hummed) { this.hummed = true; this.queue.push({ at: t + 0.3, clip: 'hm' }); return; } // you have answered before, so for one breath they only look at you and wait
      } else if (!this.here()) this.close();
      beat = this.plan[++this.step]; // nothing to say this time, so the story simply goes on
    }
    if (this.jolts.has(beat)) { this.jolt(beat, t); beat = this.plan[this.step]; if (!beat) return; } // there was no whole breath before this one. But nobody says "again!" when nothing has happened
    if (this.open && this.busy(t) && TURN.test(beat)) return; // you are still busy with the last question
    this.step++;
    const asks = ASKS.test(beat) || (beat === 'memory' && Boolean(this.memory) && this.wonders());
    if (asks) {
      this.close(); // the last question goes before the next one is asked, and its countdown with it
      if (this.turns++) { this.first = this.reply; this.reply = null; this.round = 2; }
      this.question = beat;
    }
    if (beat === 'last') {
      this.close();
      const live = this.reply?.callback || this.first?.callback || (this.reply || this.first ? null : this.saw?.callback); // your own words come back, the last ones first. Or how you breathed
      const later = [this.reply, this.first].map((r) => `later${(r?.line || '').replace(/^./, (c) => c.toUpperCase())}`).find((l) => this.lines[l]);
      if (live) this.queue.push({ at: t + 0.35, clip: 'live', live, fallback: 'callback' });
      else this.queue.push({ at: t + 0.35, clip: later || 'callback' });
    } else if (beat === 'memory' && this.memory) this.queue.push({ at: t + 0.3, clip: 'live', live: this.memory, fallback: 'memory', ask: asks });
    else if (beat === 'next' && this.following) this.queue.push({ at: t + 0.3, clip: 'live', live: (this.nextLine = this.following), fallback: 'next', ask: asks });
    else this.queue.push({ at: t + 0.3, clip: beat, ask: asks });
  }

  /** "How did your race go?" is a real question, so you can answer it, and it takes the place of the next one tonight. After a workout that is mostly the one about today: how it went says that already, and when you go again nobody else will ask. */
  wonders() {
    if (!this.memory.asks || !this.talks || !this.withYou()) return false;
    const i = this.plan.findIndex((l, k) => k >= this.step && ASKS.test(l));
    if (i < 0) return false;
    this.plan.splice(i, 2);
    const other = this.plan.indexOf('answer', this.step);
    if (other > 0) this.plan[other] = 'answer2'; // the one after this is the second one now
    this.plan.splice(this.step, 0, this.turns ? 'answer2' : 'answer');
    this.plan = [...this.plan.slice(0, this.step), ...inOneGo(this.plan.slice(this.step))];
    return (this.wondered = true);
  }

  /** Nobody waits for ever: six seconds until somebody has found the words, and a few more for the voice. */
  overdue(a, t) {
    return t - a.sentAt > (a.words ? 10 : 6);
  }

  sayAnswer(t, wait = 0.3) {
    const a = this.reply;
    this.step++;
    this.quietSince = t;
    if (a?.words && !a.ready && !a.line) Object.assign(a, a.words, { ready: true }); // the words are there and the voice is not, so you read them
    const again = Boolean(a?.asks && a.ready && !this.urged && this.question === 'next' && this.withYou()); // no day in it, only an excuse. Nobody gets away with that, but nobody is asked a third time either
    this.queue.push({ at: t + wait, clip: a ? a.line || 'live' : 'quiet', live: a?.ready ? a : null, fallback: a?.fallback, ask: again });
    if (!again) return;
    this.urged = this.nextLine = this.first = a;
    this.reply = null;
    this.turns++;
    this.round = 2;
    this.plan.splice(this.step, 0, 'answer2');
  }

  /** You are here with your eyes open: you breathe with them, or you have talked to them. So you can see that there is a question. */
  withYou() {
    return !this.soft && ((this.pressed && !this.auto) || Boolean(this.reply || this.first));
  }

  /** The same, only that you may have stopped breathing with them for the moment. Then a question waits for you as long as for anybody. */
  here() {
    return !this.soft && Boolean(this.pressed || this.reply || this.first);
  }

  /** You said something, and they have not said anything to it yet. */
  owing() {
    return Boolean(this.reply) && /^answer/.test(this.plan[this.step]);
  }

  /** You answered, and now you wait with your hands still. Nobody should have to breathe in first to hear a reply. */
  waiting(t) {
    const a = this.reply;
    return this.owing() && this.breath.phase !== 'in' && !this.queue.length && !this.talking(t) && t - a.sentAt > 1.2 && (a.line || a.ready || this.overdue(a, t));
  }

  /** Your heart is still racing. The story goes on all the same, but not with every quick breath. */
  warm() {
    return this.winded && !(this.descent.now >= STILL_FAST);
  }

  /** A gentle word for someone breathing quickly, a few times at most and never twice in a row. Every second time they show you. Half a minute is too short for it, there the card says it. */
  slowDown(t) {
    if (this.short || this.nags >= (this.winded ? 2 : 4) || this.step - this.nagStep < 2 || this.fear < 45) return false; // no alarm once they are nearly calm
    if (this.winded && !this.stuck()) return false; // whoever is on the way down does not need to hear it
    this.nags++;
    this.nagStep = this.step;
    this.quick = 0;
    const show = this.nags % 2 === 0 && !this.soft; // nobody can watch a hand with their eyes closed
    this.queue.push({ at: t + 0.25, clip: show ? 'fast2' : 'fast1' });
    if (show) { this.guideFrom = t + 2.5; this.shown = this.breath.guide; this.on.hint?.('follow'); } // "watch my hand", and there is something to watch
    return true;
  }

  /** While the passenger is showing you how, where their hand is: 0 open, 1 closed. Otherwise null. */
  showing(t) {
    const s = t - this.guideFrom;
    const g = this.shown || GUIDE; // after a workout a pace that you can follow
    if (!(s >= 0 && s < (g.in + g.out) * 2)) return null;
    const k = s % (g.in + g.out);
    return k < g.in ? k / g.in : 1 - (k - g.in) / g.out;
  }

  /** Somebody is typing, speaking or reading closely. The question waits for them, and nobody says now that silence is fine. */
  touch(t) {
    this.touched = this.quietSince = t;
    if (this.open) this.queue = this.queue.filter((q) => q.clip !== 'quiet');
  }

  busy(t) {
    return t - this.touched < 4;
  }

  close() {
    if (this.open) this.on.ask?.(false);
    this.open = this.leaving = false;
  }

  /** After the help card, when you say that you are all right. Nothing goes on from the middle of a breath. */
  goOn(t) {
    this.breath.forget();
    this.quietSince = t;
    if (this.open) this.askedAt = t;
  }

  /** Nobody answered. That is a fine answer too. */
  hush(t) {
    this.close();
    this.quietSince = t;
  }

  /**
   * An answer to the first or the second question.
   * tapped: { line: 'kind' | 'funny' | 'honest' }
   * typed or spoken: { fallback } first. Later the same object gets either line, for a recorded answer,
   * or words, as soon as somebody has written them, and then ready, seconds and callback, once they have been performed
   */
  answer(reply, t) {
    this.reply = reply;
    reply.sentAt = t;
    this.lap = true;
    if (this.pressed && !this.chose) this.auto = false; // they stop and listen
    this.close();
    if (t - this.breath.since > 9 || (!this.auto && this.breath.phase === 'in' && !this.breath.byHand)) this.breath.forget(); else this.breath.answer(); // a breath in that was theirs ends here, too
    this.quietSince = t;
    this.queue = this.queue.filter((q) => q.clip !== 'quiet' && !(q.live && q.live === this.saw)); // you did say something, so nobody remarks on your silence
    if (!/^answer/.test(this.plan[this.step])) this.plan.splice(this.step, 0, 'answer'); // they had stopped waiting, and here you are after all
    if (reply.line) this.feel(-8, t);
    else if (!this.talking(t) && !(this.lastClip === 'hm' && t - this.saidAt < 5)) this.speak('hm', t); // once is enough
  }

  /**
   * How far the plane is, 0 to 1. Every breath out moves it on: a whole step when the story goes on with it, and a smaller
   * one when they only breathe with you. It never flies backwards. A long flight goes by the clock, because it lands by the clock.
   */
  way(t) {
    if (this.step !== this.mile.step) this.mile = { step: this.step, outs: this.outs, at: t };
    const there = /^(asleep|resting|landed)$/.test(this.stage);
    const far = this.long ? (t - this.t0) / this.long : there ? 1 : (this.step + 1 - 0.6 ** (this.outs - this.mile.outs)) / (this.plan.length + 1);
    this.flown = clamp(far, this.flown, 1);
    return this.flown;
  }

  /**
   * Seconds until they land, as the screen in front of you would tell you. It never goes up: whenever you take your time, with a breath or with
   * an answer, it stands still and waits for you. Null when that is nobody's business: with closed eyes, with three breaths, and once they sleep.
   */
  left(t) {
    if (this.short || this.soft || this.stage === 'landed') return null;
    this.way(t);
    if (!this.long && /^(asleep|resting)$/.test(this.stage)) return null;
    const { at = this.t0 + HELLO } = this.mile, part = this.winded ? QUICK : PART;
    this.clock = Math.max(0, Math.min(this.clock, this.long ? this.t0 + this.long - t : (this.plan.length - this.step) * part + DOWN - Math.min(part, t - at)));
    return this.clock;
  }

  /** The judged mood of a typed or spoken answer. */
  soothed(score, t) {
    if (score >= 0.5) this.feel(-10, t);
    else if (score <= -0.5) this.feel(10, t);
  }

  /** Sleep comes on a calm breath, not on the last of many quick ones. */
  maybeSleep(t, kind) {
    if (this.stage !== 'breathing') return;
    if (this.fear <= 14 && kind === 'calm') this.sleep(t);
    else if (this.after >= (this.winded ? 4 : 2)) this.rest(t);
  }

  sleep(t) {
    this.feel(-this.fear, t);
    this.sleptAt = t;
    if (!this.long && !this.soft) this.breath.forget();
    this.set('asleep');
    this.landAt = Math.max(t + (this.soft ? 45 : 10), this.t0 + this.long); // with your eyes closed there is no hurry
    this.murmurAt = t + 25;
  }

  /** Not every night works. The passenger closes their eyes anyway and nobody fails. */
  rest(t) {
    this.breath.forget();
    this.set('resting');
    this.queue.push({ at: t + 0.6, clip: 'rest' });
    this.landAt = Math.max(t + 7, this.t0 + this.long);
    this.murmurAt = t + 8;
  }

  tick(t, dt) {
    this.t = t;
    this.breath.update(dt);
    while (this.queue.length && this.queue[0].at <= t) {
      if (this.talking(t)) { this.queue[0].at = this.talkingUntil + 0.15; break; }
      if (this.queue[0].out && this.breath.phase === 'in' && t < this.queue[0].at + 3) break; // these wait until you let go
      const q = this.queue.shift();
      if (q.live) this.speak('live', t, { live: q.live, seconds: q.live.seconds });
      else if (q.clip === 'live') this.speak(q.fallback || 'honest', t);
      else this.speak(q.clip, t);
      if (q.ask) this.askAt = this.talkingUntil + 0.15;
    }
    if (this.askAt && t >= this.askAt) {
      this.askAt = null;
      if (this.stage === 'breathing') {
        this.open = this.lap = true;
        this.askedAt = this.quietSince = t;
        this.queue = this.queue.filter((q) => !/^fast/.test(q.clip));
        this.on.ask?.(true);
      }
    }
    if (this.hintAt && t >= this.hintAt) { this.hintAt = null; this.on.hint?.(this.chose ? 'listen' : 'how'); }
    if (this.stage === 'intro' && t >= this.introEnds && !this.queue.length) this.set('breathing');
    const most = !this.auto && !this.winded && this.breath.cycles.at(-1)?.kind === 'calm' ? SHORT_MOST : SHORT_ENOUGH;
    if (this.short && !this.landAt && !this.talking(t) && (this.spoken.at(-1)?.mood === 'hush' || this.spoken.length >= most)) this.landAt = t + 1.2;

    if (this.stage === 'breathing' && this.breath.held(t) > LONGEST_IN) {
      this.release(t);
      if (this.breath.byHand && !this.talking(t) && !this.saidLong) { this.saidLong = true; this.queue.unshift({ at: t, clip: 'long' }); }
    }
    if (this.belly && !this.belly.found && !this.landAt) { if (this.stage === 'breathing') this.lead(t); return; }
    if (this.chose && !this.auto && this.breath.phase !== 'in' && t - this.quietSince > 5) this.auto = true;
    if (this.stage === 'breathing' && this.waiting(t)) this.sayAnswer(t);
    if (this.open && !this.leaving && (!this.auto || this.here())) this.wait(t);
    else if (this.auto) this.breatheAlong(t);
    else if (this.open) this.wait(t);
    else if (this.stage === 'breathing') this.nudge(t);

    if (this.murmurAt && this.stage === 'resting' && t >= this.murmurAt && this.landAt - t > 20) {
      this.murmurAt = t + 45;
      this.shown = null;
      this.guideFrom = t + 0.5; // on a long flight there is still time, so the hand shows it again and again
      this.on.hint?.('awake');
    }
    if (this.murmurAt && this.stage === 'asleep' && this.breath.phase !== 'in' && t >= this.murmurAt && this.landAt - t > 20) {
      this.murmurs = (this.murmurs || 0) + 1;
      this.murmurAt = t + 42;
      const dreams = Object.keys(this.lines).filter((l) => /^dream/.test(l));
      this.speak(dreams.length ? dreams[(this.murmurs - 1) % dreams.length] : 'rest', t);
    }
    if (this.landAt && t >= this.landAt && this.stage !== 'landed') {
      this.landAt = null;
      this.set('landed');
      if (!this.short) this.speak(this.soft && this.lines.bye ? 'bye' : 'wake', t); // whoever lies there with closed eyes only gets a whisper
    }
  }

  /** The question is open and no finger moves. After a while they say themselves that silence is fine, and the story goes on. The question stays a little longer. */
  wait(t) {
    const still = t - this.quietSince;
    if (!this.here()) { if (still > 25) this.hush(t); return; }
    if (still < STILL || this.reply || this.talking(t) || this.queue.length || this.breath.phase === 'in') return;
    if (this.plan[this.step] === 'answer' && !this.leaving) this.sayAnswer(t);
    else if (this.round === 2 && !this.hummed) { this.hummed = true; this.queue.push({ at: t, clip: 'hm' }); }
    this.leaving = true;
    this.carryOn(t);
  }

  /** You have stopped, so they breathe on by themselves, and the story with them. Press, and you lead again. */
  carryOn(t) {
    this.quietSince = t;
    if (this.auto) return; // they already do
    this.auto = this.listened = true;
    this.on.hint?.('pulse');
  }

  /** Nobody presses. Whoever has done it before knows how, so the story simply goes on. Whoever has not is asked something first, and then the passenger shows how. */
  nudge(t) {
    if (this.breath.phase === 'in') return;
    const idle = t - Math.max(this.quietSince, this.talkingUntil);
    if (this.pressed && !this.belly) {
      if (idle > (this.lap ? LAP : PAUSE) && !this.queue.length && !this.owing()) this.carryOn(t);
      return;
    }
    const slow = this.pressed ? 6 : 0; // with the phone on your belly you may only be breathing out slowly
    if (!this.saidIdle && idle > 5 + slow) { this.saidIdle = true; this.on.hint?.('pulse'); if (!this.talking(t)) this.speak('idle', t); }
    if (this.saidIdle && idle > 4 + slow && t - this.quietSince > 11 + slow) { this.auto = true; this.listened = true; this.on.hint?.('listen'); this.quietSince = t; }
  }

  breatheAlong(t) {
    if (this.open && !this.leaving) { if (t - this.quietSince > 7) this.hush(t); return; }
    const b = this.breath;
    if (this.open && this.busy(t)) { if (b.phase === 'in') b.forget(); return; } // you have started to say something after all, so they stop and listen
    if (!(this.stage === 'breathing' || this.quietly()) || this.queue.length) return;
    if (b.phase !== 'in' && this.owing()) return; // first they answer you
    if (b.phase === 'in') { if (t - b.since >= b.guide.in) this.release(t); }
    else if (b.phase === 'out') { if (t - b.since >= b.guide.out && !this.talking(t)) this.press(t, false); }
    else if (!this.talking(t)) this.press(t, false);
  }

  summary() {
    const mine = this.breath.own();
    const n = mine.length;
    return {
      passengerAsleep: this.sleptAt !== undefined,
      short: this.short,
      winded: this.winded, // out of breath in the beginning
      worked: this.worked, // straight from a workout, they said
      belly: !!this.belly?.found, // these are breaths and not presses
      tried: this.tried, // the phone was on your belly, whether it felt anything or not
      listened: this.listened && n < 5 && !this.took,
      alone: this.listened && !this.took && !this.tried && this.alone(), // nobody breathed with them or talked to them, and nobody said they would only listen
      took: this.took,
      presses: this.presses,
      breaths: n,
      seconds: Math.round(this.t - this.t0),
      paceStart: n >= 5 ? pace(mine.slice(0, 2)) : null,
      paceEnd: n >= 5 ? pace(mine.slice(-3)) : null,
      calmBreaths: mine.filter((x) => x.kind === 'calm').length,
      usual: n >= 5 ? mine.reduce((a, x) => a + x.total, 0) / n : null, // seconds, for telling people why someone stayed awake
      spoken: this.spoken,
      history: this.history,
      cycles: mine.map((x) => ({ at: x.at - this.t0, total: x.total, kind: x.kind })),
    };
  }
}
