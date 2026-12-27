// The passengers, drawn by hand in numbers. Origin is the bridge of the nose, units are about a pixel in a
// 1600 by 1000 picture. One skeleton, four people: hair, clothes, wrinkles and noses change, the way they
// are frightened does not.

import { mix, clamp, noise1 } from './ink.js';

export const LOOKS = {
  murugan: {
    skin: { base: '#b9784d', shade: '#8f5636', blush: '#cf6a4a' }, w: 1, h: 1, old: 1,
    hair: 'bald', hairColor: '#dcd8cc', hairInk: '#55504a', brow: 11, moustache: true, specs: 'round',
    top: 'vest', cloth: '#efe6cf', trim: '#6d8fa3', over: '#8c3b32', overInk: '#5e221d',
  },
  iqbal: {
    skin: { base: '#cf9a6c', shade: '#a56f49', blush: '#d97b58' }, w: 0.93, h: 1.05, old: 1,
    hair: 'cap', hairColor: '#ece8dd', hairInk: '#6b665c', brow: 9, beard: true, specs: null,
    top: 'sadri', cloth: '#f3ecd8', trim: '#c9b98e', over: '#3f6353', overInk: '#233c32',
  },
  leela: {
    skin: { base: '#c58a5c', shade: '#9a6240', blush: '#d4735a' }, w: 0.95, h: 0.98, old: 0.8, lashes: true,
    hair: 'bun', hairColor: '#4a4540', hairStreak: '#cfc9bd', hairInk: '#201c19', brow: 6.5, specs: 'oval', bindi: '#7a1f1f', studs: true,
    top: 'saree', cloth: '#7c2f3a', trim: '#d9a531', over: '#f6eed9', overInk: '#cbb98f',
  },
  naina: {
    skin: { base: '#d3a075', shade: '#ab7550', blush: '#e07f68' }, w: 0.92, h: 0.96, old: 0, lashes: true,
    hair: 'messy', hairColor: '#2c2320', hairStreak: '#54423a', hairInk: '#120d0b', brow: 8, specs: null, studs: true,
    top: 'hoodie', cloth: '#e0a02c', trim: '#f7eccd', over: '#e0a02c', overInk: '#a86f12',
  },
};

const HEAD = [[0, -172], [58, -165], [104, -128], [124, -62], [123, 4], [110, 66], [84, 122], [44, 156], [0, 164], [-42, 156], [-82, 122], [-110, 66], [-124, 4], [-125, -62], [-106, -128], [-60, -165]];
const flip = (p) => p.map(([x, y]) => [-x, y]);
const both = (fn) => { fn(-1); fn(1); };

