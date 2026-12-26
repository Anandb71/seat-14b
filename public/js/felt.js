// How you feel after a flight, as four scribbles. One tap for your own logbook. How often each one is picked is counted, by whom is not.
import { Pen } from './ink.js';
import { put } from './tongue.js';

/** From the tightest knot to a nearly flat line. knots: loops, r: how big they are. */
export const FELT = {
  tight: { word: 'tenser', knots: 8, r: 13 },
  same: { word: 'the same', knots: 5, r: 10 },
  loose: { word: 'a bit calmer', knots: 3, r: 6, looser: true },
  easy: { word: 'much calmer', knots: 1.5, r: 3, looser: true },
};

function scribble(canvas, { knots, r }) {
  const w = 64;
  const h = 34;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  const pen = new Pen(c);
  pen.begin(0.02, 3);
  const steps = Math.ceil(knots * 9);
  const line = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i / steps) * knots * Math.PI * 2;
    return [r + 3 + (w - 2 * r - 6) * (i / steps) - r * Math.sin(a), h / 2 + r * Math.cos(a) * (0.86 + 0.14 * Math.sin(a * 0.37))];
  });
  pen.line(line, 2.3, { taper: 0.05, amp: 0.2 });
}

/** Puts the four scribbles into a fieldset. pick(key) is called when one is chosen. */
export function feltPicker(box, pick) {
  for (const b of box.querySelectorAll('button')) b.remove();
  put(box.querySelector('legend'), 'felt', 'And you? Since take off you feel');
  for (const [key, f] of Object.entries(FELT)) {
    const b = document.createElement('button');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    const word = document.createElement('span');
    put(word, `felt_${key}`, f.word);
    b.append(canvas, word);
    b.onclick = () => {
      for (const x of box.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
      pick(key);
    };
    box.append(b);
    scribble(canvas, f);
  }
}
