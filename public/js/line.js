// A telephone line from your browser to a voice agent that was built in Sarvam Voice Agents. What your microphone hears goes up, what they say comes down.
// Our server only hands out the address, one for each call, see api/ring.js. The messages are the ones of https://docs.sarvam.ai/voice-agents/deploy/sdks/web
import { phoneIsFor } from './sound.js';

const UP = 16000, DOWN = 22050; // samples a second
const MOST = 135; // seconds. The agent says goodbye long before
const DEAD = 15; // so long without a sound from the other end, and there is nobody
const AHEAD = 0.22; // seconds. Their voice comes in pieces of a tenth of a second, one after another, and on a train some of them are late

const packed = (piece) => { const b = new Uint8Array(piece.buffer); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
/** What comes down is 16 bits for each sample, sometimes with the head of a wav file in front of it. */
export function samples(text) {
  let b = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  const tag = (i) => String.fromCharCode(...b.subarray(i, i + 4));
  if (tag(0) === 'RIFF') for (let i = 12; i + 8 <= b.length;) { const size = new DataView(b.buffer).getUint32(i + 4, true); if (tag(i) === 'data') { b = b.slice(i + 8, i + 8 + size); break; } i += 8 + size + (size % 2); }
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength & ~1);
  return Float32Array.from({ length: v.byteLength / 2 }, (_, i) => v.getInt16(i * 2, true) / 32768);
}

export class Line {
  static ok = () => Boolean(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode && window.WebSocket);

  /** Call it while the finger is still on the button. on.said(role, words), on.up() when they have begun to speak, on.over(why): 'done', 'lost' or 'you'
   *  Your words come more than once while your sentence grows, and every time it is all of it. Theirs come once, at the moment when you hear them. */
  constructor(on) {
    this.on = on;
    this.playing = new Set();
    this.free = 0; // when the last piece of their voice will be over
    this.next = ''; // what they are about to say
    phoneIsFor('play-and-record');
    this.sound = new AudioContext();
    this.awake = this.sound.resume();
    this.out = this.sound.createGain();
    this.meter = this.sound.createAnalyser();
    this.meter.fftSize = 512;
    this.out.connect(this.meter).connect(this.sound.destination);
  }

  /** The microphone. Throws when it may not be used. */
  async listen() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    this.stream = stream;
    if (this.closed) { this.end(); return; }
    await this.sound.audioWorklet.addModule('/js/ear.js');
    const ear = new AudioWorkletNode(this.sound, 'ear', { numberOfOutputs: 0 });
    ear.port.onmessage = ({ data }) => { if (this.live) this.send({ type: 'client.media.audio_chunk', audio_base64: packed(data), format: 'audio/wav', sample_rate: UP }); };
    this.sound.createMediaStreamSource(stream).connect(ear);
  }

  send(message) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ origin: 'client', timestamp: Date.now() / 1000, ...message })); }

  /** url: the address for this call. start: what they should know before they say hello. */
  dial({ url, start }) {
    if (this.closed) return;
    const to = new URL(url);
    for (const [k, v] of Object.entries({ interaction_type: 'call', input_sample_rate: UP, output_sample_rate: DOWN })) to.searchParams.set(k, v);
    const ws = (this.ws = new WebSocket(to));
    this.next = start.initial_bot_message || '';
    ws.onopen = () => { this.send({ type: 'client.action.interaction_start', ...start }); this.live = true; }; // from now on they hear you, and only then do they say hello
    ws.onmessage = (e) => { try { this.hear(JSON.parse(e.data)); } catch (x) { console.error('line', x); } };
    ws.onclose = () => this.end(this.spoke ? 'done' : 'lost');
    this.began = performance.now();
    this.heardAt = this.began;
    this.watch = setInterval(() => {
      const t = performance.now();
      if (this.talking()) this.heardAt = t;
      if (t - this.began > MOST * 1000) this.end('done');
      else if (t - this.heardAt > DEAD * (this.spoke ? 2 : 1) * 1000) this.end(this.spoke ? 'done' : 'lost');
    }, 500);
  }

  hear(m) {
    if (m.type === 'server.system.ping') this.send({ type: 'client.system.pong', event_id: m.event_id });
    if (m.type === 'server.media.audio_chunk' && m.audio_base64 && (m.sample_rate ?? DOWN) === DOWN) this.play(samples(m.audio_base64)); // while nobody speaks the line sends silence, and that has another rate
    if (m.type === 'server.event.user_interrupt') { this.hush(); this.next = ''; } // you were faster, so they never said it
    if (m.type === 'server.event.transcription' && m.content) { if (m.role === 'user') this.on.said?.('you', String(m.content)); else this.next = String(m.content); }
    if (m.type === 'server.action.interaction_end') { this.live = false; setTimeout(() => this.end('done'), Math.max(0, this.free - this.sound.currentTime) * 1000 + 300); } // the last word is still on its way to your ear
  }

  play(x) {
    if (!x.length || this.closed) return;
    const piece = this.sound.createBuffer(1, x.length, DOWN);
    piece.copyToChannel(x, 0);
    const node = this.sound.createBufferSource();
    node.buffer = piece;
    node.connect(this.out);
    const now = this.sound.currentTime, at = this.free > now ? this.free : now + AHEAD;
    node.start(at);
    this.free = at + piece.duration;
    this.playing.add(node);
    node.onended = () => this.playing.delete(node);
    if (!x.some((v) => Math.abs(v) > 0.015)) return; // a breath between two words
    if (!this.spoke) { this.spoke = true; this.on.up?.(); }
    if (this.next) { this.on.said?.('them', this.next); this.next = ''; }
  }

  /** You have begun to talk, so they stop in the middle of the word, like everybody with manners. */
  hush() {
    for (const node of this.playing) try { node.stop(); } catch {}
    this.playing.clear();
    this.free = 0;
  }

  talking() { return this.free > this.sound.currentTime; }

  /** How far their mouth is open, 0 to 1. */
  mouth() {
    if (!this.talking()) return 0;
    const d = (this.wave ??= new Uint8Array(this.meter.fftSize));
    this.meter.getByteTimeDomainData(d);
    return Math.min(1, Math.sqrt(d.reduce((a, v) => a + (v - 128) ** 2, 0) / d.length) / 22);
  }

  get seconds() { return this.began ? Math.round((performance.now() - this.began) / 1000) : 0; }

  end(why = 'you') {
    if (this.closed) return;
    this.closed = true;
    this.live = false;
    clearInterval(this.watch);
    this.hush();
    if (why === 'you') this.send({ type: 'client.action.interaction_end' });
    try { this.ws?.close(); } catch {}
    this.stream?.getTracks().forEach((t) => t.stop());
    this.sound.close().catch(() => {});
    phoneIsFor('playback');
    this.on.over?.(why);
  }
}
