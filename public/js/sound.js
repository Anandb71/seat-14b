// The cabin, the passenger's breath and the passenger's voice.
// Voices are recorded or live speech. Everything else here is made on the spot from noise and sine waves.

/**
 * An iPhone with its ring switch on silent also silences web pages, unless a page says that it is here to play sound.
 * While it says so it is not allowed to listen, so the microphone changes this before it opens and back when it closes.
 */
export function phoneIsFor(type) {
  try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {}
}

/** How loud somebody speaks, in dB: every hundredth of a second that is not a pause. x: samples. */
function speech(x, rate) {
  const hop = Math.round(rate / 100), power = [];
  for (let i = 0; i + hop <= x.length; i += hop) { let s = 0; for (let k = i; k < i + hop; k++) s += x[k] * x[k]; power.push(s / hop); }
  const peak = Math.max(0, ...power);
  if (peak < 1e-6) return -Infinity; // nothing but silence
  const loud = power.filter((p) => p > peak * 10 ** -3.2);
  return 10 * Math.log10(loud.reduce((a, p) => a + p, 0) / loud.length);
}

/**
 * Recordings are levelled in the studio (scripts/record.js). A line that was spoken a second ago is not, and comes out
 * louder than the sentences around it. This brings it to the same level, in place. want: dB.
 */
export function even(x, rate, want) {
  const is = speech(x, rate);
  if (is === -Infinity) return;
  const gain = 10 ** (Math.max(-9, Math.min(9, want - is)) / 20);
  for (let i = 0; i < x.length; i++) x[i] = soften(x[i] * gain, 0.8, 0.18);
}

/** Leaves everything up to `from` as it is, and bends the rest so that it never gets past from + room. */
const soften = (v, from, room) => (Math.abs(v) > from ? Math.sign(v) * (from + room * Math.tanh((Math.abs(v) - from) / room)) : v);

const LOW = { type: 'lowshelf', at: 300, db: -6 }; // the low end of every voice comes down a little, so that the rest can be louder

/** The filters of Web Audio, for samples that nobody is playing. */
function filter(x, rate, { type, at, db = 0, q = Math.SQRT1_2 }) {
  const w = (2 * Math.PI * at) / rate, c = Math.cos(w), s = Math.sin(w), A = 10 ** (db / 40), r = Math.SQRT2 * s * Math.sqrt(A), sign = type === 'lowshelf' ? 1 : -1;
  const [b0, b1, b2, a0, a1, a2] = type === 'highpass'
    ? [(1 + c) / 2, -1 - c, (1 + c) / 2, 1 + s / 2 / q, -2 * c, 1 - s / 2 / q]
    : [A * (A + 1 - sign * (A - 1) * c + r), sign * 2 * A * (A - 1 - sign * (A + 1) * c), A * (A + 1 - sign * (A - 1) * c - r), A + 1 + sign * (A - 1) * c + r, sign * -2 * (A - 1 + sign * (A + 1) * c), A + 1 + sign * (A - 1) * c - r];
  const y = new Float32Array(x.length);
  for (let i = 0, x1 = 0, x2 = 0, y1 = 0, y2 = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = y[i] = v; }
  return y;
}

/**
 * How loud a line is to an ear, in dB: on headphones, and out of a laptop or a phone. Those play next to nothing below 350 Hz,
 * and that is where a frightened voice has most of its strength, while a whisper has none of it there.
 */
export function heard(x, rate, low = LOW) {
  const ear = filter(low ? filter(x, rate, low) : x, rate, { type: 'highshelf', at: 1680, db: 4 });
  const small = [0.54, 1.31].reduce((y, q) => filter(y, rate, { type: 'highpass', at: 350, q }), ear);
  return [speech(ear, rate), speech(small, rate)];
}

/** How many dB louder a line has to be played, so that half way between headphones and a laptop it is as loud as we want. */
export function lift(x, rate, want) {
  const [head, small] = heard(x, rate);
  return small === -Infinity ? 0 : Math.max(-6, Math.min(9, want - (head + small) / 2));
}

function noiseBuffer(ctx, seconds, brown) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.4; } else d[i] = w;
  }
  return b;
}

