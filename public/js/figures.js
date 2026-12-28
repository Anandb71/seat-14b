// The safety card in the seat pocket: whoever sits next to you shows you every move on your plan. One small skeleton, thirty six moves, drawn with the
// same pen as the cabin. Each move says where hips, hands and feet are at its start (u is 0) and at its end (u is 1), or on the way round (u from 0 to 1),
// and the elbows and knees follow from that. So nobody's arm gets longer while they do push ups.
import { Pen, ease, mix, spline } from './ink.js';
import { LOOKS } from './passenger.js';

export const WIDE = 96, HIGH = 72;
const G = 65.5, FLOOR = 68, BACK = 17.5, ARM = 9, LEG = 12, TAU = Math.PI * 2; // G: how high the ankle of a standing foot is
const RED = '#b63a26', BLUE = '#2f5673', STEEL = '#cdbf9f', PALE = '#efe2c6';
const TROUSERS = { murugan: '#c9ae7c', iqbal: '#ece3cc', leela: '#5d4a63', naina: '#4a4048' };

const at = (a, b, u) => a.map((v, i) => (Array.isArray(v) ? at(v, b[i], u) : mix(v, b[i], u)));
const turn = ([x, y], deg, l) => [x + Math.sin((deg * Math.PI) / 180) * l, y - Math.cos((deg * Math.PI) / 180) * l];
const round = (x, y, r, u, r2 = r) => [x + Math.cos(u * TAU) * r, y + Math.sin(u * TAU) * r2];
/** Where the knee is between a hip and a foot, or the elbow between a shoulder and a hand. s: to which side it bends. */
function bend(from, to, l, s) {
  const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.min(2 * l - 0.01, Math.hypot(dx, dy)), a = Math.atan2(dy, dx) + s * Math.acos(d / (2 * l));
  return [from[0] + l * Math.cos(a), from[1] + l * Math.sin(a)];
}
/** One foot of somebody who walks: on the floor it moves backwards with it, and then it swings to the front again. */
const pace = (x, u, long, lift) => { const p = ((u % 1) + 1) % 1, q = (p - 0.58) / 0.42; return p < 0.58 ? [x + mix(long, -long, p / 0.58), G] : [x + mix(-long, long, ease(q)), G - lift * Math.sin(Math.PI * q)]; };
const walk = (u, { x = 46, long = 9, lift = 4, lean = 3, swing = 7, hand = 38, bob = 0.8 }) => {
  const up = bob * Math.cos(u * 2 * TAU), s = Math.cos(u * TAU + 0.35);
  return { hip: [x, G + 0.8 - Math.sqrt(4 * LEG * LEG - (long + 2) ** 2) + up], lean, foot: [pace(x + 1, u, long, lift), pace(x - 1, u + 0.5, long, lift)], hand: [[x + 2 - swing * s, hand + up - Math.abs(s)], [x + 2 + swing * s, hand + up - Math.abs(s)]], elbow: [1, 1] };
};

// hip, lean (0 is upright, 90 lies with the head to the right), hand and foot: [the near one, the far one], elbow and knee: which way they bend, toe: where the shoe points, nod: the head, when it does not follow the back, girth: a belly that is full of air
const STAND = { hip: [46, 41.8], lean: 2, foot: [[47, G], [44.5, G]], hand: [[46, 42], [45, 42]] };
const LIE = { hip: [47, 61.5], lean: -90, foot: [[62, G - 1], [60, G - 1]], hand: [[46.5, 65], [46, 65]], elbow: [-1, -1] };
const SIT = { hip: [38, 50], lean: -4, foot: [[51, G - 1.5], [49, G - 1.5]] };
const FRONT = { front: true, hip: [48, 42], lean: 0, foot: [[53, G], [43, G]], hand: [[62, 40], [34, 40]], elbow: [-1, 1], knee: [-1, 1], toe: [25, 155] };

const chair = (d, x, back = -1) => { d.box(x, 51, 16, 3.4, BLUE); d.rod([[x + 2, 55], [x + 2, FLOOR]], 1.6, STEEL); d.rod([[x + 14, 55], [x + 14, FLOOR]], 1.6, STEEL); if (back) d.box(back < 0 ? x - 2 : x + 14, 33, 3.6, 21, BLUE); };
const bench = (d, x, y, w) => { for (const b of [x + 5, x + w - 5]) d.rod([[b, y + 2], [b, FLOOR]], 1.8, STEEL); d.box(x, y, w, 4, BLUE); };
const wall = (d, x) => { d.box(x, 6, 6, FLOOR - 6, PALE); for (let y = 14; y < 66; y += 9) d.ink([[x + 0.6, y], [x + 5.6, y - 0.4]], 0.6, '#a5967c'); };
const tower = (d, x, y = 8) => { d.box(x, y, 9, FLOOR - y, PALE); for (let i = 0; i < 5; i++) d.box(x + 1.6, 45 + i * 4, 6, 3, '#8b8272'); };
const bell = (d, [x, y], deg = 0) => { const [a, b] = [turn([x, y], deg + 90, 5), turn([x, y], deg - 90, 5)]; d.rod([a, b], 1.4, STEEL); for (const p of [a, b]) d.rod([turn(p, deg, 2.7), turn(p, deg + 180, 2.7)], 2.4, '#3b3a3d'); };
const plate = (d, [x, y]) => { d.disc(x, y, 4, '#3b3a3d'); d.disc(x, y, 1.3, STEEL); };
const lines = (d, u, slow = 1) => { for (let i = 0; i < 3; i++) { const x = 90 - ((u * 34 * slow + i * 31) % 92); d.ink([[x, FLOOR + 1.8], [x + 7, FLOOR + 1.8]], 0.7, '#a5967c'); } };
const breath = (d, [x, y], u, side = 1) => { if (u > 0.25) for (const [i, k] of [[0, 0], [1, 2.6], [2, -2.6]]) d.ink([[x + side * (2 + u * 3), y + k * 0.7], [x + side * (5 + u * 5 - Math.abs(k) * 0.4), y + k + (i ? 0 : 0.2)]], 0.8, BLUE); };

