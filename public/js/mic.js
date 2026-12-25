// Records one short answer. Stops by itself after a second of quiet, or after ten seconds.
export class Mic {
  static ok() { return !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder); }

  async listen(onLevel) {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((t) => MediaRecorder.isTypeSupported(t)) || '';
    const rec = (this.rec = new MediaRecorder(this.stream, type ? { mimeType: type, audioBitsPerSecond: 32000 } : undefined));
    const chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const ear = ctx.createAnalyser();
    ear.fftSize = 1024;
    ctx.createMediaStreamSource(this.stream).connect(ear);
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
      const loud = rms > floor * 2.1 + 1.5;
      if (loud) { spoke += dt; quiet = 0; } else quiet += dt;
      onLevel?.(Math.min(1, rms / 40), loud);
      if ((spoke > 250 && quiet > 950) || now - started > 10000 || (spoke < 250 && now - started > 6000)) this.stop();
    }, 60);
    rec.start();
    return new Promise((ok) => {
      rec.onstop = async () => {
        clearInterval(timer);
        this.stream.getTracks().forEach((t) => t.stop());
        ctx.close();
        const blob = new Blob(chunks, { type: rec.mimeType || type });
        ok(spoke < 200 ? null : blob);
      };
    });
  }

  stop() { if (this.rec?.state === 'recording') this.rec.stop(); }
}

export async function toBase64(blob) {
  const b = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
