// Decides what the passenger says, and when. The one rule: they only speak on your breath out.
//
// Pure logic, no audio and no DOM, so the whole flight can be played in a unit test. The director is told
// what happened (press, release, tick, reply) and answers through the `on` callbacks.

import { Breath, judge, GUIDE, LONGEST_IN } from './breath.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** One entry for each breath out. drop is how much fear a calm breath takes away once it is finished. */
export const FLIGHT = [
  { say: 'like', drop: 4 },
  { say: 'again', drop: 5 },
  { say: 'relief', drop: 12 },
  { say: 'job', drop: 10 },
  { say: 'story1', drop: 9 },
  { say: 'ask', drop: 6, ask: true },
  { say: 'answer', drop: 8 },
  { say: 'story2', drop: 8 },
  { say: 'bump', drop: 18, bump: 20 },
  { say: 'story3', drop: 15 },
  { say: 'callback', drop: 14, last: true },
];

export const START_FEAR = 90;
export const CALMER_START = 60;

export function moodFor(fear) {
  if (fear >= 50) return 'shaky';
  if (fear >= 26) return 'plain';
  return 'hush';
}

export class Director {
  /**
   * @param {object} o
   * @param {object} o.lines   the passenger's lines from cast.js
   * @param {(clip:string)=>number} o.seconds  how long a clip lasts
   * @param {object} o.on      say(clip, meta), hint(name), ask(open), bump(), stage(name), guide(on)
   * @param {number} [o.fear]
   * @param {boolean} [o.listen]  breathe along without pressing anything
   * @param {number} [o.long]     stay in the air this many seconds, breathing next to someone asleep
   */
  constructor({ lines, seconds, on, fear = START_FEAR, listen = false, long = 0 }) {
    this.lines = lines;
    this.seconds = seconds;
    this.on = on;
    this.breath = new Breath();
    this.fear = fear;
    this.floor = 0;
    this.stage = 'boarding';
    this.step = 0;
    this.queue = [];
    this.talkingUntil = 0;
    this.lastClip = null;
    this.rushed = 0;
    this.extra = 0;
    this.auto = listen;
    this.long = long;
    this.listened = listen;
    this.guide = listen;
    this.history = [{ t: 0, fear }];
    this.pressed = false;
    this.reply = null;
    this.t = 0;
  }