/** For each move: from and to, or at(u) for whatever goes round, with the time that one round takes. behind, held and before: what else there is to draw, in this order around the arm that is nearer. */
export const FIGURES = {
  march: { round: 1700, at: (u) => { const s = Math.sin(u * TAU), a = Math.max(0, s), b = Math.max(0, -s); return { ...STAND, foot: [[47 + 7 * a, G - 15 * a], [45 + 7 * b, G - 15 * b]], hand: [[46 + 9 * b - 6 * a, 38 - 9 * b + a], [46 + 9 * a - 6 * b, 38 - 9 * a + b]] }; } },
  circles: { round: 1500, at: (u) => { const [x, y] = turn([53.6, 24.5], 88 - 13 * Math.sin(u * TAU), 17.9); return { ...FRONT, hand: [[x, y], [WIDE - x, y]] }; }, before: (d) => { d.arrow([[76, 32.6], [80.6, 27], [78, 20], [72, 17.6]]); d.arrow([[20, 32.6], [15.4, 27], [18, 20], [24, 17.6]]); } },
  stroll: { round: 2000, at: (u) => walk(u, { long: 7, lift: 3, swing: 4, hand: 40.5 }), behind: (d, u) => { lines(d, u, 1); d.ink([[66, 22], [69, 19.5], [72, 21], [75, 18.5], [79, 20], [80, 23], [66, 23.4]], 0.9, '#a5967c'); } },
  bike: { round: 1500, at: (u) => ({ hip: [36, 38.4], lean: 26, hand: [[58.4, 33.4], [57.6, 33.6]], foot: [round(44.4, 55, 4.8, u), round(44.4, 55, 4.8, u + 0.5)], toe: [12, 12] }),
    behind: (d, u) => { d.rod([[26, FLOOR], [72, FLOOR]], 2.2, STEEL); d.rod([[36, 41], [41, 65]], 2.4, STEEL); d.rod([[56, 66], [59, 34], [55, 32.5]], 2.4, STEEL); d.disc(61, 56, 9, PALE); d.ink([round(61, 56, 6.5, u), round(61, 56, 6.5, u + 0.5)], 0.9); d.box(29, 40.5, 13, 3, BLUE); } },

  chair: { from: { ...SIT, hip: [38, 48.5], lean: 14, hand: [[60, 35], [59, 35.5]] }, to: { ...SIT, hip: [49, 40.2], lean: 3, hand: [[64, 31], [63, 31.5]] }, behind: (d) => chair(d, 25), before: (d) => d.arrow([[72, 50], [73, 40], [72, 29]]) },
  squat: { from: { ...STAND, hand: [[62, 29], [61, 29.5]] }, to: { ...STAND, hip: [35, 53], lean: 36, hand: [[62, 38], [61, 38.5]] }, before: (d) => d.arrow([[22, 32], [21, 42], [22, 52]]) },
  bridge: { from: LIE, to: { ...LIE, hip: [44.5, 51], lean: -121, nod: -92 }, before: (d) => d.arrow([[42, 40], [42.6, 34], [42, 27]]) },
  heels: { from: { ...STAND, hip: [49, 41.8], foot: [[50, G], [48, G]], hand: [[66, 29], [51, 42]] }, to: { ...STAND, hip: [49, 36.8], foot: [[50, G - 5], [48, G - 5]], toe: [52, 52], hand: [[66, 27], [51, 37]] }, behind: (d) => wall(d, 68), before: (d) => d.arrow([[37, 64], [36.4, 58], [37, 52]]) },
  step: { from: { hip: [42, 42.5], lean: 9, foot: [[55, 58.8], [40, G]], hand: [[37, 38], [53, 33]] }, to: { hip: [57, 35.4], lean: 2, foot: [[58, 58.8], [55, 58.8]], hand: [[57, 35.6], [57, 35.6]] }, behind: (d) => d.box(48, 61.3, 30, 6.7, STEEL), before: (d) => d.arrow([[25, 40], [26, 31], [33, 24]]) },
  press: { from: { hip: [32, 57], lean: -38, foot: [[44.6, 45.6], [43.8, 46.4]], toe: [-75, -75], hand: [[33.4, 55.6], [32.6, 55.8]] }, to: { hip: [32, 57], lean: -38, foot: [[53.5, 47], [52.5, 48]], toe: [-75, -75], hand: [[33.4, 55.6], [32.6, 55.8]] },
    behind: (d, u) => { d.rod([[14, FLOOR], [84, FLOOR]], 2.2, STEEL); d.rod([[54, 61], [80, 38]], 2.4, STEEL); d.rod([[26, 66], [14, 42]], 5.4, BLUE); d.box(24, 60.5, 18, 4, BLUE); tower(d, 78, 22); const x = mix(48.2, 57, u); d.rod([[x - 1.5, 34], [x + 2.4, 54]], 3, '#3b3a3d'); }, before: (d) => d.arrow([[58, 28], [65, 29], [71, 31]]) },
  goblet: { from: { ...STAND, hand: [[54.5, 31], [54, 31.5]] }, to: { ...STAND, hip: [35, 53], lean: 30, hand: [[52.5, 44], [52, 44.5]] }, held: (d, j) => bell(d, [j.hand[0][0] + 1, j.hand[0][1]], 90), before: (d) => d.arrow([[22, 32], [21, 42], [22, 52]]) },
  curl: { from: { hip: [46, 45], lean: -90, face: -1, foot: [[69.5, 46], [68.5, 46]], knee: [1, 1], toe: [70, 70], hand: [[25, 58], [26, 58]], elbow: [1, 1] }, to: { hip: [46, 45], lean: -90, face: -1, foot: [[56, 34], [55, 34]], knee: [1, 1], toe: [-20, -20], hand: [[25, 58], [26, 58]], elbow: [1, 1] },
    behind: (d) => { bench(d, 21, 50, 38); tower(d, 80, 24); }, before: (d, u, j) => { d.disc(...j.foot[0], 2.6, BLUE); d.arrow([[76, 42], [73, 32], [65, 26]]); } },
  extend: { from: { hip: [34, 47], lean: -8, foot: [[48, 58.5], [47, 58.5]], hand: [[34.4, 47], [33.6, 47]] }, to: { hip: [34, 47], lean: -8, foot: [[57.6, 45.5], [56.6, 45.5]], toe: [-60, -60], hand: [[34.4, 47], [33.6, 47]] },
    behind: (d) => { d.rod([[31, 53], [31, FLOOR]], 2.4, STEEL); d.rod([[18, FLOOR], [56, FLOOR]], 2.2, STEEL); d.box(26, 25, 4.4, 28, BLUE); d.box(26, 51.5, 21, 4, BLUE); }, before: (d, u, j) => { d.disc(j.foot[0][0] + 1, j.foot[0][1] - 3.2, 2.4, BLUE); d.arrow([[59, 62], [66, 56], [68, 47]]); } },

  wall: { from: { hip: [43.6, 43], lean: 20, foot: [[35.8, G], [35.6, G]], hand: [[67, 30], [66.6, 31]] }, to: { hip: [48.6, 45.2], lean: 33, foot: [[35.8, G], [35.6, G]], hand: [[67, 30], [66.6, 31]] }, behind: (d) => wall(d, 69), before: (d) => d.arrow([[22, 33], [29, 33.6], [36, 36]]) },
  table: { from: { hip: [41.6, 49.5], lean: 48, foot: [[24, G], [23.8, G]], hand: [[63, 53.5], [62, 54]] }, to: { hip: [44.6, 53.8], lean: 61, foot: [[24, G], [23.8, G]], hand: [[63, 53.5], [62, 54]] }, behind: (d) => bench(d, 57, 55, 28), before: (d) => d.arrow([[37, 28], [41, 33], [43, 40]]) },
  chest: { from: { ...SIT, hip: [35, 51], hand: [[43, 36], [42, 36.6]] }, to: { ...SIT, hip: [35, 51], hand: [[51, 36], [50, 36.6]] },
    behind: (d, u, j) => { d.rod([[20, FLOOR], [58, FLOOR]], 2.2, STEEL); d.rod([[34, 56], [34, FLOOR]], 2.4, STEEL); tower(d, 12, 10); d.rod([[20, 12.5], [j.hand[0][0] - 3, 14], [j.hand[0][0] + 0.6, 20], [j.hand[0][0] + 0.6, 40]], 2, STEEL); d.box(25, 29, 4.4, 25, BLUE); d.box(26, 54, 18, 4, BLUE); }, before: (d) => d.arrow([[59, 36], [66, 36.4], [72, 36]]) },
  bench: { from: { hip: [52, 47], lean: -90, foot: [[66, G], [64, G]], hand: [[37, 38.5], [36, 38.5]], elbow: [1, 1] }, to: { hip: [52, 47], lean: -90, foot: [[66, G], [64, G]], hand: [[36, 29.6], [35, 29.6]], elbow: [1, 1] }, behind: (d) => bench(d, 20, 52, 38), held: (d, j) => plate(d, [j.hand[0][0], j.hand[0][1] - 1]), before: (d) => d.arrow([[50, 36], [50.6, 29], [50, 22]]) },
  overhead: { from: { ...SIT, hip: [38, 52], hand: [[45, 32], [44, 32]] }, to: { ...SIT, hip: [38, 52], hand: [[43, 17.8], [42, 17.8]] },
    behind: (d, u, j) => { d.rod([[14, FLOOR], [60, FLOOR]], 2.2, STEEL); d.rod([[18, FLOOR], [18, 26]], 2.4, STEEL); d.rod([[18, 26], [30, j.hand[0][1] + 1], [j.hand[0][0] + 4, j.hand[0][1]]], 2, STEEL); d.rod([[36, 57], [36, FLOOR]], 2.4, STEEL); d.box(28, 28, 4.4, 27, BLUE); d.box(29, 55, 18, 4, BLUE); }, before: (d) => d.arrow([[58, 32], [58.6, 24], [58, 16]]) },
  triceps: { from: { ...STAND, hip: [42, 42], lean: 6, foot: [[43, G], [40, G]], hand: [[52.4, 29.4], [51.6, 29.8]] }, to: { ...STAND, hip: [42, 42], lean: 6, foot: [[43, G], [40, G]], hand: [[47, 41.6], [46.2, 41.8]] },
    behind: (d) => { tower(d, 72, 6); d.rod([[76, 6], [54, 6]], 2, STEEL); d.disc(55, 8, 2.4, '#3b3a3d'); }, held: (d, j) => { d.ink([[55, 10], [j.hand[0][0] + 1, j.hand[0][1] - 1]], 0.9); d.rod([[j.hand[0][0] - 1.5, j.hand[0][1] + 0.8], [j.hand[0][0] + 5, j.hand[0][1] - 0.6]], 1.6, '#3b3a3d'); }, before: (d) => d.arrow([[62, 29], [62.6, 37], [62, 44]]) },
  punch: { round: 1100, at: (u) => { const s = Math.sin(u * TAU), a = Math.max(0, s), b = Math.max(0, -s); return { hip: [42 + 1.5 * a, 43.4], lean: 5 + 5 * (a + b), foot: [[36, G], [51, G]], hand: [[mix(50, 60, a), mix(28, 25, a)], [mix(51, 61, b), mix(28, 25, b)]] }; }, before: (d, u) => { if (Math.abs(Math.sin(u * TAU)) > 0.75) { d.ink([[69, 19], [73, 16.5]], 1.2, RED); d.ink([[70.5, 25], [75.5, 25]], 1.2, RED); d.ink([[69, 31], [73, 33.5]], 1.2, RED); } } },

  swim: { round: 3200, at: (u) => { const s = Math.sin(u * TAU), a = Math.max(0, s), b = Math.max(0, -s); return { hip: [42, 62], lean: 88, nod: 78, hand: [[76.4, 64.4 - 10 * a], [76, 64.4 - 10 * b]], foot: [[18.8, 64.4 - 9 * b], [18.8, 64.4 - 9 * a]], knee: [1, 1], elbow: [1, 1], toe: [165, 165] }; }, before: (d) => { d.arrow([[84, 58], [84.6, 52], [83, 46]]); d.arrow([[11, 58], [10.4, 52], [12, 46]]); } },
  row: { from: { hip: [31, 54], lean: 8, foot: [[52.5, 57], [51.5, 57]], toe: [-70, -70], hand: [[51, 41], [50.4, 41.4]] }, to: { hip: [31, 54], lean: -3, foot: [[52.5, 57], [51.5, 57]], toe: [-70, -70], hand: [[38.6, 45], [38, 45.4]] },
    behind: (d) => { d.rod([[20, FLOOR], [80, FLOOR]], 2.2, STEEL); bench(d, 20, 59, 26); tower(d, 76, 18); d.rod([[55, 49], [58, 64]], 2.6, '#3b3a3d'); }, held: (d, j) => { d.ink([[76, 41], [j.hand[0][0] + 1, j.hand[0][1]]], 0.9); d.rod([[j.hand[0][0] + 1, j.hand[0][1] - 3], [j.hand[0][0] + 1, j.hand[0][1] + 3]], 1.6, '#3b3a3d'); }, before: (d) => d.arrow([[66, 33], [59, 32.6], [52, 33]]) },
  lat: { from: { ...FRONT, hip: [48, 52], foot: [[56, G], [40, G]], hand: [[62.5, 20], [33.5, 20]] }, to: { ...FRONT, hip: [48, 52], foot: [[56, G], [40, G]], hand: [[63, 39.4], [33, 39.4]] },
    behind: (d, u) => { d.rod([[48, 3], [48, mix(17, 36, u)]], 0.8, STEEL); d.box(38, 54, 20, 4, BLUE); d.rod([[48, 59], [48, FLOOR]], 2.4, STEEL); d.rod([[30, FLOOR], [66, FLOOR]], 2.2, STEEL); }, held: (d, j) => { const y = j.hand[0][1] - 0.5; d.rod([[27, y + 3], [32, y], [64, y], [69, y + 3]], 1.7, '#3b3a3d'); }, before: (d) => { d.arrow([[79, 18], [79.6, 26], [79, 34]]); } },
  onearm: { from: { hip: [34, 45], lean: 72, nod: 60, foot: [[33, G], [28, G]], hand: [[51, 57], [58, 53.5]] }, to: { hip: [34, 45], lean: 72, nod: 60, foot: [[33, G], [28, G]], hand: [[42.5, 45.5], [58, 53.5]] }, behind: (d) => bench(d, 50, 55, 32), held: (d, j) => bell(d, [j.hand[0][0], j.hand[0][1] + 0.6]), before: (d) => d.arrow([[21, 60], [20.4, 53], [21, 46]]) },
  biceps: { from: { ...STAND, hand: [[49.5, 41.4], [48.5, 41.8]] }, to: { ...STAND, hand: [[53.2, 27.6], [52.4, 28]] }, held: (d, j) => bell(d, j.hand[0]), before: (d) => d.arrow([[62, 42], [65, 35], [62, 27]]) },

  plank: { breathes: true, from: { hip: [39.6, 58.6], lean: 73, nod: 66, foot: [[17, 64.6], [18, 64.6]], hand: [[64.5, 65], [64, 65]], elbow: [1, 1] }, to: { hip: [39.6, 57.6], lean: 73, nod: 66, foot: [[17, 64.6], [18, 64.6]], hand: [[64.5, 65], [64, 65]], elbow: [1, 1] }, before: (d, u, j) => breath(d, turn(j.head, 80, 6), u) },
  beetle: { round: 3600, at: (u) => { const s = Math.sin(u * TAU), a = Math.max(0, s), b = Math.max(0, -s); return { ...LIE, hip: [51, 61.5], hand: [at([36, 45], [18, 56], b), at([35, 45], [17.4, 56], a)], foot: [at([64.6, 50], [74, 60.5], a), at([63.6, 50.6], [73.6, 61], b)], elbow: [1, 1] }; }, before: (d) => { d.arrow([[74, 45], [79, 50], [80, 57]]); d.arrow([[26, 41], [19, 43], [13, 49]]); } },
  dog: { round: 3600, at: (u) => { const s = Math.sin(u * TAU), a = Math.max(0, s), b = Math.max(0, -s); return { hip: [36, 52], lean: 84, nod: 70, hand: [at([54, 66], [70.5, 46], b), at([53, 66], [70.5, 46], a)], foot: [at([24.6, 65], [12.6, 50], a), at([25.6, 65], [12.6, 50], b)], toe: [180, 180] }; }, before: (d) => { d.arrow([[74, 57], [80, 53], [83, 47]]); d.arrow([[15, 62], [9, 58], [6, 52]]); } },

  brisk: { round: 1150, at: (u) => walk(u, { long: 10, lift: 5, lean: 7, swing: 9, hand: 34 }), behind: (d, u) => lines(d, u, 2) , before: (d) => { for (const y of [26, 33, 40]) d.ink([[22 - (y % 5), y], [30 - (y % 5), y]], 0.9, '#a5967c'); } },
  jog: { round: 780, at: (u) => { const p = walk(u, { long: 9, lift: 13, lean: 11, swing: 9, hand: 32, bob: 1.6 }); return { ...p, hip: [p.hip[0], p.hip[1] - 1] }; }, behind: (d, u) => lines(d, u, 3), before: (d) => { for (const y of [23, 30, 37]) d.ink([[17 - (y % 4), y], [28 - (y % 4), y]], 0.9, '#a5967c'); } },
  stairs: { round: 1900, at: (u) => { const f = (p0) => { const p = ((p0 % 1) + 1) % 1, q = (p - 0.6) / 0.4; return p < 0.6 ? [56 - 20 * p, 52.5 + 14 * p] : [mix(44, 56, ease(q)), mix(60.9, 52.5, ease(q)) - 5 * Math.sin(Math.PI * q)]; }; return { hip: [47, 38], lean: 9, foot: [f(u), f(u + 0.5)], hand: [[60, 28], [45 - 4 * Math.cos(u * TAU), 36]] }; },
    behind: (d, u) => { const s = (u * 2) % 1, p = []; for (let i = -1; i < 10; i++) { const x = 6 + (i - s) * 10, y = 90 - (i - s) * 7 - 0.5; p.push([x, y], [x + 10, y]); } d.steps(p); for (let i = 3; i < 10; i++) { const x = 11 + (i - s) * 10, y = 89.5 - (i - s) * 7; d.ink([[x, y], [x, y - 26]], 0.9, '#8b8272'); } d.rod([[24, 54.4], [100, 1.2]], 1.6, STEEL); } },
  dance: { round: 1500, at: (u) => { const s = Math.sin(u * TAU), a = Math.max(0, s), b = Math.max(0, -s); return { ...FRONT, hip: [48 + 2.6 * s, 42.6], lean: -7 * s, foot: [[54, G - 5 * b], [42, G - 5 * a]], hand: [[mix(64, 58, a), mix(32, 12.6, a)], [mix(32, 38, b), mix(32, 12.6, b)]], elbow: [1, -1] }; }, before: (d, u) => { for (const [x, y, k] of [[18, 26, 0], [78, 20, 0.5]]) { const h = 2.4 * Math.sin((u + k) * TAU); d.disc(x, y + h, 1.9, RED, 0); d.ink([[x + 1.7, y + h], [x + 1.7, y + h - 8], [x + 5, y + h - 6]], 1.1, RED); } } },

  calf: { breathes: true, from: { hip: [42.4, 47.4], lean: 18, foot: [[26.5, G - 0.5], [53, G]], hand: [[65.6, 33], [65, 34]] }, to: { hip: [43.6, 48], lean: 20, foot: [[26.5, G - 0.5], [53, G]], hand: [[65.6, 33], [65, 34]] }, behind: (d) => wall(d, 68), before: (d) => { for (const [x, y] of [[23, 52], [21.6, 57], [26, 47.6]]) d.ink([[x, y], [x + 3.4, y + 1.6]], 1.1, RED); } },
  door: { breathes: true, from: { ...FRONT, hand: [[65.4, 17.4], [30.6, 17.4]], elbow: [1, -1], foot: [[52, G], [44, G]] }, to: { ...FRONT, hip: [48, 43], hand: [[65.4, 17.4], [30.6, 17.4]], elbow: [1, -1], foot: [[52, G + 1], [44, G - 2]] }, behind: (d) => { d.box(24, 5, 6, FLOOR - 5, STEEL); d.box(66, 5, 6, FLOOR - 5, STEEL); d.box(24, 2.6, 48, 5, STEEL); }, before: (d) => { d.arrow([[53.4, 31], [57, 30.6], [61, 31.4]]); d.arrow([[42.6, 31], [39, 30.6], [35, 31.4]]); } },
  legsup: { breathes: true, from: { ...LIE, hip: [47, 61.5], foot: [[62.6, 48.4], [61.6, 48.8]], toe: [-80, -80], hand: [[40, 57], [46, 65]], elbow: [1, -1], girth: 8.4 }, to: { ...LIE, hip: [47, 61.5], foot: [[62.6, 48.4], [61.6, 48.8]], toe: [-80, -80], hand: [[40, 54.4], [46, 65]], elbow: [1, -1], girth: 11.4 }, behind: (d) => chair(d, 54, 0), before: (d, u, j) => breath(d, turn(j.head, 0, 6), u, 0.6) },
  slowdown: { round: 2700, at: (u) => walk(u, { x: 38, long: 6, lift: 2.4, lean: 0, swing: 3, hand: 41.5, bob: 0.5 }), behind: (d, u) => { lines(d, u, 0.6); d.box(66, 40, 20, FLOOR - 40, PALE); d.ink([[62, 42], [76, 28], [90, 42]], 1.6); d.box(72, 52, 7, FLOOR - 52, RED); d.disc(20, 15, 5, '#f0c75e'); } },
};

