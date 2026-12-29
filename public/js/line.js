// A telephone line from your browser to a voice agent that was built in Sarvam Voice Agents. What your microphone hears goes up, what they say comes down.
// Our server only hands out the address, one for each call, see api/ring.js. The messages are the ones of https://docs.sarvam.ai/voice-agents/deploy/sdks/web
import { phoneIsFor } from './sound.js';

const UP = 16000, DOWN = 22050; // samples a second
const MOST = 135; // seconds. The agent says goodbye long before
const DEAD = 15; // so long without a sound from the other end, and there is nobody
const AHEAD = 0.22; // seconds. Their voice comes in pieces of a tenth of a second, one after another, and on a train some of them are late
const PIECE = 640; // samples, as long as the ones from ear.js
const BEFORE = 12; // pieces of the microphone, half a second: what was there before we were sure that somebody talks

const packed = (piece) => { const b = new Uint8Array(piece.buffer); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
/** What comes down is 16 bits for each sample, sometimes with the head of a wav file in front of it. */
export function samples(text) {
  let b = Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  const tag = (i) => String.fromCharCode(...b.subarray(i, i + 4));
  if (tag(0) === 'RIFF') for (let i = 12; i + 8 <= b.length;) { const size = new DataView(b.buffer).getUint32(i + 4, true); if (tag(i) === 'data') { b = b.slice(i + 8, i + 8 + size); break; } i += 8 + size + (size % 2); }
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength & ~1);
  return Float32Array.from({ length: v.byteLength / 2 }, (_, i) => v.getInt16(i * 2, true) / 32768);
}

/** About once in eighty calls the agent reads out its command to hang up instead of giving it: "Go, go! <call:end_interaction{end_message:Goodbye!}". This is what comes before that, and "" when nothing does. */
export const ownWords = (text) => text.split(/\s*<call:/)[0].trim();
const LETTERS = 17; // a second. Between 10 and 17 in his eleven languages

/** Is somebody talking? Piece after piece from the microphone, 25 a second. A hum that is always there is not a voice, and neither is a door. */
export function listener() {
  let hum = 0.01;
  const last = [];
  return (piece) => {
    const loud = Math.sqrt(piece.reduce((a, v) => a + v * v, 0) / piece.length) / 32768;
    hum = Math.min(loud, hum * 1.01);
    last.push(loud > Math.max(0.012, hum * 3));
    if (last.length > 10) last.shift();
    return last.filter(Boolean).length >= 5;
  };
}

export class Line {
  static ok = () => Boolean(window.AudioWorkletNode && window.WebSocket);

  /** Call it while the finger is still on the button. on.said(role, words), on.up() when they have begun to speak, on.over(why): 'done', 'lost' or 'you'
   *  Your words come more than once while your sentence grows, and every time it is all of it. Theirs come once, at the moment when you hear them. */
  constructor(on) {
    this.on = on;
    this.playing = new Set();
    this.kept = []; // what you say while they do not listen
    this.typed = []; // what you have typed while they were talking
    this.free = 0; // when the last piece of their voice will be over
    this.next = ''; // what they are about to say
    phoneIsFor('play-and-record');
    this.sound = new AudioContext();
    this.awake = this.sound.resume().catch(() => {}); // Firefox says no when they hang up before it is awake
    this.out = this.sound.createGain();
    this.meter = this.sound.createAnalyser();
    this.meter.fftSize = 512;
    this.out.connect(this.meter).connect(this.sound.destination);
  }

