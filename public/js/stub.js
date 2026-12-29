// The two things you keep: a chart of the flight, and a stub you can save as a picture.
import { Pen } from './ink.js';
import { drawScene } from './scene.js';
import { km, pairs } from './log.js';
import { sheet } from './paper.js';

// the hands of the other scripts, see style.css. A browser only fetches the ones whose letters are in the picture
const SCRIPTS = ['Kavivanar', 'Chilanka', 'Farsan', '"Baloo Paaji"', '"Baloo Bhaina"', '"Akaya Telivigala"', '"Akaya Kanadaka"', 'Atma'];
const HAND = `Kalam, ${SCRIPTS.join(', ')}`;

const BLUE = '#2f5673';
const PALE = '#7f9bab'; // the same, a while ago
const RED = '#b63a26';

/** Your pace and their fear, on the same clock. */
export function chart(canvas, sum, name, theirs) {
  const w = canvas.clientWidth || 460;
  const h = canvas.clientHeight || 190;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const c = canvas.getContext('2d');
  c.scale(dpr, dpr);
  drawChart(c, w, h, sum, name, 'your pace', theirs);
}

function drawChart(c, w, h, sum, name, note, theirs) {
  const pen = new Pen(c);
  pen.begin(0.02, 2);
  const L = 8;
  const R = w - 8;
  const T = 30;
  const B = h - 24;
  const end = Math.max(sum.seconds, 20);
  const X = (t) => L + (Math.min(t, end) / end) * (R - L);
  const F = (f) => B - (f / 100) * (B - T);
  const P = (bpm) => B - ((Math.min(24, Math.max(4, bpm)) - 4) / 20) * (B - T);
  pen.line([[L, B], [w / 2, B + 1], [R, B]], 2.4);

  // fear: hatched underneath, scratchier where it was worse
  const pts = [];
  for (const p of sum.history) { if (pts.length) pts.push([X(p.t), pts.at(-1)[1]]); pts.push([X(p.t), F(p.fear)]); }
  pts.push([R, pts.at(-1)[1]]);
  const smooth = [];
  for (let i = 0; i <= 60; i++) {
    const x = L + ((R - L) * i) / 60;
    let y = pts[0][1];
    let n = 0;
    let s = 0;
    for (let k = -3; k <= 3; k++) { const q = x + k * (R - L) * 0.012; for (const p of pts) { if (p[0] <= q) y = p[1]; else break; } s += y; n++; }
    smooth.push([x, s / n]);
  }
  pen.hatch([...smooth.filter((_, i) => i % 3 === 0), [R, B], [L, B]], { angle: -0.95, gap: 9, w: 1.3, density: 0.8, color: 'rgba(182,58,38,.42)', raw: true, amp: 0 });
  pen.line(smooth.filter((_, i) => i % 2 === 0), 3.6, { color: RED, taper: 0.2 });

  c.font = theirs ? `14px ${HAND}` : '700 12px "B612 Mono", monospace';
  c.textBaseline = 'alphabetic';
  c.fillStyle = RED;
  const fears = theirs?.fear || `${name}'s fear (story)`;
  c.fillText(fears, L, 14);
  const mine = theirs?.you || (sum.curve?.length > 40 ? 'your breath' : note);
  const under = c.measureText(fears).width + c.measureText(mine).width + 14 > R - L ? 31 : 14; // on a narrow phone there is no room for both in one row

  let before = '';
  const good = sum.cycles.filter((x) => x.total > 1.2 && x.total < 20);
  if (sum.curve?.length > 40) { // with the phone on your belly this is not a count but your breath itself
    const deep = sum.curve.map(([, h]) => Math.abs(h)).sort((a, b) => a - b)[Math.floor(sum.curve.length * 0.92)] || 1;
    const room = (B - T) * 0.24;
    const wave = sum.curve.filter((_, i) => i % 2 === 0).map(([t, h]) => [X(t), B - (B - T) * 0.32 - Math.max(-1.2, Math.min(1.2, h / deep)) * room]);
    pen.line(wave, 2.3, { color: BLUE, taper: 0.1, raw: true, amp: 0.3 });
    c.fillStyle = BLUE;
    c.textAlign = 'right';
    c.fillText(mine, R, under);
    c.textAlign = 'left';
  } else if (good.length >= 3) {
    const line = good.map((x) => [X(x.at - x.total / 2), P(60 / x.total)]);
    const then = pairs(sum.was?.beats).filter(([t, pace]) => pace < 50 && t - 30 / pace < end).map(([t, pace]) => [X(t - 30 / pace), P(pace)]); // how it went last time, behind tonight
    if (then.length > 2) dashes(pen, then, PALE);
    pen.line(line, 2.6, { color: BLUE, taper: 0.1 });
    for (const [x, y] of line) pen.dot(x, y, 4.6, BLUE);
    c.fillStyle = BLUE;
    c.textAlign = 'right';
    c.fillText(mine, R, under);
    c.textAlign = 'left';
    if (then.length > 2) before = theirs?.last || 'last time';
  }
  c.fillStyle = '#6d6150';
  c.font = `${theirs ? 12.5 : 11}px "B612 Mono", ${HAND}, monospace`;
  c.fillText(theirs?.off || 'take off', L, h - 7);
  c.textAlign = 'right';
  c.fillText(theirs?.long || `${sum.seconds} s`, R, h - 7);
  c.textAlign = 'left';
  if (!before) return;
  const wide = c.measureText(before).width; // in the middle, where there is room on every phone
  c.fillStyle = '#54707f'; // a little darker than its line, because it has to be read
  c.fillText(before, (L + R - wide) / 2 + 15, h - 7);
  dashes(pen, [[(L + R - wide) / 2 - 15, h - 11], [(L + R - wide) / 2 + 9, h - 11]], PALE);
}

