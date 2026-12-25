// Turns "holding" and "letting go" into breaths. Pure logic: every method takes the time in seconds.
//
// What this measures is the pace you tap, not your lungs. The app says so wherever it shows a number.

export const GUIDE = { in: 3.5, out: 4.5 }; // seven and a half breaths a minute, easy for most people
export const LONGEST_IN = 6; // nobody is asked to hold their breath

export class Breath {
  constructor() {
    this.phase = 'rest'; // rest, in, out
    this.since = 0;
    this.level = 0; // how full the lungs look, 0 to 1
    this.cycles = [];
    this.inFor = 0;
    this.startedAt = null;
  }

  press(t) {
    if (this.phase === 'in') return null;
    let done = null;
    if (this.phase === 'out' && this.startedAt !== null) {
      done = { at: t, in: this.inFor, out: t - this.since, total: t - this.startedAt };
      this.cycles.push(done);
    }
    this.phase = 'in';
    this.since = t;
    this.startedAt = t;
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
    const speed = this.phase === 'in' ? 1 / GUIDE.in : 1 / GUIDE.out;
    const d = target - this.level;
    this.level += Math.sign(d) * Math.min(Math.abs(d), dt * speed * 1.15);
    return this.level;
  }

  /** Average breaths per minute over cycles a..b (default: all). Null when there is nothing honest to say. */
  pace(a = 0, b = this.cycles.length) {
    const c = this.cycles.slice(a, b).filter((x) => x.total > 1 && x.total < 20);
    if (!c.length) return null;
    return 60 / (c.reduce((s, x) => s + x.total, 0) / c.length);
  }
}

/** What kind of breath was that? */
export function judge(cycle) {
  if (cycle.total < 4) return 'rushed';
  if (cycle.total >= 6.2 && cycle.out >= cycle.in * 0.85 && cycle.in <= LONGEST_IN + 0.5) return 'calm';
  return 'middling';
}