/** Where everything is: { hip, neck, head, hand, elbow, foot, knee }, for the near side and for the far one. */
export function joints(p) {
  const neck = turn(p.hip, p.lean, BACK), nod = p.nod ?? p.lean * (Math.abs(p.lean) > 80 ? 1 : 0.6), head = turn(neck, nod, 8.6), side = (c, w) => (p.front ? [[c[0] + w, c[1]], [c[0] - w, c[1]]] : [c, c]);
  const arms = side(neck, 5.6), legs = side(p.hip, 3.2), pair = (v, s) => v || [s, s];
  return { hip: p.hip, neck, head, nod, arms, legs, hand: p.hand, foot: p.foot, toe: p.toe || [0, 0], face: p.face || 1, front: p.front, girth: p.girth || 8.4,
    elbow: p.hand.map((h, i) => bend(arms[i], h, ARM, pair(p.elbow, 1)[i])), knee: p.foot.map((f, i) => bend(legs[i], f, LEG, pair(p.knee, -1)[i])) };
}
/** The pose of a move. u from 0 to 1: from its start to its end, or once all the way round. */
export const pose = (id, u) => { const f = FIGURES[id]; if (f.at) return f.at(u); const o = { ...f.from }; for (const k of Object.keys(f.to)) o[k] = typeof f.to[k] === 'number' ? mix(f.from[k] ?? f.to[k], f.to[k], u) : Array.isArray(f.to[k]) ? at(f.from[k] || f.to[k], f.to[k], u) : f.to[k]; if (o.nod === undefined && f.from.nod === undefined) delete o.nod; return o; };
/** How far a move is after so many milliseconds. It begins with the one picture that says most, and after every round it is there again. Three seconds for every time, as on the plan. */
export function moment(id, ms) {
  const f = FIGURES[id];
  if (f.round) return (ms / f.round + 0.22) % 1;
  const p = (ms / 3000 / (f.breathes ? 1.7 : 1) + 0.5) % 1;
  return ease(Math.min(1, Math.max(0, p < 0.5 ? (p - 0.06) / 0.36 : (0.96 - p) / 0.42)));
}
/** How long somebody shows it: once, or as many rounds as fit into four and a half seconds. Nothing on the sheet moves for longer than five without being asked. */
export const lasts = (id) => { const { round: r, breathes } = FIGURES[id]; return r ? r * Math.max(1, Math.floor(4500 / r)) : 3000 * (breathes ? 1.7 : 1); };