/** A line of short strokes along some points. */
function dashes(pen, points, color, dash = 6, gap = 5) {
  let left = dash, on = true, stroke = [points[0]];
  for (let i = 1; i < points.length; i++) {
    let [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    let far = Math.hypot(x1 - x0, y1 - y0);
    while (far > left) {
      const k = left / far;
      [x0, y0] = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
      if (on) pen.line([...stroke, [x0, y0]], 2.2, { color, raw: true, amp: 0.2, taper: 0.1 });
      stroke = [[x0, y0]];
      far -= left;
      on = !on;
      left = on ? dash : gap;
    }
    left -= far;
    stroke.push([x1, y1]);
  }
  if (on && stroke.length > 1) pen.line(stroke, 2.2, { color, raw: true, amp: 0.2, taper: 0.1 });
}

const wrap = (c, text, x, y, max, lh, most = 3) => {
  const out = [];
  let line = '';
  for (const word of text.split(' ')) {
    const t = line ? `${line} ${word}` : word;
    if (c.measureText(t).width > max && line) { out.push(line); line = word; } else line = t;
  }
  out.push(line);
  out.slice(0, most).forEach((l, i) => c.fillText(l, x, y + i * lh));
  return y + Math.min(out.length, most) * lh;
};

/** One line, written as large as it fits. */
function fit(c, text, x, y, max, size, font = HAND) {
  do c.font = `${size}px ${font}`; while (c.measureText(text).width > max && --size > 15);
  c.fillText(text, x, y, max);
}

/** The photo you held up, as a print between you and them. */
async function pinned(c, src, words = '') {
  const img = new Image();
  img.src = src;
  await img.decode();
  const k = 300 / Math.max(img.naturalWidth, img.naturalHeight);
  const [w, h] = [img.naturalWidth * k, img.naturalHeight * k];
  c.save();
  c.translate(1080 - 56 - w / 2, 640 - h / 2);
  c.rotate(0.07);
  c.fillStyle = 'rgba(23,19,15,.32)';
  c.fillRect(-w / 2 - 6, -h / 2 - 4, w + 30, h + 54);
  c.fillStyle = '#fffaf0';
  c.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 52);
  c.strokeStyle = '#17130f';
  c.lineWidth = 5;
  c.strokeRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 52);
  c.drawImage(img, -w / 2, -h / 2, w, h);
  c.fillStyle = '#17130f';
  c.font = `23px ${HAND}`;
  c.textAlign = 'center';
  c.fillText(words, 0, h / 2 + 27, w);
  c.restore();
}

/** What you did, in one line. Whoever gets the picture after a workout wants to see the two numbers. */
export function facts(sum) {
  const [first, last] = [Math.round(sum.paceStart), Math.round(sum.paceEnd)];
  if (sum.paceStart && first - last > 1) return `${sum.worked ? 'After a workout' : `${km(sum.seconds)} km flown`}, ${first} to ${last} breaths a minute`;
  return `${km(sum.seconds)} km flown${sum.breaths ? `, ${sum.breaths} breaths` : ''}`;
}