export class Cabin {
  constructor() {
    phoneIsFor('playback');
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AC();
    this.clips = new Map();
    this.master = this.ctx.createGain();
    this.master.gain.value = 1;
    const limit = this.ctx.createDynamicsCompressor();
    limit.threshold.value = -8;
    limit.ratio.value = 8;
    // what still sticks out is rounded off, or the sound card cuts it off. A shaper only knows -1 to 1, so everything goes in at half its size
    const half = this.ctx.createGain();
    half.gain.value = 0.5;
    const round = this.ctx.createWaveShaper();
    round.curve = Float32Array.from({ length: 2049 }, (_, i) => soften((i / 1024 - 1) * 2, 0.75, 0.23));
    round.oversample = '2x';
    this.master.connect(limit).connect(half).connect(round).connect(this.ctx.destination);
    this.white = noiseBuffer(this.ctx, 3, false);
    this.brown = noiseBuffer(this.ctx, 6, true);
    this.level = new Uint8Array(256);
    this.fear = 1;
    this.listening = false; // to you: a microphone is open
  }

  async wake() {
    if (this.ctx.state !== 'running') await this.ctx.resume();
  }

  /** After a phone call or a locked screen some phones say the sound is running when it is not. Off and on again helps. */
  async revive() {
    const { ctx } = this;
    if (ctx.state === 'closed') return;
    ctx.resume().catch(() => {});
    const t = ctx.currentTime;
    await new Promise((ok) => setTimeout(ok, 400));
    if (document.hidden || (ctx.state === 'running' && ctx.currentTime > t)) return;
    ctx.suspend().catch(() => {});
    await new Promise((ok) => setTimeout(ok, 250));
    if (!document.hidden) ctx.resume().catch(() => {});
  }