export function drawPassenger(pen, L, s) {
  const c = pen.ctx;
  const { fear, look = [0.3, 0], breath = 0, sleep = 0, lids = 0, yawn = 0, talk = 0, t = 0, blink = 0 } = s;
  const calm = 1 - fear;
  const up = breath * 15 + fear * 11;
  const { skin } = L;
  const head = HEAD.map(([x, y]) => [x * L.w, y * L.h]);

  // ------------------------------------------------ things behind the head
  const tilt = sleep * 0.36 + noise1(t * 7.3) * fear * 0.03;
  const place = () => {
    c.translate(sleep * 46 + noise1(t * 9.1) * fear * 4, 150 + sleep * 48 - up * 0.45);
    c.rotate(tilt);
    c.translate(0, -150);
  };
  if (L.hair === 'bun' || L.hair === 'messy') {
    c.save();
    place();
    const back = L.hair === 'bun'
      ? [[-120, -110], [-60, -186], [20, -194], [98, -160], [134, -80], [134, 20], [112, 84], [-112, 84], [-136, 10], [-138, -60]]
      : [[-128, -100], [-70, -190], [10, -202], [96, -170], [142, -84], [150, 40], [158, 150], [112, 196], [70, 150], [-74, 150], [-124, 200], [-160, 140], [-150, 30], [-146, -50]];
    pen.wash(back, L.hairColor);
    pen.line(back, 5, { closed: true });
    if (L.hair === 'bun') {
      const bun = [[92, -150], [132, -176], [176, -152], [186, -104], [152, -72], [112, -88]];
      pen.wash(bun, L.hairColor);
      pen.line(bun, 4.6, { closed: true });
      for (let i = 0; i < 4; i++) pen.line([[108 + i * 14, -146 + i * 4], [130 + i * 12, -118], [122 + i * 12, -90]], 2, { color: L.hairStreak });
    } else {
      for (let i = 0; i < 7; i++) pen.line([[-140 + i * 3, 40 + i * 6], [-138 + i * 6, 110], [-128 + i * 7, 176 - i * 6]], 2.2, { color: L.hairStreak });
      for (let i = 0; i < 6; i++) pen.line([[136 - i * 3, 40 + i * 6], [140 - i * 6, 104], [128 - i * 6, 172 - i * 6]], 2.2, { color: L.hairStreak });
    }
    c.restore();
  }

  // ------------------------------------------------ body
  c.save();
  c.translate(0, -up * 0.55);
  const slim = L.top === 'saree' || L.top === 'hoodie' ? 0.88 : 1;
  const sh = (x) => x * slim;
  const body = [[-64, 206], [sh(-150), 238 - up * 0.5], [sh(-252), 292 - up], [sh(-318), 392], [sh(-338), 560], [sh(-336), 760], [sh(336), 760], [sh(336), 560], [sh(312), 392], [sh(246), 292 - up], [sh(146), 238 - up * 0.5], [62, 206], [0, 226]];
  pen.wash(body, L.cloth, { shift: [7, 5] });

  if (L.top === 'vest') {
    c.save(); pen.path(body); c.clip();
    for (let x = -330; x < 340; x += 46) pen.line([[x, 200], [x * 1.05, 460], [x * 1.08, 770]], 2.4, { color: L.trim, taper: 0.1, step: 40 });
    for (let y = 250; y < 770; y += 46) pen.line([[-345, y + 24], [-120, y], [120, y], [345, y + 24]], 2.4, { color: L.trim, taper: 0.1, step: 40 });
    c.restore();
  }
  if (L.top === 'vest' || L.top === 'sadri') {
    const deep = L.top === 'vest' ? 372 : 430;
    const vest = [[-78, 214], [-150, 262], [-206, 330], [-214, 470], [-212, 765], [212, 765], [214, 470], [204, 330], [148, 262], [76, 214], [30, 300], [0, deep], [-30, 300]];
    pen.wash(vest, L.over, { shift: [6, 6] });
    pen.hatch(vest, { angle: 1.35, gap: 19, w: 2, density: 0.55 + fear * 0.9, color: L.overInk, seed: 4 });
    pen.line([[-78, 214], [-52, 282], [0, deep + 2], [52, 282], [76, 214]], 5);
    if (L.top === 'vest') pen.line([[-94, 222], [-64, 296], [0, 398], [64, 296], [92, 222]], 2.4);
    both((k) => pen.line([[k * 150, 246], [k * 199, 330], [k * 212, 470], [k * 210, 765]], 4));
    if (L.top === 'sadri') {
      pen.line([[0, 432], [3, 560], [0, 765]], 3.6);
      for (let i = 0; i < 4; i++) { pen.dot(20, 470 + i * 62, 6.5, '#d9c48a'); }
      for (let i = 0; i < 9; i++) both((k) => pen.dot(k * (10 + i * 4.6), 408 - i * 21, 2.4, L.trim)); // chikan work on the kurta
    }
  }
  if (L.top === 'saree') {
    const drape = [[-120, 226], [-196, 262], [-262, 316], [-292, 430], [-300, 765], [130, 765], [150, 620], [60, 470], [-20, 340], [-62, 232]];
    pen.wash(drape, L.over, { shift: [5, 5] });
    pen.hatch(drape, { angle: 0.95, gap: 24, w: 2, density: 0.4 + fear * 0.8, color: L.overInk, seed: 5 });
    const zari = [[-62, 230], [-20, 340], [60, 470], [150, 620], [130, 765], [92, 765], [112, 628], [28, 488], [-52, 352], [-92, 238]];
    pen.wash(zari, L.trim);
    pen.line([[-62, 230], [-20, 340], [60, 470], [150, 620], [130, 765]], 4.6);
    pen.line([[-92, 238], [-52, 352], [28, 488], [112, 628], [92, 765]], 3);
    pen.line([[-128, 232], [-168, 330], [-150, 480], [-110, 640]], 3);
    pen.line([[-186, 262], [-226, 370], [-214, 540], [-190, 740]], 3);
    pen.line([[60, 214], [38, 268], [0, 296], [-30, 292]], 4);
  }
  if (L.top === 'hoodie') {
    const hood = [[-70, 176], [-140, 200], [-172, 246], [-128, 296], [-40, 318], [0, 340], [40, 318], [128, 296], [172, 246], [140, 200], [70, 176], [40, 250], [0, 276], [-40, 250]];
    pen.wash(hood, L.cloth);
    pen.hatch(hood, { angle: 0.4, gap: 15, w: 2, density: 0.5 + fear * 0.6, color: L.overInk, seed: 8 });
    pen.line([[-70, 178], [-140, 200], [-172, 246], [-128, 296], [-40, 318], [0, 340], [40, 318], [128, 296], [172, 246], [140, 200], [70, 178]], 5);
    pen.line([[-62, 196], [-40, 250], [0, 278], [40, 250], [62, 196]], 4.4);
    both((k) => { pen.line([[k * 30, 322], [k * 36, 390], [k * 28, 452 - k * 14]], 4, { color: L.trim }); pen.dot(k * 28, 458 - k * 14, 5, L.trim); });
    pen.hatch(body, { angle: 1.3, gap: 34, w: 2.2, density: 0.35 + fear * 0.6, color: L.overInk, seed: 9 });
    pen.line([[-150, 560], [-120, 640], [120, 640], [150, 560]], 4);
  }
  if (L.top === 'vest') {
    both((k) => {
      const col = [[k * 60, 196], [k * 96, 226], [k * 58, 300], [k * 8, 252]];
      pen.wash(col, L.cloth);
      pen.line([[k * 62, 194], [k * 98, 226], [k * 58, 302], [k * 6, 246]], 4);
    });
  }
  if (L.top === 'sadri') {
    const band = [[-60, 200], [-66, 228], [0, 262], [66, 228], [60, 200], [0, 236]];
    pen.wash(band, L.cloth);
    pen.line([[-60, 200], [-66, 228], [0, 262], [66, 228], [60, 200]], 4);
    pen.line([[0, 262], [2, 330], [0, 428]], 3);
  }
  pen.line([[-70, 208], [sh(-160), 238 - up * 0.5], [sh(-254), 292 - up], [sh(-318), 392], [sh(-338), 560], [sh(-336), 760]], 6.5);
  pen.line([[68, 208], [sh(156), 238 - up * 0.5], [sh(246), 292 - up], [sh(312), 392], [sh(336), 560], [sh(336), 760]], 6.5);
  c.restore();

  // ------------------------------------------------ neck
  const nw = L.top === 'saree' || L.top === 'hoodie' ? 46 : 58;
  if (L.top !== 'hoodie') {
    pen.wash([[-nw, 110], [-nw - 4, 210], [-30, 250 - up * 0.4], [0, 262 - up * 0.4], [30, 250 - up * 0.4], [nw + 2, 210], [nw, 110]], skin.shade);
    both((k) => pen.line([[k * nw, 128], [k * (nw + 2), 176], [k * (nw + 8), 212 - up * 0.4]], 4));
  } else {
    pen.wash([[-nw, 110], [-nw - 2, 200], [0, 262 - up * 0.4], [nw + 2, 200], [nw, 110]], skin.shade);
    both((k) => pen.line([[k * nw, 128], [k * (nw + 2), 186]], 4));
  }

  // ------------------------------------------------ head
  c.save();
  place();
  const fx = look[0] * 26; // turning the head is only the features sliding over the skull
  const fy = look[1] * 14 + sleep * 8;

  both((k) => {
    if (L.hair === 'messy' && k < 0) return;
    const e = k * L.w;
    pen.wash([[e * 114, -26], [e * 146, -36], [e * 158, -4], [e * 146, 36], [e * 116, 38]], skin.base);
    pen.line([[e * 116, -24], [e * 146, -36], [e * 158, -4], [e * 146, 36], [e * 118, 38]], 4.5);
    pen.line([[e * 126, -14], [e * 142, -12], [e * 138, 14]], 2.2);
    if (L.studs) pen.dot(e * 142, 34, 6.5, '#e2b13c');
  });
  pen.wash(head, skin.base, { shift: [2, 2] });
  const shade = [[-124, -60], [-126, 10], [-110, 70], [-80, 124], [-40, 156], [-60, 90], [-86, 20], [-92, -60]].map(([x, y]) => [x * L.w, y * L.h]);
  pen.wash(shade, skin.shade, { alpha: 0.85 });
  pen.hatch(shade, { angle: 0.75, gap: 13, w: 1.8, density: 0.25 + fear * 1.4, seed: 3 });
  c.save();
  c.globalAlpha = 0.32 + calm * 0.26;
  pen.dot(fx - 64, fy + 48, 23, skin.blush);
  pen.dot(fx + 70, fy + 48, 23, skin.blush);
  c.restore();

  if (L.beard) {
    const beard = [[-112 * L.w, 34], [-116 * L.w, 84], [-90, 138], [-46, 182], [0, 200], [46, 182], [90, 138], [116 * L.w, 84], [112 * L.w, 34], [92, 72], [58, 88], [fx + 30, fy + 74], [fx, fy + 72], [fx - 28, fy + 74], [-58, 88], [-92, 72]];
    pen.wash(beard, L.hairColor);
    pen.hatch(beard, { angle: 1.45, gap: 9, w: 1.7, density: 0.9, seed: 14, color: L.hairInk });
    pen.line([[-112 * L.w, 34], [-116 * L.w, 84], [-90, 138], [-46, 182], [0, 200], [46, 182], [90, 138], [116 * L.w, 84], [112 * L.w, 34]], 4.6);
    pen.line([[-111 * L.w, 30], [-92, 72], [-58, 88], [fx - 28, fy + 74], [fx, fy + 71], [fx + 30, fy + 74], [58, 88], [92, 72], [111 * L.w, 30]], 2.6);
    pen.line(head.slice(0, 5), 5.6);
    pen.line([...head.slice(12), head[0]], 5.6);
  } else pen.line(head, 5.6, { closed: true });

  drawHair(pen, L, fear, both);

  // worry lines
  const w = clamp(fear * 1.25);
  if (L.hair !== 'cap') for (let i = 0; i < (L.old ? 3 : 2); i++) if (w > i * 0.28) pen.line([[fx - 54 + i * 7, fy - 92 - i * 16], [fx, fy - 99 - i * 16 - w * 5], [fx + 56 - i * 7, fy - 91 - i * 16]], 2.6 * clamp(w * (L.old ? 1 : 0.7) + 0.15));
  if (L.bindi) pen.dot(fx + 2, fy - 62, 7, L.bindi);

  // ------------------------------------------------ eyes
  const open = clamp(mix(0.5, 1.28, fear ** 1.4) * (1 - Math.max(sleep, lids, yawn)) * (1 - blink), 0, 1.25); // eyes are the first thing that relaxes
  both((k) => {
    const ex = fx + (k < 0 ? -49 : 53) * L.w;
    const ey = fy - 12;
    const ew = 27 + fear * 3;
    const eh = 17 * open;
    if (open > 0.08) {
      const eye = [[ex - ew, ey + 2], [ex - ew * 0.45, ey - eh], [ex + ew * 0.45, ey - eh], [ex + ew, ey + 2], [ex + ew * 0.4, ey + eh * 0.82], [ex - ew * 0.4, ey + eh * 0.82]];
      pen.wash(eye, '#fbf6ea', { amp: 0.4 });
      c.save();
      pen.path(eye, { amp: 0.3 });
      c.clip();
      const px = ex + look[0] * 9 + noise1(t * 11 + 3) * fear * 5;
      const py = ey + look[1] * 6 + noise1(t * 9 + 8) * fear * 2;
      pen.dot(px, py, mix(12.5, 7.4, fear));
      pen.dot(px + 3.4, py - 3.6, 2.4, '#fbf6ea');
      c.restore();
      pen.line([[ex - ew - 2, ey + 3], [ex - ew * 0.5, ey - eh - 1], [ex + ew * 0.45, ey - eh - 1], [ex + ew + 3, ey + 3]], L.lashes ? 6.4 : 4.6, { amp: 0.5, taper: 0.5 });
      if (L.lashes) pen.line([[ex + k * ew, ey + 1], [ex + k * (ew + 11), ey - 8]], 3.4, { amp: 0.3 });
      pen.line([[ex - ew * 0.7, ey + eh * 0.75], [ex, ey + eh * 0.95], [ex + ew * 0.7, ey + eh * 0.7]], 1.9, { amp: 0.5 });
    } else {
      pen.line([[ex - ew, ey + 1], [ex - 8, ey + 8], [ex + 10, ey + 8], [ex + ew, ey]], 4.4, { amp: 0.5 });
      for (const q of L.lashes ? [-0.8, -0.3, 0.2, 0.7] : [-0.5, 0, 0.5]) pen.line([[ex + q * ew, ey + 7], [ex + q * ew * 1.25, ey + 15]], 2.2, { amp: 0.3 });
    }
    if (L.old) pen.line([[ex - 18, ey + 27], [ex, ey + 32], [ex + 18, ey + 27]], 2, { amp: 0.6 });
    if (L.old && calm > 0.4) for (let i = -1; i < 2; i++) pen.line([[ex + k * 40, ey + 4 + i * 8], [ex + k * 54, ey + i * 13]], 1.8 * calm, { amp: 0.4 });
    const by = ey - 38 - fear * 15 + sleep * 5 - yawn * 9;
    const inner = -k * 26;
    pen.line([[ex + inner, by - fear * 15 + calm * 3], [ex + inner * 0.1, by - 7], [ex - inner * 1.15, by + 7 + fear * 5]], L.brow, { color: L.hairInk, taper: 0.55 });
    if (L.old && L.brow > 8) pen.line([[ex + inner * 0.9, by - fear * 15 + calm * 3 + 5], [ex, by - 2], [ex - inner, by + 10 + fear * 5]], L.brow * 0.5, { color: L.hairInk });
  });

  // ------------------------------------------------ nose
  const ns = L.lashes ? 0.78 : 1;
  pen.line([[fx + 6, fy - 2], [fx + 6 + 11 * ns, fy + 26], [fx + 6 + 25 * ns, fy + 46], [fx + 6 + 16 * ns, fy + 58], [fx + 6, fy + 55]], 4.2 * (0.8 + ns * 0.2));
  pen.line([[fx + 6, fy + 55], [fx + 6 - 15 * ns, fy + 58], [fx + 6 - 25 * ns, fy + 46], [fx + 6 - 18 * ns, fy + 37]], 3.2);

  // ------------------------------------------------ mouth
  const mo = Math.max(clamp(talk * 0.95 + fear * 0.26 * (1 - sleep) + sleep * 0.2), yawn * 1.45);
  const mw = (mix(34, 27, fear) + talk * 5 - yawn * 5) * (L.lashes ? 0.92 : 1);
  const smile = calm * 9 * (1 - sleep * 0.6) - fear * 7;
  const my = fy + (L.moustache ? 102 + Math.max(0, smile) * 0.9 : L.beard ? 102 : 96);
  const sm = smile * (L.moustache ? 1.5 : 1); // under a moustache nobody sees a small one
  if (L.beard) pen.wash([[fx - 44, my - 12], [fx + 4, my - 16], [fx + 52, my - 12], [fx + 46, my + 22 + mo * 22], [fx + 4, my + 32 + mo * 26], [fx - 38, my + 22 + mo * 22]], L.hairColor);
  if (mo > 0.1) {
    const m = [[fx - mw + 4, my - sm * 0.4], [fx + 4, my - 5], [fx + mw + 4, my - sm * 0.4], [fx + mw * 0.6, my + 9 + mo * 25], [fx + 4, my + 13 + mo * 31], [fx - mw * 0.6, my + 9 + mo * 25]];
    if (L.lashes) pen.wash(m.map(([x, y]) => [fx + 4 + (x - fx - 4) * 1.16, my + 6 + (y - my - 6) * 1.22]), '#b0493f');
    pen.wash(m, '#5a211d');
    c.save();
    pen.path(m);
    c.clip();
    pen.dot(fx + 6, my + 25 + mo * 28, 19, '#c4574b');
    if (fear > 0.4 || talk > 0.35) pen.wash([[fx - mw, my - 9], [fx + mw, my - 9], [fx + mw, my + 5], [fx - mw, my + 5]], '#f7efdc');
    c.restore();
    pen.line(m, 3.6, { closed: true, amp: 0.7 });
  } else {
    if (L.lashes) pen.wash([[fx - mw, my], [fx - 6, my - 8], [fx + 14, my - 8], [fx + mw + 8, my], [fx + 6, my + 13]], '#b0493f');
    pen.line([[fx - mw, my - sm * 0.5], [fx - 8, my + sm * 0.55], [fx + 16, my + sm * 0.55], [fx + mw + 8, my - sm * 0.5]], 4.2);
  }
  if (!L.beard) pen.line([[fx - 14, my + 40 + mo * 12], [fx + 5, my + 45 + mo * 12], [fx + 22, my + 40 + mo * 12]], 2.2);

  if (L.moustache || L.beard) {
    const lift = talk * 3 + (L.moustache ? Math.max(0, sm) * 1.9 : -sm * 0.2) + yawn * 4; // a smile lifts it
    const q = L.beard ? 0.82 : 1;
    const mu = [[5, 62], [36, 66], [66, 86 - lift], [76, 104 - lift], [44, 102], [6, 93], [-34, 102], [-66, 104 - lift], [-56, 86 - lift], [-26, 66]].map(([x, y]) => [fx + 5 + (x - 5) * q, fy + (L.beard ? 64 + (y - 62) * 0.72 : y)]);
    pen.wash(mu, L.hairColor);
    pen.hatch(mu, { angle: 1.25, gap: 7.5, w: 2, density: 1, seed: 12, color: L.hairInk });
    pen.line(mu, 3.2, { closed: true });
  }
  if (L.old && !L.beard) {
    pen.line([[fx - 34, fy + 56], [fx - 62, fy + 78], [fx - 70, fy + 106]], 2.4 * L.old);
    pen.line([[fx + 46, fy + 56], [fx + 72, fy + 78], [fx + 78, fy + 104]], 2.4 * L.old);
  }

  if (L.specs) {
    const slip = sleep * 16;
    const rx = L.specs === 'round' ? 44 : 42;
    const ry = L.specs === 'round' ? 38 : 28;
    const col = L.specs === 'round' ? pen.ink : '#8a6418';
    both((k) => {
      const gx = fx + (k < 0 ? -49 : 53) * L.w;
      const gy = fy - 8 + slip;
      const g = Array.from({ length: 12 }, (_, i) => [gx + Math.cos((i / 12) * Math.PI * 2) * rx, gy + Math.sin((i / 12) * Math.PI * 2) * ry]);
      c.save(); c.globalAlpha = 0.14; pen.wash(g, '#ffffff'); c.restore();
      pen.line(g, L.specs === 'round' ? 5 : 4, { closed: true, amp: 0.5, color: col });
      pen.line([[gx - 20, gy - ry * 0.48], [gx - 8, gy - ry * 0.68]], 3, { color: '#fffdf4' });
    });
    pen.line([[fx - 6, fy - 12 + slip], [fx + 2, fy - 19 + slip], [fx + 10, fy - 12 + slip]], 4.4, { amp: 0.5, color: col });
    pen.line([[fx - 92 * L.w, fy - 14 + slip], [-124 * L.w, -20]], 3.8, { color: col });
    pen.line([[fx + 97 * L.w, fy - 14 + slip], [124 * L.w, -20]], 3.8, { color: col });
  }

  if (fear > 0.42) {
    const k = (t * 0.45) % 1;
    for (const [sx, sy, d] of [[-92, -92, 0], [98, -66, 0.4], [84, -112, 0.75]]) {
      const q = (k + d) % 1;
      const y = (L.hair === 'cap' ? sy + 44 : sy) + q * 46;
      c.save();
      c.globalAlpha = (1 - q) * clamp((fear - 0.35) * 2);
      const drop = [[sx * L.w, y - 13], [sx * L.w + 7, y + 2], [sx * L.w, y + 10], [sx * L.w - 7, y + 2]];
      pen.wash(drop, '#dff0f4');
      pen.line(drop, 2, { closed: true, amp: 0.4 });
      c.restore();
    }
  }
  c.restore();
}