const S = 3; // the pen is made for a big picture
function tools(pen) {
  const c = pen.ctx, big = (p) => p.map(([x, y]) => [x * S, y * S]);
  const stroke = (p, w, color) => { c.strokeStyle = color; c.lineWidth = w * S; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); };
  const d = {
    ink: (p, w = 1, color) => pen.line(big(p), w * S * 1.25, { color, taper: 0.35, amp: 1.1 }),
    /** A limb, or a bar: the same crooked line twice, once in ink and once inside of it in colour. More colours: one for each part. */
    rod: (p, w, ...colors) => {
      const all = pen.wobble(big(p).flatMap((a, i, l) => (i ? [1, 2, 3, 4].map((k) => [mix(l[i - 1][0], a[0], k / 4), mix(l[i - 1][1], a[1], k / 4)]) : [a])), 0.9, 0.05, ++pen.id + pen.boil * 31);
      stroke(all, w + 2.1, pen.ink);
      if (colors.length > 1) stroke(all.slice(4), w, colors[1]);
      stroke(colors.length > 1 ? all.slice(0, 5) : all, w, colors[0]);
    },
    box: (x, y, w, h, color) => { const p = big([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), q = p.flatMap((a, i) => { const b = p[(i + 1) % 4]; return [0, 1, 2, 3].map((k) => [mix(a[0], b[0], k / 4), mix(a[1], b[1], k / 4)]); }), all = pen.wobble([...q, q[0], q[1]], 0.9, 0.05, ++pen.id + pen.boil * 31); stroke(all, 2.1, pen.ink); c.beginPath(); all.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](a, b)); c.fillStyle = color; c.fill(); },
    disc: (x, y, r, color, line = 1.05) => { if (line) pen.dot(x * S, y * S, (r + line) * S, pen.ink); pen.dot(x * S, y * S, r * S, color); },
    arrow: (p) => { const [a, b] = p.slice(-2), t = Math.atan2(b[1] - a[1], b[0] - a[0]), wing = (k) => [b[0] - 4.4 * Math.cos(t + k), b[1] - 4.4 * Math.sin(t + k)]; d.ink(p, 1.35, RED); d.ink([wing(0.6), b], 1.35, RED); d.ink([wing(-0.6), b], 1.35, RED); },
    steps: (p) => { c.beginPath(); big(p).forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.lineTo(WIDE * S, 80 * S); c.lineTo(0, 80 * S); c.fillStyle = STEEL; c.fill(); stroke(big(p), 1.1, pen.ink); },
  };
  return d;
}

