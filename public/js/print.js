// A photo becomes a drawing in the same ink as everything else here. The photo itself is never kept, only this.
import { noise1 } from './ink.js';

let [W, H] = [264, 198]; // lying or standing, like the photo
const PAPER = [247, 238, 219];
const INK = '#17130f';

/** Any picture, cut to size, with its middle in the middle. */
function cut(img, w, h) {
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [w, h];
  const c = cv.getContext('2d', { willReadFrequently: true });
  const [iw, ih] = [img.naturalWidth || img.width, img.naturalHeight || img.height];
  const s = Math.max(w / iw, h / ih);
  c.fillStyle = '#fff'; // some pictures are see-through
  c.fillRect(0, 0, w, h);
  c.imageSmoothingQuality = 'high';
  c.drawImage(img, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s);
  return [cv, c];
}

/** The same numbers, blurred over a square with r on every side. */
function blur(src, r) {
  const pass = (from, wide, high, step, line) => {
    const out = new Float32Array(from.length);
    for (let l = 0; l < high; l++) {
      const at = (k) => from[l * line + Math.min(wide - 1, Math.max(0, k)) * step];
      let sum = 0;
      for (let k = -r; k <= r; k++) sum += at(k);
      for (let k = 0; k < wide; k++) {
        out[l * line + k * step] = sum / (2 * r + 1);
        sum += at(k + r + 1) - at(k - r);
      }
    }
    return out;
  };
  return pass(pass(src, W, H, 1, W), H, W, W, 1);
}

/** How dark every spot is, from 0 to 1. The range is stretched, and every spot is compared with what is around it,
 *  so that a photo of a dim kitchen works as well as one taken at noon. */
function shades(c) {
  const { data } = c.getImageData(0, 0, W, H);
  const raw = new Float32Array(W * H);
  for (let i = 0; i < raw.length; i++) raw[i] = 1 - (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) / 255;
  const soft = blur(raw, 1);
  const around = blur(soft, 22);
  const sorted = Float32Array.from(soft).sort();
  const [low, high] = [sorted[Math.floor(sorted.length * 0.03)], sorted[Math.floor(sorted.length * 0.97)]];
  const span = Math.max(0.12, high - low);
  return soft.map((v, i) => Math.min(1, Math.max(0, ((v - low) * 0.62 + (v - around[i]) * 0.75) / span + 0.12)));
}

/** Flat colours in a few steps of light, as if somebody had coloured it in with three pencils. */
function wash(img, c) {
  const [small] = cut(img, W / 3, H / 3);
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [W, H];
  const d = cv.getContext('2d', { willReadFrequently: true });
  d.imageSmoothingQuality = 'high';
  d.drawImage(small, 0, 0, W, H);
  const px = d.getImageData(0, 0, W, H);
  const light = (i) => px.data[i] * 0.299 + px.data[i + 1] * 0.587 + px.data[i + 2] * 0.114;
  let [low, high] = [255, 0];
  for (let i = 0; i < px.data.length; i += 40) { low = Math.min(low, light(i)); high = Math.max(high, light(i)); }
  for (let i = 0; i < px.data.length; i += 4) {
    const l = light(i);
    const step = Math.round(((l - low) / Math.max(40, high - low)) * 5) / 5;
    for (let k = 0; k < 3; k++) px.data[i + k] = (70 + step * 185 + (px.data[i + k] - l) * 1.45) * (PAPER[k] / 255);
  }
  d.putImageData(px, 0, 0);
  c.drawImage(cv, 0, 0);
}

/** The drawing, on a canvas of its own, four by three or three by four. */
export function engrave(img) {
  [W, H] = (img.naturalHeight || img.height) > (img.naturalWidth || img.width) ? [198, 264] : [264, 198];
  const [, c] = cut(img, W, H);
  const dark = shades(c);
  const at = (x, y) => dark[Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))];
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [W * 2, H * 2];
  const o = cv.getContext('2d');
  o.scale(2, 2);
  wash(img, o);
  o.strokeStyle = o.fillStyle = INK;
  o.lineCap = 'round';
  // three layers of strokes, one more for every step into the dark
  for (const [angle, gap, from, width] of [[-0.95, 4.4, 0.5, 0.8], [0.55, 4.8, 0.7, 0.85], [-0.2, 4.2, 0.86, 1]]) {
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    const reach = Math.hypot(W, H) / 2;
    o.lineWidth = width;
    o.beginPath();
    for (let off = -reach; off < reach; off += gap) {
      let on = false;
      for (let s = -reach; s < reach; s += 2.4) {
        const wob = noise1(off * 3.7 + s * 0.05) * 1.3;
        const [x, y] = [W / 2 + dx * s - dy * (off + wob), H / 2 + dy * s + dx * (off + wob)];
        const yes = x > 0 && y > 0 && x < W && y < H && at(x, y) > from + noise1(s * 0.31 + off * 9.1) * 0.06;
        if (yes) { if (on) o.lineTo(x, y); else o.moveTo(x, y); }
        on = yes;
      }
    }
    o.stroke();
  }
  // and the outlines, where light and dark meet
  const edge = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    const gx = dark[i - W + 1] + 2 * dark[i + 1] + dark[i + W + 1] - dark[i - W - 1] - 2 * dark[i - 1] - dark[i + W - 1];
    const gy = dark[i + W - 1] + 2 * dark[i + W] + dark[i + W + 1] - dark[i - W - 1] - 2 * dark[i - W] - dark[i - W + 1];
    edge[i] = Math.sqrt(gx * gx + gy * gy);
  }
  const strong = Math.max(0.55, Float32Array.from(edge).sort()[Math.floor(edge.length * 0.915)]);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const e = edge[y * W + x] / strong;
    if (e > 1) { o.globalAlpha = Math.min(1, 0.35 + (e - 1) * 1.2); o.fillRect(x - 0.35, y - 0.35, 1.35, 1.35); }
  }
  o.globalAlpha = 1;
  return cv;
}

/** The drawing as a print with a white edge, and what is on it in a few words, like in an album. */
export function polaroid(src, title = '') {
  const f = document.createElement('figure');
  f.className = 'photo';
  const [img, words] = [document.createElement('img'), document.createElement('figcaption')];
  img.src = src;
  img.alt = 'The photo you held up, drawn in ink';
  words.textContent = title;
  f.append(img, words);
  return f;
}

/** A picture you picked: a small copy to be looked at, the drawing, and a smaller drawing for the logbook. Throws when it will not open. */
export async function develop(file) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const [w, h] = [img.naturalWidth, img.naturalHeight];
    const k = Math.min(1, 1024 / Math.max(w, h)); // enough to read the small print on a medal
    const [copy] = cut(img, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))); // drawn again, so where and when it was taken stays behind
    const print = engrave(img);
    const small = document.createElement('canvas');
    [small.width, small.height] = [W, H];
    small.getContext('2d').drawImage(print, 0, 0, W, H);
    let photo = copy.toDataURL('image/jpeg', 0.8);
    for (let q = 0.65; photo.length > 450_000 && q > 0.2; q -= 0.15) photo = copy.toDataURL('image/jpeg', q); // a tree full of leaves
    return { photo: photo.split(',')[1], print: print.toDataURL('image/jpeg', 0.8), small: small.toDataURL('image/jpeg', 0.7) };
  } finally { URL.revokeObjectURL(url); }
}