  /** The microphone. Throws when it may not be used. Without one you type, and in between there is silence, because the line wants to hear something all the time. */
  async listen(mic = true) {
    const stream = mic && (await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }));
    if (this.closed || this.ear) { if (stream) stream.getTracks().forEach((t) => t.stop()); return; } // nobody is on the line any more, or you are typing already
    this.ear = true;
    if (stream) this.stream = stream;
    await this.sound.audioWorklet.addModule('/js/ear.js');
    if (this.closed) return;
    const ear = new AudioWorkletNode(this.sound, 'ear', { numberOfOutputs: 0 });
    ear.port.onmessage = ({ data }) => { if (this.live) this.mic(data); };
    const from = stream ? this.sound.createMediaStreamSource(stream) : new ConstantSourceNode(this.sound, { offset: 0 });
    from.connect(ear);
    if (!stream) from.start();
  }

  /** What you have typed, said by a voice, see aloud in lib/ring.js. It goes up faster than anybody can talk, and half a second of silence after it says that this was all.
   *  Whoever reads is faster than whoever talks. A sentence that comes all at once in the middle of theirs is cut off or never heard, so it waits until they have finished. */
  tell(x) {
    const all = new Int16Array(Math.ceil(x.length / PIECE + 12) * PIECE);
    x.forEach((v, i) => { all[i] = v * 32767; });
    if (this.deaf) this.talked = true;
    this.typed.push(all);
    this.yourTurn();
  }
  yourTurn() {
    if (this.speaks || this.deaf) return;
    for (const all of this.typed.splice(0)) for (let i = 0; i < all.length; i += PIECE) this.up(all.slice(i, i + PIECE));
  }

  up(piece) { this.send({ type: 'client.media.audio_chunk', audio_base64: packed(piece), format: 'audio/wav', sample_rate: UP }); }

  /** What your microphone hears. While they say hello, or ask whether you are still there, the agent throws away whatever comes from you, and "Hello?" is what everybody
   *  says when they pick up a phone. So your words wait here, and go up all at once as soon as somebody listens. */
  mic(piece) {
    if (!this.deaf || !this.stream) { this.up(piece); return; } // without a microphone it is only silence
    this.kept.push(piece);
    if (this.deaf(piece)) this.talked = true;
    if (!this.talked) this.kept.splice(0, this.kept.length - BEFORE);
    this.up(new Int16Array(piece.length)); // the line wants to hear something all the time
  }
  listens() {
    if (this.deaf) {
      this.deaf = null;
      this.talked = false;
      this.kept.splice(0).forEach((piece) => this.up(piece));
    }
    this.yourTurn();
  }

  send(message) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ origin: 'client', timestamp: Date.now() / 1000, ...message })); }

  /** url: the address for this call. start: what they should know before they say hello. */
  dial({ url, start }) {
    if (this.closed) return;
    const to = new URL(url);
    for (const [k, v] of Object.entries({ interaction_type: 'call', input_sample_rate: UP, output_sample_rate: DOWN })) to.searchParams.set(k, v);
    const ws = (this.ws = new WebSocket(to));
    this.next = start.initial_bot_message || '';
    this.deaf = listener();
    ws.onopen = () => { this.send({ type: 'client.action.interaction_start', ...start }); this.live = true; }; // from now on they hear you, and only then do they say hello
    ws.onmessage = (e) => { try { this.hear(JSON.parse(e.data)); } catch (x) { console.error('line', x); } };
    ws.onclose = () => this.end(this.spoke ? 'done' : 'lost');
    this.began = performance.now();
    this.heardAt = this.began;
    this.watch = setInterval(() => {
      const t = performance.now();
      if (this.talking()) this.heardAt = t;
      if (t - this.began > MOST * 1000 || (this.until && this.sound.currentTime > this.free + 1)) this.end('done');
      else if (t - this.heardAt > DEAD * (this.spoke ? 2 : 1) * 1000) this.end(this.spoke ? 'done' : 'lost');
    }, 500);
  }

  hear(m) {
    if (m.type === 'server.system.ping') this.send({ type: 'client.system.pong', event_id: m.event_id });
    if (m.type === 'server.media.audio_chunk' && m.audio_base64) {
      const now = performance.now(), voice = (m.sample_rate ?? DOWN) === DOWN; // while nobody speaks the line sends silence, and that has another rate
      if (voice) {
        if (!this.speaks && this.spoke && !this.next && now - this.quiet > 4000) this.deaf ??= listener(); // no words were announced, so this is "Are you still there?"
        this.quiet = now;
        this.play(samples(m.audio_base64));
      }
      const over = this.speaks && !voice;
      this.speaks = voice;
      if (over) this.listens();
    }
    if (m.type === 'server.event.user_interrupt') { this.hush(); this.next = ''; this.until = 0; } // you were faster, so they never said it
    if (m.type === 'server.event.transcription' && m.content) {
      this.listens(); // this is not the hello any more
      const text = String(m.content);
      if (m.role === 'user') this.on.said?.('you', text);
      else {
        this.next = ownWords(text);
        this.until = 0;
        this.slip = this.next.length < text.trim().length && this.next.length / LETTERS;
        if (this.slip === 0) this.stop(); // nothing but the command
      }
    }
    if (m.type === 'server.action.interaction_end') this.bye();
  }

  /** They have hung up, but their last word is still on its way to your ear. */
  bye() { this.live = false; const why = this.talked ? 'lost' : 'done'; setTimeout(() => this.end(why), Math.max(0, this.free - this.sound.currentTime) * 1000 + 300); } // you were just saying something, and nobody will ever hear it
  /** The same, and whatever still comes nobody should hear. */
  stop() { this.gone = true; this.bye(); }

  play(x) {
    if (!x.length || this.closed || this.gone) return;
    const loud = x.some((v) => Math.abs(v) > 0.015), now = this.sound.currentTime, at = this.free > now ? this.free : now + AHEAD;
    this.pause = loud ? 0 : (this.pause || 0) + 1;
    if (this.until && at > this.until && this.pause > 1) { this.stop(); return; } // the first pause after their own words. The rest is the command
    const piece = this.sound.createBuffer(1, x.length, DOWN);
    piece.copyToChannel(x, 0);
    const node = this.sound.createBufferSource();
    node.buffer = piece;
    node.connect(this.out);
    node.start(at);
    this.free = at + piece.duration;
    this.playing.add(node);
    node.onended = () => this.playing.delete(node);
    if (!loud) return; // a breath between two words
    if (!this.spoke) { this.spoke = true; this.on.up?.(); }
    if (this.next) { this.on.said?.('them', this.next); this.next = ''; if (this.slip) this.until = at + this.slip; }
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