/** The stub as a picture, 1080 by 1350, drawn from scratch. name: whoever sat next to you, in the letters of the page. theirs: the words on it, when it is not an English one. */
export async function stubImage({ id, who, name, sum, title, quote, quiet, answer, english, print, caption, theirs }) {
  const sample = `${title} ${name} ${quote || ''} ${answer || ''} ${Object.values(theirs || {}).join(' ')}`;
  await Promise.all(['700 66px "B612 Mono"', '22px "B612 Mono"', '700 40px Kalam', '32px Kalam', ...SCRIPTS.map((x) => `32px ${x}`)].map((f) => document.fonts.load(f, sample)));
  const cv = document.createElement('canvas');
  cv.width = 1080;
  cv.height = 1350;
  const c = cv.getContext('2d');
  c.fillStyle = '#5b7682';
  c.fillRect(0, 0, 1080, 1350);
  const pen = new Pen(c);
  c.save();
  c.beginPath();
  c.rect(0, 0, 1080, 760);
  c.clip();
  c.scale(0.86, 0.86);
  c.translate(-140, -60);
  pen.begin(0.02, 4);
  drawScene(pen, id, { fear: 0.02, t: 3, look: [0, 0], breath: 0.3, sleep: sum.passengerAsleep ? 1 : 0, talk: 0, blink: 0, flash: 0, dawn: 0, mine: 0.05, theirs: 0.05, sign: false });
  c.restore();
  if (print) await pinned(c, print, caption);

  c.save();
  c.translate(48, 690);
  c.rotate(-0.012);
  pen.begin(0.1, 7);
  const W = 984;
  const H = 612;
  const p = sheet(W, H, 12);
  pen.wash(p, 'rgba(23,19,15,.3)', { shift: [9, 11] });
  pen.wash(p, '#f7eedb');
  pen.line(p, 6, { closed: true });
  c.fillStyle = '#6d6150';
  c.font = theirs ? `27px ${HAND}` : '22px "B612 Mono"';
  c.fillText(theirs?.stub || 'BOARDING PASS, PASSENGER COPY', 44, 56);
  c.fillStyle = '#17130f';
  c.font = '700 66px "B612 Mono"';
  c.fillText(who.from[0], 42, 128);
  const dash = 42 + c.measureText(who.from[0]).width + 20;
  pen.line([[dash, 106], [dash + 28, 105], [dash + 56, 106]], 6);
  c.fillText(who.to[0], dash + 76, 128);
  c.textAlign = 'right';
  c.fillText('14B', W - 44, 128);
  c.textAlign = 'left';
  c.font = `700 40px ${HAND}`;
  let y = wrap(c, title, 44, 192, W - 88, 48, 2);
  c.save();
  c.translate(40, y - 14);
  c.scale(1.62, 1.62);
  drawChart(c, (W - 84) / 1.62, 132, sum, name, 'your pace, from your presses', theirs);
  c.restore();
  y += 226;
  if (quote || print || quiet) {
    c.fillStyle = '#17130f';
    fit(c, print ? (theirs ? '' : 'You held up a photo.') : quiet ? theirs?.quiet || 'You said nothing.' : `${theirs?.me || 'You'}: ${quote}`, 44, y, W - 88, 32); // the photo itself is pinned above
    if (answer) fit(c, `${name}: ${answer}`, 44, y + 40, W - 88, 32);
    c.fillStyle = '#6d6150';
    if (answer && english && english !== answer && y < H - 120) fit(c, english, 44, y + 69, W - 88, 22); // so that whoever gets the picture gets the joke
  }
  c.fillStyle = '#6d6150';
  fit(c, theirs?.facts || facts(sum), 44, H - 30, 560, theirs ? 25 : 20, theirs ? HAND : '"B612 Mono"');
  c.textAlign = 'right';
  c.font = '700 27px "B612 Mono"'; // this is all that somebody has who gets the picture without a word
  c.fillStyle = RED;
  c.fillText(/^(localhost|127\.|192\.168\.)/.test(location.host) ? 'Seat 14B' : location.host, W - 44, H - 29);
  c.restore();
  return new Promise((ok) => cv.toBlob(ok, 'image/png'));
}
