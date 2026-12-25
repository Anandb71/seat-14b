// Just enough signal processing to ask one question of a voice clip: how frightened does it sound?
// Loudness, pitch and speaking rate all fall as a voice calms down, so the recorder can check that they do.

export function readWav(buf) {
  let o = 12;
  let fmt = null;
  while (o + 8 <= buf.length) {
    const id = buf.toString('latin1', o, o + 4);
    const size = buf.readUInt32LE(o + 4);
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(o + 10), rate: buf.readUInt32LE(o + 12), bits: buf.readUInt16LE(o + 22) };
    if (id === 'data') {
      const end = Math.min(buf.length, o + 8 + size);
      const n = Math.floor((end - o - 8) / 2 / fmt.channels);
      const x = new Float32Array(n);
      for (let i = 0; i < n; i++) x[i] = buf.readInt16LE(o + 8 + i * 2 * fmt.channels) / 32768;
      return { x, rate: fmt.rate };
    }
    o += 8 + size + (size % 2);
  }
  throw new Error('not a PCM wav file');
}

const median = (a) => (a.length ? [...a].sort((p, q) => p - q)[a.length >> 1] : 0);

/** Pitch of one frame by normalised autocorrelation, 0 when the frame is not voiced. */
function pitch(x, at, size, rate, lo = 75, hi = 480) {
  let best = 0;
  let lag = 0;
  let e0 = 0;
  for (let i = 0; i < size; i++) e0 += x[at + i] * x[at + i];
  if (e0 / size < 1e-5) return 0;
  const min = Math.floor(rate / hi);
  const max = Math.floor(rate / lo);
  const r = new Float32Array(max + 2);
  for (let l = min; l <= max; l++) {
    let s = 0;
    let e1 = 0;
    for (let i = 0; i < size - l; i += 2) {
      s += x[at + i] * x[at + i + l];
      e1 += x[at + i + l] * x[at + i + l] + x[at + i] * x[at + i];
    }
    r[l] = e1 ? (2 * s) / e1 : 0;
    if (r[l] > best) best = r[l];
  }
  if (best < 0.55) return 0;
  for (let l = min + 1; l < max; l++) if (r[l] > best * 0.88 && r[l] >= r[l - 1] && r[l] >= r[l + 1]) { lag = l; break; }
  return lag ? rate / lag : 0;
}

export function measure(buf, text = '') {
  const { x, rate } = readWav(buf);
  const hop = Math.round(rate * 0.01);
  const size = Math.round(rate * 0.045);
  const db = [];
  for (let i = 0; i + hop <= x.length; i += hop) {
    let s = 0;
    for (let k = 0; k < hop; k++) s += x[i + k] * x[i + k];
    db.push(10 * Math.log10(s / hop + 1e-10));
  }
  const peak = Math.max(...db);
  const on = db.map((d) => d > peak - 32);
  const first = on.indexOf(true);
  const last = on.lastIndexOf(true);
  const speech = on.filter(Boolean).length * 0.01;
  const loud = 10 * Math.log10(db.filter((_, i) => on[i]).reduce((a, d) => a + 10 ** (d / 10), 0) / Math.max(1, speech * 100));
  const f0 = [];
  for (let i = first; i <= last; i += 2) if (on[i] && (i * hop) + size < x.length) { const p = pitch(x, i * hop, size, rate); if (p) f0.push(p); }
  const f = median(f0);
  const spread = f ? Math.sqrt(f0.reduce((a, p) => a + (12 * Math.log2(p / f)) ** 2, 0) / f0.length) : 0;
  const letters = (text.match(/[\p{L}\p{M}]/gu) || []).length;
  return {
    seconds: +(x.length / rate).toFixed(2),
    speech: +speech.toFixed(2),
    start: +(first * 0.01).toFixed(2),
    end: +((last + 1) * 0.01).toFixed(2),
    db: +loud.toFixed(1),
    f0: Math.round(f),
    f0spread: +spread.toFixed(1),
    voiced: +(f0.length / Math.max(1, (last - first) / 2)).toFixed(2),
    rate: +(letters / Math.max(0.1, speech)).toFixed(1),
  };
}

const words = (s) => String(s).normalize('NFC').toLowerCase().replace(/<[^>]*>|\[[^\]]*\]/g, ' ').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);

/** Letter level match between what was written and what Saaras heard, 0 to 1. Forgiving about spaces and spelling. */
export function sameWords(written, heard) {
  const a = words(written).join('');
  const b = words(heard).join('');
  if (!a.length) return 1;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return Math.max(0, 1 - prev[b.length] / Math.max(a.length, b.length));
}
