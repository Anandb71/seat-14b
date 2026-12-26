// Turns "holding" and "letting go" into breaths. Pure logic: every method takes the time in seconds.
//
// What this measures is the pace you tap, not your lungs. The app says so wherever it shows a number.

export const GUIDE = { in: 3.5, out: 4.5 }; // seven and a half breaths a minute, easy for most people
export const LONGEST_IN = 6; // nobody is asked to hold their breath
/** Straight from a workout nobody can breathe that slowly. So the hand begins near where you are, and every breath may be a
 *  little longer than the one before. After fourteen of them, a bit over a minute, it is the same pace as for everybody. */
export const LADDER = 14;
export const cooling = (breaths) => { const k = Math.min(1, breaths / LADDER); return { in: 1.2 + (GUIDE.in - 1.2) * k, out: 1.4 + (GUIDE.out - 1.4) * k }; };
export const CALM = 5.8; // seconds for a whole breath, about ten a minute. An ordinary adult takes twelve to twenty

export class Breath {
  constructor(guide = GUIDE) {
    this.guide = guide; // the pace that counts as slow right now
    this.phase = 'rest'; // rest, in, out
    this.since = 0;
    this.level = 0; // how full the lungs look, 0 to 1
    this.cycles = [];
    this.inFor = 0;
    this.startedAt = null;
  }

  /** A breath in begins, and the breath before it is complete. byHand is false when the app is breathing for you. */
  press(t, byHand = true) {
    if (this.phase === 'in') return null;
    let done = null;
    if (this.phase === 'out' && this.startedAt !== null) {
      done = { at: t, in: this.inFor, out: t - this.since, total: t - this.startedAt, byHand: byHand && this.byHand };
      done.kind = judge(done, this.guide);
      this.cycles.push(done);
    }
    this.phase = 'in';
    this.since = t;
    this.startedAt = t;
    this.byHand = byHand;
    return done;
  }

  release(t) {
    if (this.phase !== 'in') return false;
    this.inFor = t - this.since;
    this.phase = 'out';
    this.since = t;
    return true;
  }

  /** A pause that should not count, for example while someone is typing an answer. */
  forget() {
    this.phase = 'rest';
    this.startedAt = null;
  }

  held(t) {
    return this.phase === 'in' ? t - this.since : 0;
  }

  /** Call every frame. Shoulders rise and fall smoothly whatever the fingers do. */
  update(dt) {
    const target = this.phase === 'in' ? 1 : 0;
    const speed = this.phase === 'in' ? 1 / this.guide.in : 1 / this.guide.out;
    const d = target - this.level;
    this.level += Math.sign(d) * Math.min(Math.abs(d), dt * speed * 1.15);
    return this.level;
  }

  /** The breaths a person really made. Anything slower than five a minute was a pause, not a breath. */
  own() {
    return this.cycles.filter((x) => x.byHand && x.total > 1 && x.total < 12.5);
  }
}

/** Average breaths a minute. Null when there is nothing honest to say. */
export function pace(cycles) {
  return cycles.length ? 60 / (cycles.reduce((s, x) => s + x.total, 0) / cycles.length) : null;
}

/** What kind of breath was that? */
export function judge(cycle, guide = GUIDE) {
  const k = (guide.in + guide.out) / (GUIDE.in + GUIDE.out); // 1, and less while somebody cools down
  if (cycle.total < 4 * k) return 'rushed';
  // a longer breath out is lovely, but anyone breathing seven times a minute or slower is doing fine
  if (cycle.total >= CALM * k && (cycle.out >= cycle.in * 0.7 || cycle.total >= 7 * k)) return 'calm';
  return 'middling';
}