  mute(on) {
    this.master.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, 0.03);
  }

  // ---------------------------------------------------------------- cabin
  start() {
    const { ctx } = this;
    const t = ctx.currentTime;
    this.bed = ctx.createGain();
    this.bed.gain.setValueAtTime(0.0001, t);
    this.bed.gain.exponentialRampToValueAtTime(0.5, t + 1.2);
    this.bed.connect(this.master);

    const hum = ctx.createBufferSource();
    hum.buffer = this.brown;
    hum.loop = true;
    this.humTone = ctx.createBiquadFilter();
    this.humTone.type = 'lowpass';
    this.humTone.frequency.value = 520;
    hum.connect(this.humTone).connect(this.bed);
    hum.start();

    for (const [f, g] of [[87, 0.05], [131, 0.026], [174.5, 0.012]]) {
      const o = ctx.createOscillator();
      const a = ctx.createGain();
      o.frequency.value = f;
      a.gain.value = g;
      o.connect(a).connect(this.bed);
      o.start();
    }
    const air = ctx.createBufferSource();
    air.buffer = this.white;
    air.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 3200;
    hp.Q.value = 0.4;
    const ag = ctx.createGain();
    ag.gain.value = 0.012;
    air.connect(hp).connect(ag).connect(this.bed);
    air.start();
  }

  /** Follow the fear: a calmer cabin is quieter and darker. And when you speak nobody wants to shout. */
  settle(fear) {
    this.fear = fear;
    if (!this.bed || this.over) return;
    const t = this.ctx.currentTime;
    const duck = this.talking ? 0.42 : this.listening ? 0.25 : 1;
    this.bed.gain.setTargetAtTime((0.2 + fear * 0.3) * duck, t, duck < 1 ? 0.08 : 0.5);
    this.humTone.frequency.setTargetAtTime(240 + fear * 330, t, 0.8);
  }

  chime() {
    const { ctx } = this;
    const t = ctx.currentTime + 0.05;
    for (const [f, at] of [[659.25, 0], [523.25, 0.42]]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(0.16, t + at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, t + at + 1.5);
      o.connect(g).connect(this.master);
      o.start(t + at);
      o.stop(t + at + 1.6);
    }
  }

  /** One soft note: now somebody is listening. */
  ding() {
    const { ctx } = this;
    const t = ctx.currentTime + 0.02;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 784;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.5);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.6);
  }

  /** A bump of turbulence: a low thud and the overhead bins talking to each other. */
  bump(strength = 1) {
    const { ctx } = this;
    const t = ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = this.brown;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 150;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1.5 * strength, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.3 * strength, t + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
    s.connect(f).connect(g).connect(this.master);
    s.start(t, Math.random() * 3, 1.4);
    for (let i = 0; i < 9 * strength; i++) this.rattle(t + 0.05 + Math.random() * 0.9, 0.05 * strength);
  }

  rattle(at, gain) {
    const { ctx } = this;
    const s = ctx.createBufferSource();
    s.buffer = this.white;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1400 + Math.random() * 1800;
    f.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    const p = ctx.createStereoPanner();
    p.pan.value = Math.random() * 1.6 - 0.8;
    s.connect(f).connect(g).connect(p).connect(this.master);
    s.start(at, Math.random() * 2, 0.07);
  }

  // ---------------------------------------------------------------- their breath, following yours
  breath(way, seconds, fear, near = 1) {
    this.stopBreath(0.12);
    const { ctx } = this;
    const t = ctx.currentTime + (way === 'in' ? 0.06 : 0.02);
    const s = ctx.createBufferSource();
    s.buffer = this.white;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.9;
    const g = ctx.createGain();
    const loud = (way === 'in' ? 0.05 : 0.062) * (0.75 + fear * 0.6) * near;
    g.gain.setValueAtTime(0.0001, t);
    if (way === 'in') {
      f.frequency.setValueAtTime(1050, t);
      f.frequency.linearRampToValueAtTime(2100, t + seconds);
      g.gain.linearRampToValueAtTime(loud, t + seconds * 0.55);
      g.gain.linearRampToValueAtTime(loud * 0.5, t + seconds);
    } else {
      f.frequency.setValueAtTime(1250, t);
      f.frequency.exponentialRampToValueAtTime(420, t + seconds);
      g.gain.linearRampToValueAtTime(loud, t + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0004, t + seconds);
    }
    // a frightened breath shivers
    const shiver = ctx.createOscillator();
    const depth = ctx.createGain();
    shiver.frequency.value = 6 + fear * 3;
    depth.gain.value = loud * 0.55 * Math.max(0, fear - 0.25);
    shiver.connect(depth).connect(g.gain);
    const p = ctx.createStereoPanner();
    p.pan.value = -0.12;
    s.connect(f).connect(g).connect(p).connect(this.master);
    s.start(t);
    shiver.start(t);
    s.stop(t + seconds + 0.3);
    shiver.stop(t + seconds + 0.3);
    this.air = { g, s, shiver };
  }

  stopBreath(fade = 0.2) {
    if (!this.air) return;
    const t = this.ctx.currentTime;
    const { g } = this.air;
    g.gain.cancelScheduledValues(t);
    g.gain.setTargetAtTime(0.0001, t, fade / 3);
    this.air = null;
  }

  // ---------------------------------------------------------------- voice
  async load(name, url) {
    if (this.clips.has(name)) return this.clips.get(name);
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url} ${r.status}`);
    const b = await this.ctx.decodeAudioData(await r.arrayBuffer());
    this.clips.set(name, b);
    return b;
  }

  async decode(arrayBuffer) {
    return this.ctx.decodeAudioData(arrayBuffer);
  }

  /** buffer.up: how much louder this line has to be, in dB, see lift(). */
  speak(buffer) {
    this.quiet();
    const { ctx } = this;
    const s = ctx.createBufferSource();
    s.buffer = buffer;
    const low = ctx.createBiquadFilter();
    low.type = LOW.type;
    low.frequency.value = LOW.at;
    low.gain.value = LOW.db;
    const g = ctx.createGain();
    g.gain.value = 1.3 * 10 ** ((buffer.up || 0) / 20);
    this.ear = ctx.createAnalyser();
    this.ear.fftSize = 512;
    this.ear.smoothingTimeConstant = 0.35;
    s.connect(low).connect(g).connect(this.ear);
    g.connect(this.master);
    s.start();
    this.talking = s;
    s.onended = () => { if (this.talking === s) { this.talking = null; this.settle(this.fear); } };
    this.settle(this.fear);
  }

  quiet() {
    if (this.talking) { try { this.talking.stop(); } catch {} this.talking = null; }
  }

  /** 0 to 1, how open the mouth should be right now. */
  mouth() {
    if (!this.talking || !this.ear) return 0;
    this.ear.getByteTimeDomainData(this.level);
    let s = 0;
    for (const v of this.level) s += (v - 128) ** 2;
    return Math.min(1, Math.sqrt(s / this.level.length) / 34);
  }

  end(seconds = 3) {
    this.over = true;
    if (this.bed) this.bed.gain.setTargetAtTime(0.0001, this.ctx.currentTime, seconds / 3);
    this.stopBreath(0.4);
  }

  async close() {
    this.quiet();
    if (this.ctx.state !== 'closed') await this.ctx.close();
  }
}