function drawHair(pen, L, fear, both) {
  if (L.hair === 'bald') {
    both((k) => {
      const h = [[k * 104, -132], [k * 134, -96], [k * 142, -44], [k * 128, -14], [k * 114, -30], [k * 106, -84]];
      pen.wash(h, L.hairColor);
      pen.hatch(h, { angle: 1.3 * k, gap: 8, w: 1.8, density: 1, seed: 6 + k, color: L.hairInk });
      pen.line([[k * 100, -134], [k * 134, -98], [k * 143, -44], [k * 128, -12], [k * 114, -30]], 3.6);
    });
    for (let i = 0; i < 6; i++) pen.line([[-78 + i * 10, -148 - i * 3.4], [-20 + i * 12, -176 - i * 1.4 - fear * (i % 3) * 8], [58 + i * 8, -158 + i * 5]], 2.3, { color: L.hairInk });
  }
  if (L.hair === 'cap') {
    both((k) => {
      const h = [[k * 104, -96], [k * 122, -80], [k * 124, -20], [k * 112, 26], [k * 104, -10], [k * 100, -60]];
      pen.wash(h, L.hairColor);
      pen.hatch(h, { angle: 1.4 * k, gap: 8, w: 1.7, density: 1, seed: 16 + k, color: L.hairInk });
      pen.line([[k * 122, -84], [k * 126, -20], [k * 112, 28]], 3.4);
    });
    const cap = [[-118, -84], [-116, -134], [-84, -186], [-6, -212], [78, -188], [114, -134], [118, -84], [60, -98], [0, -103], [-60, -98]];
    pen.wash(cap, '#f8f3e4');
    pen.line(cap, 5.2, { closed: true });
    pen.line([[-117, -112], [-58, -126], [0, -131], [58, -126], [117, -112]], 3);
    pen.line([[-2, -211], [6, -172], [2, -133]], 2.6);
    for (let i = 0; i < 9; i++) pen.dot(-92 + i * 23, -151 - Math.sin((i / 8) * Math.PI) * 19, 3.1, '#c9b98e');
    for (let i = 0; i < 8; i++) pen.line([[-96 + i * 26, -108 - Math.sin((i / 7) * Math.PI) * 9], [-88 + i * 26, -115 - Math.sin((i / 7) * Math.PI) * 9]], 2.2, { color: '#b7a677' });
  }
  if (L.hair === 'bun') {
    both((k) => {
      const h = [[4, -178], [k * 62, -170], [k * 108, -126], [k * 128, -50], [k * 118, -28], [k * 98, -86], [k * 52, -130], [6, -146]];
      pen.wash(h, L.hairColor);
      pen.line([[4, -146], [k * 52, -130], [k * 98, -86], [k * 118, -28]], 3.6);
      pen.line([[4, -178], [k * 62, -170], [k * 108, -126], [k * 129, -48]], 5);
      for (let i = 0; i < 5; i++) pen.line([[k * (6 + i * 5), -170 + i * 5], [k * (56 + i * 7), -152 + i * 5], [k * (100 + i * 3), -104 + i * 13]], i % 2 ? 3 : 2, { color: i % 2 ? L.hairStreak : L.hairInk });
    });
  }
  if (L.hair === 'messy') {
    const fringe = [[-124, -40], [-134, -100], [-84, -172], [0, -190], [84, -172], [132, -104], [122, -36], [104, -84], [66, -120], [26, -96], [-18, -128], [-62, -92], [-98, -88]];
    pen.wash(fringe, L.hairColor);
    pen.line([[-124, -38], [-98, -88], [-62, -92], [-18, -128], [26, -96], [66, -120], [104, -84], [122, -36]], 4);
    pen.line([[-126, -44], [-134, -100], [-84, -174], [0, -192], [84, -174], [132, -104], [124, -44]], 5);
    for (let i = 0; i < 9; i++) pen.line([[-104 + i * 25, -128 - Math.sin((i / 8) * Math.PI) * 44], [-108 + i * 26, -112 - Math.sin((i / 8) * Math.PI) * 26], [-104 + i * 26, -94 - (i % 3) * 8]], 2.4, { color: L.hairStreak });
    const knot = [[-46, -186], [-60, -226], [-22, -256], [28, -250], [52, -216], [36, -184]];
    pen.wash(knot, L.hairColor);
    pen.line(knot, 4.6, { closed: true });
    for (let i = 0; i < 4; i++) pen.line([[-36 + i * 18, -196], [-28 + i * 16, -224], [-8 + i * 10, -244]], 2.2, { color: L.hairStreak });
    for (const [a, b] of [[[-40, -240], [-66, -262]], [[30, -246], [50, -272]], [[52, -214], [80, -226]]]) pen.line([a, b], 3, { amp: 1.4 });
  }
}