/** The head, from the side or from the front, turned with the back. In parts of its own radius. */
function drawHead(pen, j, who) {
  const c = pen.ctx, L = LOOKS[who] || LOOKS.murugan, R = 5.7 * S, line = (p, w, color) => { c.strokeStyle = color || pen.ink; c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); };
  const fill = (p, color, w = 0.17) => { c.beginPath(); spline(p, true, 0.3).forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = color; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = pen.ink; c.stroke(); } };
  c.save();
  c.translate(j.head[0] * S, j.head[1] * S); c.rotate((j.nod * Math.PI) / 180); c.scale(R * j.face, R); c.lineCap = c.lineJoin = 'round';
  const hair = L.hairColor, long = L.hair === 'bun' || L.hair === 'messy';
  if (j.front) {
    if (long) fill(L.hair === 'bun' ? [[-1.1, -0.2], [-0.95, -1], [0, -1.35], [0.95, -1], [1.1, -0.2], [0.9, 0.3], [-0.9, 0.3]] : [[-1.2, 0.7], [-1.15, -0.5], [-0.7, -1.25], [0, -1.4], [0.7, -1.25], [1.15, -0.5], [1.2, 0.7], [0, 0.9]], hair);
    if (long) fill([[-0.45, -1.25], [0, -1.8], [0.45, -1.25], [0, -1]], hair);
    fill([[-0.86, 0], [-0.8, -0.7], [0, -1.02], [0.8, -0.7], [0.86, 0], [0.6, 0.8], [0, 1.05], [-0.6, 0.8]], L.skin.base);
    if (L.hair === 'bald') for (const s of [-1, 1]) fill([[s * 0.72, -0.62], [s * 1.05, -0.5], [s * 1.02, 0.2], [s * 0.82, 0.1]], hair, 0.12);
    if (L.hair === 'cap') fill([[-0.95, -0.42], [-0.8, -1.05], [0, -1.25], [0.8, -1.05], [0.95, -0.42], [0, -0.55]], hair);
    if (long) fill([[-0.9, -0.1], [-0.75, -0.85], [0, -1.12], [0.75, -0.85], [0.9, -0.1], [0.4, -0.62], [0, -0.7], [-0.4, -0.62]], hair, 0);
    if (L.beard) fill([[-0.8, 0.15], [-0.45, 0.42], [0, 0.35], [0.45, 0.42], [0.8, 0.15], [0.62, 0.95], [0, 1.4], [-0.62, 0.95]], hair, 0.12);
    for (const s of [-1, 1]) { c.fillStyle = pen.ink; c.beginPath(); c.arc(s * 0.34, -0.12, 0.12, 0, TAU); c.fill(); if (L.specs) { c.lineWidth = 0.1; c.beginPath(); c.arc(s * 0.36, -0.12, 0.27, 0, TAU); c.stroke(); } }
    if (L.moustache) fill([[-0.55, 0.5], [0, 0.24], [0.55, 0.5], [0, 0.48]], hair, 0.1); else if (!L.beard) line([[-0.22, 0.52], [0, 0.6], [0.22, 0.52]], 0.12);
  } else {
    if (L.hair === 'messy') { fill([[-0.5, -1], [-0.55, -1.6], [0, -1.75], [0.3, -1.3], [0, -0.9]], hair); fill([[-0.4, -1.1], [-1.2, -0.6], [-1.45, 0.5], [-1.05, 1.2], [-0.5, 0.7], [0.1, 0]], hair); }
    if (L.hair === 'bun') fill([[-0.8, -0.55], [-1.5, -0.75], [-1.65, -0.1], [-1.1, 0.25], [-0.7, 0.05]], hair);
    fill([[-0.95, 0.05], [-0.8, -0.72], [0, -1.02], [0.72, -0.72], [0.86, -0.2], [1.14, 0.18], [0.86, 0.34], [0.78, 0.72], [0.3, 1], [-0.5, 0.86]], L.skin.base);
    if (L.hair === 'bald') fill([[-0.98, -0.45], [-0.62, -0.72], [-0.38, -0.3], [-0.3, 0.12], [-0.62, 0.56], [-0.98, 0.3]], hair, 0.12);
    if (L.hair === 'cap') fill([[-1.02, -0.2], [-0.95, -0.95], [0, -1.28], [0.72, -1], [0.82, -0.5], [0, -0.42]], hair);
    if (long) fill([[-1.02, 0.35], [-1, -0.6], [-0.2, -1.14], [0.55, -0.98], [0.82, -0.55], [0.2, -0.5], [-0.2, -0.1], [-0.42, 0.4]], hair, 0.12);
    if (L.beard) fill([[-0.35, 0.1], [0.3, 0.42], [0.86, 0.42], [0.9, 0.9], [0.42, 1.42], [-0.3, 0.95]], hair, 0.12);
    c.fillStyle = pen.ink; c.beginPath(); c.arc(0.48, -0.14, 0.12, 0, TAU); c.fill();
    if (L.specs) { c.lineWidth = 0.1; c.beginPath(); c.arc(0.5, -0.12, 0.29, 0, TAU); c.stroke(); line([[0.2, -0.14], [-0.4, -0.2]], 0.1); }
    if (L.moustache) fill([[0.36, 0.52], [0.82, 0.32], [1.06, 0.5], [0.72, 0.62]], hair, 0.1); else if (!L.beard) line([[0.5, 0.58], [0.76, 0.54]], 0.12);
  }
  c.restore();
}

