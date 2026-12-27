// The cabin around the passenger. The amount of hatching in the picture is the amount of fear in the seat:
// a frightened cabin is cold and scratched all over, a calm one is plain warm paper.

import { mix, clamp, mixColor, noise1, hash } from './ink.js';
import { drawPassenger, drawHand, LOOKS } from './passenger.js';

export const WORLD = { w: 1600, h: 1000, faceX: 742 };

function round(x, y, w, h, r) {
  const p = [];
  for (const [cx, cy, a0] of [[x + w - r, y + r, -0.5], [x + w - r, y + h - r, 0], [x + r, y + h - r, 0.5], [x + r, y + r, 1]]) {
    for (let i = 0; i <= 4; i++) { const a = (a0 + (i / 4) * 0.5) * Math.PI; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  }
  return p;
}

// three weathers: storm, a calm night, the morning after
const TONES = {
  wall: ['#7d97a0', '#a79bb0', '#f1cf9f'],
  deep: ['#5b7682', '#7f7391', '#dfa878'],
  frame: ['#a9bcc0', '#cfc3d0', '#f9e6c5'],
  sky: ['#1d3142', '#2b2f52', '#f3b277'],
  seat: ['#3d5a69', '#4c5a78', '#56707a'],
  cloth: ['#d9e0dc', '#efe6dc', '#fbf0d8'],
  rest: ['#2f434d', '#3d4560', '#4a5b60'],
};
// the calm night has another colour on every flight: out, home, and the one before sunrise
const NIGHTS = {
  2: { wall: '#93adb0', deep: '#668389', frame: '#c3d3d1', sky: '#1c3a4c', seat: '#3f5f78', cloth: '#e9efe6', rest: '#33505f' },
  3: { wall: '#c4a0a2', deep: '#94707e', frame: '#e2ccc8', sky: '#40294f', seat: '#56526f', cloth: '#f3e8dc', rest: '#4a4660' },
};
let night = null;
const tone = (name, calm, dawn) => {
  const [a, b, c] = TONES[name];
  const quiet = night?.[name] || b;
  return dawn > 0 ? mixColor(quiet, c, dawn) : mixColor(a, quiet, calm);
};

/** s: { n, fear, t, look, breath, sleep, talk, blink, flash, dawn, mine, theirs, rise, show, child, sign, tall } */
export function drawScene(pen, id, s) {
  const c = pen.ctx;
  const L = LOOKS[id];
  const { fear, t, flash = 0, dawn = 0 } = s;
  const calm = clamp((1 - fear) * 1.15 - 0.05);
  night = NIGHTS[s.n];

  c.fillStyle = tone('wall', calm, dawn);
  c.fillRect(-120, -120, 1840, 1240);
  const ceil = [[-120, -120], [1720, -120], [1720, 92], [1200, 128], [700, 140], [-120, 178]];
  pen.wash(ceil, tone('deep', calm, dawn));
  pen.hatch(ceil, { angle: 0.12, gap: 22, w: 2, density: 0.12 + fear * 1.1, seed: 20 });
  pen.line([[-120, 178], [700, 140], [1200, 128], [1720, 92]], 5);
  pen.line([[-120, 198], [700, 158], [1200, 145], [1720, 110]], 2.2);
  pen.hatch([[-120, 182], [700, 150], [1720, 116], [1720, 1100], [-120, 1100]], { angle: -0.95, gap: 30, w: 2.1, density: fear * 1.15, seed: 21, len: 0.7 });

  // the small light over the seat
  c.save();
  c.globalAlpha = (0.1 + calm * 0.2) * (1 - s.sleep * 0.7) * (1 - dawn);
  c.fillStyle = '#ffe2a0';
  c.beginPath();
  c.moveTo(900, 112); c.lineTo(960, 110); c.lineTo(1250, 1000); c.lineTo(330, 1000);
  c.fill();
  c.restore();
  const lamp = [[880, 96], [984, 92], [972, 122], [892, 125]];
  pen.wash(lamp, tone('frame', calm, dawn));
  pen.line(lamp, 4, { closed: true });
  pen.wash([[902, 112], [962, 110], [956, 122], [908, 123]], s.sleep > 0.5 && !dawn ? '#8d8494' : '#ffe9ae');

  // fasten seat belt
  c.save();
  c.translate(0, 34);
  const panel = [[1060, 44], [1236, 36], [1240, 98], [1064, 108]];
  pen.wash(panel, '#2b3036');
  pen.line(panel, 4, { closed: true });
  const lit = s.sign ? '#ffb13b' : '#6c6660';
  pen.line([[1090, 88], [1100, 66], [1122, 62], [1136, 84]], 4.4, { color: lit, amp: 0.4 });
  pen.dot(1112, 56, 6.5, lit);
  pen.line([[1092, 74], [1112, 80], [1134, 72]], 4, { color: lit, amp: 0.4 });
  pen.line([[1168, 58], [1214, 56]], 5, { color: lit, amp: 0.4 });
  pen.line([[1168, 74], [1202, 72]], 5, { color: lit, amp: 0.4 });
  c.restore();

  drawWindow(pen, { fear, calm, dawn, flash, t });
  if (s.tall) { // held upright, that one is off the screen. The next one ahead is not
    c.save();
    c.translate(1112, 196); c.scale(0.7, 0.8); c.translate(-116, -196);
    drawWindow(pen, { fear, calm, dawn, flash, t });
    c.restore();
  }

  // the seat
  const back = [[394, 330], [446, 262], [566, 236], [926, 240], [1020, 268], [1066, 340], [1094, 600], [1106, 1100], [346, 1100], [366, 640]];
  pen.wash(back, tone('seat', calm, dawn), { shift: [8, 6] });
  pen.hatch(back, { angle: 1.2, gap: 26, w: 2.2, density: 0.32 + fear * 0.9, seed: 40, color: '#1c2d36' });
  pen.line(back.slice(0, 8), 7);
  pen.line([[346, 1100], [366, 640], [394, 330]], 7);
  const cloth = [[524, 236], [956, 240], [966, 392], [746, 410], [518, 394]];
  pen.wash(cloth, tone('cloth', calm, dawn));
  pen.line([[524, 238], [518, 394], [746, 410], [966, 392], [956, 240]], 3.8);
  for (let i = 0; i < 15; i++) pen.line([[524 + i * 30, 397 + Math.sin(i * 0.22) * 13], [526 + i * 30, 411 + Math.sin(i * 0.22) * 13]], 2.2);

  c.save();
  c.translate(WORLD.faceX, 474);
  c.scale(1.14, 1.14);
  drawPassenger(pen, L, { ...s, fear: s.face ?? fear });
  c.restore();

  // the seat in front
  const front = [[1424, 1100], [1450, 640], [1490, 420], [1550, 372], [1720, 360], [1720, 1100]];
  pen.wash(front, tone('seat', calm, dawn));
  pen.hatch(front, { angle: 1.2, gap: 24, w: 2.2, density: 0.36 + fear, seed: 60, color: '#1c2d36' });
  pen.line([[1424, 1100], [1450, 640], [1490, 420], [1550, 372], [1720, 360]], 7);
  pen.line([[1476, 700], [1600, 690], [1720, 690]], 4);
  pen.line([[1470, 716], [1600, 706], [1720, 706]], 2.4);
  // on the third flight somebody small is holding on to that seat, and copies the one who copies you
  if (s.child !== undefined) {
    c.save();
    c.translate(1532, 372 - s.child * 34);
    c.scale(0.5, 0.5);
    c.rotate(-0.12);
    drawHand(pen, { x: 0, y: 0, skin: '#b98257', sleeve: '#d98c3a', grip: mix(1, s.child, 0.75), mirror: true, fear: fear * 0.6, small: true });
    c.restore();
  }

  // two hands, one armrest
  const rest = [[590, 852], [1000, 836], [1500, 820], [1720, 814], [1720, 960], [1500, 962], [1000, 972], [596, 980], [566, 910]];
  pen.wash(rest, tone('rest', calm, dawn));
  pen.line([[1720, 814], [1500, 820], [1000, 836], [590, 852], [566, 910], [596, 980], [1000, 972], [1720, 960]], 6);
  pen.line([[620, 872], [1000, 856], [1700, 834]], 2.4, { color: 'rgba(255,255,255,.45)' });
  // both hands rise with the breath, yours first and theirs a moment later. This is the whole idea of the picture
  const show = s.show || 0;
  const rise = Math.max(s.rise ?? 0.6, show) * 74;
  const grip = mix(mix(s.theirs, 0.82 + s.theirs * 0.18, clamp(fear * 1.3 - 0.35)), s.theirs, show);
  const y = 830 - s.theirs * rise;
  drawHand(pen, { x: 838, y, skin: L.skin.base, sleeve: L.cloth, pattern: L.top === 'vest' ? L.trim : null, grip: clamp(grip), fear: fear * (1 - show * 0.6), lift: s.breath * 10 });
  drawHand(pen, { x: 1330, y: 822 - s.mine * rise, skin: '#a9764f', sleeve: '#4b6b8c', grip: s.mine, mirror: true, fear: 0 });
  if (L.top === 'saree') for (let i = 0; i < 3; i++) pen.line([[812 - i * 13, y - 46], [822 - i * 13, y], [812 - i * 13, y + 56]], 5, { color: '#d9a531', amp: 0.4 });
}

function drawWindow(pen, { fear, calm, dawn, flash, t }) {
  const c = pen.ctx;
  const win = round(152, 232, 262, 366, 116);
  const frame = round(116, 196, 334, 438, 148);
  pen.wash(frame, tone('frame', calm, dawn));
  pen.line(frame, 5, { closed: true });
  pen.wash(win, flash > 0.05 ? mixColor('#2b2f52', '#eef4f2', clamp(flash)) : tone('sky', calm, dawn));
  c.save();
  pen.path(win, { amp: 0.4 });
  c.clip();
  if (dawn > 0) {
    c.globalAlpha = dawn;
    pen.dot(330, 470, 46, '#fdf0c4');
    c.globalAlpha = 1;
  } else if (calm > 0.35) {
    c.globalAlpha = clamp((calm - 0.35) * 2);
    for (let i = 0; i < 16; i++) pen.dot(170 + hash(i * 2.3) * 230, 250 + hash(i * 5.1) * 210, 1.6 + hash(i * 8.8) * 1.9 + Math.sin(t * 1.4 + i) * 0.5, '#f6edcf');
    pen.dot(212, 318, 25, '#f8ecc6');
    pen.dot(223, 311, 22, tone('sky', calm, dawn));
    c.globalAlpha = 1;
  }
  const cloud = clamp((calm - 0.4) * 2 + dawn);
  if (cloud > 0) {
    c.globalAlpha = cloud;
    const day = ['#fbe3c0', '#f7cfa4', '#f1bd90'];
    const night = ['#6b6a8e', '#585a80', '#474a70'];
    for (let i = 0; i < 3; i++) {
      const y = 500 + i * 34;
      const d = Math.sin(t * 0.11 + i * 1.7) * 12;
      const p = [[110, y + 22], [168 + d, y - 8], [226 + d, y + 6], [290 + d, y - 16], [352 + d, y + 4], [430, y - 6], [440, 660], [110, 660]];
      pen.wash(p, mixColor(night[i], day[i], dawn));
      pen.line(p.slice(0, 6), 2.2);
    }
    c.globalAlpha = 1;
  }
  const rain = clamp(fear * 1.4 - 0.3) * (1 - dawn);
  for (let i = 0; i < 46 * rain; i++) {
    const x = 112 + hash(i * 3.7) * 380;
    const y = 180 + ((hash(i * 9.1) + t * (1.3 + hash(i) * 0.7)) % 1) * 460;
    pen.line([[x + 22, y - 44], [x, y]], 2.2, { color: '#a9c4cf', amp: 0.2, step: 30 });
  }
  if (flash > 0.35) pen.line([[236, 206], [272, 292], [244, 304], [298, 410], [272, 416], [314, 540]], 9 * flash, { color: '#fff9d8', step: 60, amp: 1.5 });
  c.restore();
  pen.line(win, 6, { closed: true });
  pen.hatch([[116, 420], [152, 430], [164, 560], [232, 632], [162, 610], [124, 542]], { angle: 0.8, gap: 9, w: 1.8, density: 0.6 + fear * 0.5, seed: 31 });
}

/** Fit the drawing to any screen. Tall phones see the face and both hands, wide screens see the whole row. */
export function frameFor(w, h) {
  if (w / h > 1.15) {
    const k = Math.max(w / WORLD.w, h / WORLD.h);
    const wide = w / k;
    const x = clamp(WORLD.faceX + 70 - wide / 2, 0, WORLD.w - wide);
    // a low window on a laptop shows less of the ceiling, down to a finger above the hair, so that the bar has its place under the hands
    const y = Math.max((WORLD.h - h / k) * 0.62, Math.min(195, 902 - (h - 36) / k));
    return { k, x, y, bottom: h };
  }
  const wide = Math.min(1000, 880 + Math.max(0, (w / h - 0.5) * 500));
  const k = w / wide;
  return { k, x: 850 - wide / 2, y: 56, bottom: Math.min(h, (WORLD.h - 40) * k) };
}

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.sharp = 1; // goes down on a phone that cannot keep up
    this.size();
  }

  size() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2) * this.sharp;
    this.w = r.width;
    this.h = r.height;
    this.dpr = dpr;
    this.frame = frameFor(r.width, r.height);
    const [w, h] = [Math.round(r.width * dpr), Math.round(r.height * dpr)];
    if (this.canvas.width === w && this.canvas.height === h) return false;
    this.canvas.width = w;
    this.canvas.height = h;
    return true;
  }

  /** Where a point of the picture is on the screen, in css pixels. */
  at(x, y) {
    const f = this.frame;
    return [(x - f.x) * f.k, (y - f.y) * f.k];
  }

  draw(pen, id, s, shake = 0) {
    const c = this.ctx;
    const f = this.frame;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.save();
    c.translate(this.w / 2, this.h / 2);
    c.rotate(noise1(s.t * 5.1 + 40) * shake * 0.0035);
    c.scale(1 + shake * 0.004, 1 + shake * 0.004);
    c.translate(-this.w / 2, -this.h / 2);
    c.translate(noise1(s.t * 8.3) * shake * 5, noise1(s.t * 9.7 + 9) * shake * 7);
    c.scale(f.k, f.k);
    c.translate(-f.x, -f.y);
    drawScene(pen, id, { ...s, tall: this.w / this.h <= 1.15 });
    c.restore();
  }
}