  begin(t) {
    this.t0 = t;
    this.t = t;
    this.set('intro');
    let at = t + 1.1;
    for (const clip of ['open', 'pride', 'copy']) {
      this.queue.push({ at, clip });
      at += this.seconds(clip) + 0.75;
      if (clip === 'pride') this.hintAt = at;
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
    return l.moods ? `${line}.${moodFor(this.fear)}` : line;
  }

  speak(line, t, meta = {}) {
    const clip = this.clipFor(line);
    this.lastClip = clip;
    const secs = meta.seconds ?? this.seconds(clip);
    this.talkingUntil = t + secs;
    this.on.say?.(clip, { line, ...meta });
  }

  feel(delta, t) {
    this.fear = clamp(this.fear + delta, this.floor, 92);
    this.history.push({ t: t - this.t0, fear: this.fear });
  }

  press(t, byHand = true) {
    this.t = t;
    if (byHand) {
      if (this.auto && !this.locked) this.auto = false;
      if (!this.pressed) { this.pressed = true; this.on.hint?.('pressed'); }
    }
    this.quietSince = t;
    if (this.stage === 'intro') {
      // an eager breath skips the rest of the small talk, but never cuts a sentence
      this.queue = this.queue.filter((q) => q.clip === 'copy' && q.at < t + 1.5);
      this.set('breathing');
    }
    if (this.stage === 'asking') this.hush(t);
    if (this.quietly()) { const c = this.breath.press(t); if (c) c.kind = judge(c); return; }
    if (this.stage !== 'breathing') return;
    const cycle = this.breath.press(t);
    if (cycle) this.finish(cycle, t);
  }

  /** On a long flight you go on breathing next to someone who is already asleep. */
  quietly() {
    return this.long > 0 && (this.stage === 'asleep' || this.stage === 'resting');
  }

  /** A breath is complete. This is where fear moves. */
  finish(cycle, t) {
    const kind = judge(cycle);
    cycle.kind = kind;
    const beat = FLIGHT[Math.min(this.step - 1, FLIGHT.length - 1)];
    const drop = this.extra ? 12 : beat?.drop ?? 6;
    if (kind === 'calm') { this.feel(-drop, t); this.rushed = 0; }
    else if (kind === 'middling') { this.feel(-drop * 0.45, t); this.rushed = 0; }
    else {
      this.rushed++;
      if (this.rushed > 1) this.feel(8, t);
      if (this.rushed >= 3 && !this.guide) { this.guide = true; this.on.guide?.(true); }
    }
    if (this.step >= FLIGHT.length) this.maybeSleep(t);
    else if (FLIGHT[this.step].bump && !this.bumped) {
      this.bumped = true;
      if (this.fear <= 52) { this.feel(FLIGHT[this.step].bump, t); this.on.bump?.(); }
      else this.step++; // already frightened enough, skip the bump
    }
  }

  release(t) {
    this.t = t;
    this.quietSince = t;
    if (this.quietly()) { this.breath.release(t); return; }
    if (this.stage !== 'breathing') return;
    if (!this.breath.release(t)) return;
    if (this.talking(t)) return; // still finishing the last sentence, so this breath out is quiet
    const nags = this.saidFast || 0;
    if (nags < 2 && this.rushed > nags * 2) {
      this.saidFast = nags + 1;
      this.queue.push({ at: t + 0.25, clip: `fast${nags + 1}` });
      return;
    }
    if (this.step >= FLIGHT.length) {
      if (this.stage === 'breathing') this.queue.push({ at: t + 0.3, clip: this.extra++ % 2 ? 'relief' : 'again' });
      return;
    }
    const beat = FLIGHT[this.step];
    if (beat.say === 'answer') {
      const a = this.reply;
      if (a && !a.ready && t - a.sentAt < 6) return; // the words are on their way, breathe once more
      this.step++;
      if (!a) this.queue.push({ at: t + 0.3, clip: 'quiet' });
      else this.queue.push({ at: t + 0.3, clip: a.line || 'live', live: a.ready ? a : null, fallback: a.fallback });
      return;
    }
    this.step++;
    if (beat.last && this.reply?.callback) this.queue.push({ at: t + 0.35, clip: 'live', live: this.reply.callback, fallback: 'callback' });
    else if (beat.last && this.reply?.line) this.queue.push({ at: t + 0.35, clip: `later${this.reply.line[0].toUpperCase()}${this.reply.line.slice(1)}` });
    else this.queue.push({ at: t + 0.3, clip: beat.say, ask: beat.ask });
  }

  /** The user said nothing and simply kept breathing. That is a fine answer too. */
  hush(t) {
    this.on.ask?.(false);
    this.set('breathing');
    this.breath.forget();
    this.quietSince = t;
  }

  /**
   * An answer to the question.
   * tapped: { line: 'kind' | 'funny' | 'honest' }
   * typed or spoken: { fallback, sentAt } first, later the same object gets ready, seconds, play, callback
   */
  answer(reply, t) {
    this.reply = reply;
    reply.sentAt = t;
    this.on.ask?.(false);
    if (this.stage === 'asking') { this.set('breathing'); this.breath.forget(); }
    this.quietSince = t;
    if (reply.line) this.feel(-8, t);
    else if (!this.talking(t)) this.speak('hm', t);
  }

  /** The judged mood of a typed or spoken answer. */
  soothed(score, t) {
    if (score >= 0.5) this.feel(-10, t);
    else if (score <= -0.5) this.feel(10, t);
  }

  maybeSleep(t) {
    if (this.stage !== 'breathing') return;
    if (this.fear <= 14) this.sleep(t);
    else if (this.extra >= 4) this.rest(t);
  }

  sleep(t) {
    this.feel(-this.fear, t);
    this.sleptAt = t;
    if (!this.long) this.breath.forget();
    this.set('asleep');
    this.landAt = Math.max(t + 6.5, this.t0 + this.long);
    this.murmurAt = t + 40;
  }

  /** Not every night works. The passenger closes their eyes anyway and nobody fails. */
  rest(t) {
    this.breath.forget();
    this.set('resting');
    this.queue.push({ at: t + 0.6, clip: 'rest' });
    this.landAt = Math.max(t + 7, this.t0 + this.long);
  }

  tick(t, dt) {
    this.t = t;
    this.breath.update(dt);
    while (this.queue.length && this.queue[0].at <= t) {
      if (this.talking(t)) { this.queue[0].at = this.talkingUntil + 0.15; break; }
      const q = this.queue.shift();
      if (q.live) this.speak('live', t, { live: q.live, seconds: q.live.seconds });
      else if (q.clip === 'live') this.speak(q.fallback || 'honest', t);
      else this.speak(q.clip, t);
      if (q.ask) this.askAt = this.talkingUntil + 0.15;
    }
    if (this.askAt && t >= this.askAt) {
      this.askAt = null;
      if (this.stage === 'breathing') { this.breath.forget(); this.set('asking'); this.on.ask?.(true); this.quietSince = t; }
    }
    if (this.hintAt && t >= this.hintAt) { this.hintAt = null; this.on.hint?.('how'); }
    if (this.stage === 'intro' && t >= this.introEnds && !this.queue.length) this.set('breathing');

    if (this.stage === 'breathing' && this.breath.held(t) > LONGEST_IN) {
      this.release(t);
      if (!this.talking(t) && !this.saidLong) { this.saidLong = true; this.queue.unshift({ at: t, clip: 'long' }); }
    }
    if (this.auto) this.breatheAlong(t);
    else if (this.stage === 'breathing') this.nudge(t);
    else if (this.stage === 'asking' && t - this.quietSince > 25) this.hush(t);

    if (this.murmurAt && this.stage === 'asleep' && t >= this.murmurAt && this.landAt - t > 20) {
      this.murmurs = (this.murmurs || 0) + 1;
      this.murmurAt = t + 55;
      this.speak(['rest', 'story1', 'callback', 'story2'][(this.murmurs - 1) % 4], t);
    }
    if (this.landAt && t >= this.landAt && this.stage !== 'landed') {
      this.landAt = null;
      this.set('landed');
      this.speak('wake', t + 0.0);
    }
  }

  /** Nobody pressed anything. First a question, then the passenger simply shows how. */
  nudge(t) {
    if (this.breath.phase === 'in') return;
    const idle = t - Math.max(this.quietSince, this.talkingUntil);
    if (!this.saidIdle && idle > 9) { this.saidIdle = true; this.on.hint?.('pulse'); if (!this.talking(t)) this.speak('idle', t); }
    if (this.saidIdle && idle > 9 && t - this.quietSince > 19) { this.auto = true; this.listened = true; this.guide = true; this.on.guide?.(true); this.on.hint?.('listen'); this.quietSince = t; }
  }

  breatheAlong(t) {
    if (this.stage === 'asking') { if (t - this.quietSince > 7) this.hush(t); return; }
    if (!(this.stage === 'breathing' || this.quietly()) || this.queue.length) return;
    const b = this.breath;
    if (b.phase === 'in') { if (t - b.since >= GUIDE.in) this.release(t); }
    else if (b.phase === 'out') { if (t - b.since >= GUIDE.out && !this.talking(t)) this.press(t, false); }
    else if (!this.talking(t)) this.press(t, false);
  }

  summary() {
    const c = this.breath.cycles;
    const n = c.length;
    return {
      passengerAsleep: this.sleptAt !== undefined,
      listened: this.listened && !this.pressed,
      breaths: n,
      seconds: Math.round(this.t - this.t0),
      paceStart: n >= 5 ? this.breath.pace(0, 2) : null,
      paceEnd: n >= 5 ? this.breath.pace(n - 3, n) : null,
      calmBreaths: c.filter((x) => x.kind === 'calm').length,
      history: this.history,
      cycles: c.map((x) => ({ at: x.at - this.t0, total: x.total, kind: x.kind })),
    };
  }
}