/** Draws a move into a canvas. who: whoever shows it. u: see pose. boil: changes a few times a second, so that the line lives. */
export function drawFigure(ctx, id, who, u, boil = 0) {
  const f = FIGURES[id], j = joints(pose(id, u)), L = LOOKS[who] || LOOKS.murugan, pen = new Pen(ctx), d = tools(pen);
  pen.begin(0, boil);
  ctx.save();
  ctx.scale(ctx.canvas.width / (WIDE * S), ctx.canvas.height / (HIGH * S));
  ctx.clearRect(0, 0, WIDE * S, HIGH * S);
  if (id !== 'stairs') d.ink([[6, FLOOR + 0.4], [48, FLOOR], [90, FLOOR + 0.3]], 0.9);
  f.behind?.(d, u, j);
  const shirt = L.over === '#f6eed9' ? L.cloth : L.over, sleeve = who === 'naina' || who === 'leela' ? shirt : L.cloth, dark = 'rgba(23, 19, 15, .22)', legs = TROUSERS[who] || TROUSERS.murugan;
  const leg = (i) => { const [h, k, a] = [j.legs[i], j.knee[i], j.foot[i]], t = (j.toe[i] * Math.PI) / 180, tip = [a[0] + 4.6 * Math.cos(t), a[1] + 4.6 * Math.sin(t)]; d.rod([a, tip], 2.6, i && !j.front ? '#5b3a30' : RED); d.rod([h, k, a], 5, legs); if (i && !j.front) shade([h, k, a], 5); };
  const arm = (i) => { const p = [j.arms[i], j.elbow[i], j.hand[i]]; d.rod(p, 3.5, sleeve, who === 'naina' ? sleeve : L.skin.base); if (i && !j.front) shade(p, 3.5); if (who === 'naina') d.disc(...j.hand[i], 1.5, L.skin.base, 0.6); };
  const shade = (p, w) => { ctx.strokeStyle = dark; ctx.lineWidth = w * S; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); p.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x * S, y * S)); ctx.stroke(); };
  if (!j.front) arm(1);
  leg(1); leg(0);
  const [a, b] = [turn(j.neck, j.nod, 5), j.neck];
  d.rod([a, b], 3, L.skin.shade);
  if (j.front) { d.rod([[j.neck[0] - 3.2, j.neck[1] + 2.4], [j.hip[0] - 1.4, j.hip[1] - 0.6]], 7.5, shirt); d.rod([[j.neck[0] + 3.2, j.neck[1] + 2.4], [j.hip[0] + 1.4, j.hip[1] - 0.6]], 7.5, shirt); ctx.fillStyle = shirt; ctx.fillRect((j.hip[0] - 3) * S, (j.neck[1] + 1) * S, 6 * S, (j.hip[1] - j.neck[1]) * S); } else d.rod([turn(j.neck, j.nod + 180, 1.4), j.hip], j.girth, shirt);
  drawHead(pen, j, who);
  if (j.front) arm(1);
  f.held?.(d, j, u);
  arm(0);
  f.before?.(d, u, j);
  ctx.restore();
}

