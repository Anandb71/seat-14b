// Records one short thing you say. Stops by itself when you have been quiet for a moment, or when time is up.
import { phoneIsFor } from './sound.js';

export class Mic {
  static ok() { return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder); }

  /** Resolves with a blob, or null when nothing was said or the recording was cancelled. pause: ms of quiet after which you are done.
   *  With one second the second sentence of many answers was cut off, and somebody who is out of breath needs more. */
  async listen({ most = 12, pause = 1500, onOpen, onLevel } = {}) {
    phoneIsFor('play-and-record');
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { phoneIsFor('playback'); throw e; }
    this.stream = stream;
    if (this.cancelled) { this.release(); return null; } // the permission was given after they had already left
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
    const rec = (this.rec = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : undefined));
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const ear = ctx.createAnalyser();
    ear.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(ear);
    const d = new Uint8Array(ear.fftSize);
    let floor = 4;
    let spoke = 0;
    let quiet = 0;
    const started = performance.now();
    let last = started;
    const timer = setInterval(() => {
      ear.getByteTimeDomainData(d);
      let s = 0;
      for (const v of d) s += (v - 128) ** 2;
      const rms = Math.sqrt(s / d.length);
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (now - started < 350) floor = Math.max(2, Math.min(10, floor * 0.6 + rms * 0.4));
      if (rms > floor * 2.1 + 1.5) { spoke += dt; quiet = 0; } else quiet += dt;
      onLevel?.(Math.min(1, rms / 40));
      if ((spoke > 250 && quiet > pause) || now - started > most * 1000 || (spoke < 250 && now - started > 6000)) this.stop();
    }, 60);
    return new Promise((ok) => {
      rec.onstop = () => {
        clearInterval(timer);
        this.release();
        ctx.close();
        ok(this.cancelled || spoke < 200 ? null : new Blob(chunks, { type: rec.mimeType || type }));
      };
      rec.start();
      onOpen?.();
    });
  }

  release() { this.stream?.getTracks().forEach((t) => t.stop()); phoneIsFor('playback'); }

  stop() { if (this.rec?.state === 'recording') this.rec.stop(); }

  /** Stop and throw the recording away. Nothing is sent. */
  cancel() { this.cancelled = true; this.stop(); this.release(); }
}

export async function toBase64(blob) {
  const b = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