/** A hand on the armrest. grip 0 is resting open, 1 is holding on for dear life. */
export function drawHand(pen, { x, y, skin, sleeve, grip, mirror = false, lift = 0, fear = 0, pattern }) {
  const c = pen.ctx;
  c.save();
  c.translate(x, y);
  if (mirror) c.scale(-1, 1);
  const arm = [[-330, 60 - lift], [-300, -46 - lift], [-120, -62], [14, -34], [30, 20], [6, 52], [-120, 74]];
  pen.wash(arm, sleeve);
  if (pattern) {
    c.save(); pen.path(arm); c.clip();
    for (let i = 0; i < 8; i++) pen.line([[-330 + i * 46, -80], [-316 + i * 46, 90]], 2.4, { color: pattern, step: 40, taper: 0.1 });
    for (let i = 0; i < 4; i++) pen.line([[-340, -30 + i * 34], [30, -44 + i * 34]], 2.4, { color: pattern, step: 40, taper: 0.1 });
    c.restore();
  } else pen.hatch(arm, { angle: 1.2, gap: 26, w: 2, density: 0.4 + fear * 0.4, seed: 71, color: 'rgba(0,0,0,.35)' });
  pen.line([[-330, -44 - lift], [-120, -62], [14, -34]], 5);
  pen.line([[-330, 66 - lift], [-120, 74], [6, 52]], 5);
  pen.line([[14, -36], [32, 14], [8, 54]], 4.6);
  const back = [[10, -26], [56, -44], [112, -38], [150, -10], [154, 26], [120, 46], [40, 48], [6, 34]];
  pen.wash(back, skin);
  pen.line([[12, -28], [56, -44], [112, -38], [150, -10], [156, 20]], 4.6);
  pen.line([[6, 40], [30, 50]], 3.4);
  const reach = mix(30, 6, grip);
  for (let i = 0; i < 4; i++) {
    const fx = 40 + i * 32 + (1 - grip) * (i - 1.5) * 5;
    const len = 56 + reach - Math.abs(i - 1.3) * 5;
    const bend = (1 - grip) * (i - 1.5) * 4;
    const f = [[fx - 14, 2], [fx + 14, 0], [fx + 17 + bend * 0.6, len * 0.62], [fx + 9 + bend, len], [fx - 8 + bend, len + 2], [fx - 16 + bend * 0.6, len * 0.64]];
    pen.wash(f, skin);
    pen.line([[fx - 14, 4], [fx - 16 + bend * 0.6, len * 0.64], [fx - 8 + bend, len + 2], [fx + 9 + bend, len], [fx + 17 + bend * 0.6, len * 0.62], [fx + 14, 2]], 4);
    pen.line([[fx - 8, -grip * 7], [fx, -4 - grip * 9], [fx + 9, -1 - grip * 7]], 2.2 + grip);
    pen.wash([[fx - 6 + bend, len - 13], [fx + 6 + bend, len - 14], [fx + 5 + bend, len - 3], [fx - 5 + bend, len - 2]], 'rgba(255,236,214,.75)');
  }
  if (grip * fear > 0.45) for (let i = 0; i < 5; i++) pen.line([[22 + i * 32, -60 - (i % 2) * 8], [16 + i * 34, -82 - (i % 2) * 10]], 3 * fear);
  c.restore();
}