const cards = new Map(); // the pictures that are moving just now, and since when
function frame() {
  const now = performance.now();
  for (const [c, { id, who, from, forever }] of cards) {
    const ms = now - from, over = !forever && ms >= lasts(id);
    if (!c.isConnected) cards.delete(c);
    else if (over) { cards.delete(c); drawFigure(c.getContext('2d'), id, who, moment(id, 0)); } else if (ms > 0) drawFigure(c.getContext('2d'), id, who, moment(id, ms), Math.floor(now / 170));
  }
  if (cards.size) setTimeout(() => requestAnimationFrame(frame), 62); // about thirteen pictures in a second, like a cartoon
}
const start = (c, card) => { const idle = !cards.size; cards.set(c, card); if (idle) frame(); };
/** Shows a move in this canvas. play: as soon as it can be seen, after so many milliseconds. A tap shows it again. forever: until it is taken off the page. */
export function show(c, id, who, { play = false, calm = false, forever = false, seen = () => {} } = {}) {
  const px = Math.min(3, devicePixelRatio || 1), wide = c.clientWidth || WIDE;
  [c.width, c.height] = [Math.round(wide * px), Math.round((wide * px * HIGH) / WIDE)];
  drawFigure(c.getContext('2d'), id, who, moment(id, 0));
  if (calm) return;
  let wait = play, eye; // those that you see at once begin one after the other. The ones that you scroll to do not keep you waiting
  const go = (later = 0) => { eye?.disconnect(); seen(); start(c, { id, who, from: performance.now() + later, forever }); };
  c.onclick = () => go();
  if (play === false) return;
  eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) go(wait); wait = 0; }, { threshold: 0.7 });
  eye.observe(c);
}
