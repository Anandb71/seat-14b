// The small square that the camera of a phone can read (a QR code, ISO/IEC 18004). Only as much of it as we need: plain letters, at most 230 of them, and the lowest
// level of repair, because nobody spills coffee over a square on a screen. It is made here in the browser, so whatever stands in it goes to nobody.

const PARTS = [[1, 19, 7], [1, 34, 10], [1, 55, 15], [1, 80, 20], [1, 108, 26], [2, 68, 18], [2, 78, 20], [2, 97, 24], [2, 116, 30]]; // for the sizes 1 to 9: how many parts, the bytes in each of them, and the bytes that repair it
const MARKS = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46]]; // where the small eyes sit
const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => ((x * y) % 2) + ((x * y) % 3), (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2];

/** Counting in a world of 256 numbers, where nothing ever gets too large. */
const times = (a, b) => { let z = 0; for (let i = 7; i >= 0; i--) z = (z << 1) ^ ((z >> 7) * 0x11d) ^ (((b >> i) & 1) * a); return z; };
/** The bytes that bring a part back when the camera has misread some of it. */
function repair(part, n) {
  const by = Array(n).fill(0);
  by[n - 1] = 1;
  for (let i = 0, root = 1; i < n; i++, root = times(root, 2)) for (let j = 0; j < n; j++) by[j] = times(by[j], root) ^ (by[j + 1] ?? 0);
  const left = Array(n).fill(0);
  for (const b of part) { const f = b ^ left.shift(); left.push(0); by.forEach((x, i) => { left[i] ^= times(x, f); }); }
  return left;
}

/** The letters as bytes, filled up, repaired and shuffled. */
function bytes(text, [parts, each, extra]) {
  const bits = [], put = (n, long) => { for (let i = long - 1; i >= 0; i--) bits.push((n >> i) & 1); }, room = parts * each * 8;
  put(4, 4); put(text.length, 8); text.forEach((b) => put(b, 8)); put(0, Math.min(4, room - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let i = 0; bits.length < room; i++) put(i % 2 ? 17 : 236, 8);
  const all = Array.from({ length: room / 8 }, (_, i) => bits.slice(i * 8, i * 8 + 8).reduce((a, b) => a * 2 + b, 0));
  const pieces = Array.from({ length: parts }, (_, i) => all.slice(i * each, (i + 1) * each)), fix = pieces.map((p) => repair(p, extra));
  const weave = (list) => list[0].flatMap((_, i) => list.map((p) => p[i]));
  return [...weave(pieces), ...weave(fix)];
}

/** How hard it is to read: long lines of one colour, blocks, false eyes, and more dark than light. The smaller, the better. */
function trouble(m) {
  const n = m.length, lines = [...m, ...m.map((_, x) => m.map((row) => row[x]))].map((l) => l.map(Number).join(''));
  let bad = 0;
  for (const l of lines) {
    for (const [run] of l.matchAll(/0{5,}|1{5,}/g)) bad += run.length - 2;
    bad += 40 * [...`0000${l}0000`.matchAll(/(?=00001011101|10111010000)/g)].length;
  }
  for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) if (m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) bad += 3;
  return bad + 10 * Math.floor(Math.abs(m.flat().filter(Boolean).length / (n * n) - 0.5) * 20);
}

/** The square as rows of true and false. Null when it is too much text for it. */
export function square(text) {
  const letters = [...new TextEncoder().encode(text)], v = PARTS.findIndex(([parts, each]) => parts * each >= letters.length + 2) + 1;
  if (!v) return null;
  const n = 17 + 4 * v, dark = Array.from({ length: n }, () => Array(n).fill(false)), fixed = dark.map((row) => [...row]);
  const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < n && y < n) { dark[y][x] = Boolean(on); fixed[y][x] = true; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [a, b] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y < 5; y++) for (let x = -4; x < 5; x++) { const r = Math.max(Math.abs(x), Math.abs(y)); set(a + x, b + y, r !== 2 && r !== 4); } // three large eyes in the corners
  const small = MARKS[v - 1], last = small.at(-1);
  for (const a of small) for (const b of small) if (!(a === 6 && b === 6) && !(a === 6 && b === last) && !(a === last && b === 6)) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) set(a + x, b + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  if (v > 6) { // the larger ones say how large they are
    let r = v;
    for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >> 11) * 0x1f25);
    for (let i = 0, all = (v << 12) | r; i < 18; i++) { const a = n - 11 + (i % 3), b = Math.floor(i / 3); set(a, b, (all >> i) & 1); set(b, a, (all >> i) & 1); }
  }
  const sign = (mask) => { // which of the eight patterns lies over it, twice
    let r = 8 | mask;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537);
    const all = (((8 | mask) << 10) | r) ^ 0x5412, bit = (i) => (all >> i) & 1;
    for (let i = 0; i < 6; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
    set(8, n - 8, true);
  };
  sign(0);
  const all = bytes(letters, PARTS[v - 1]);
  let i = 0;
  for (let right = n - 1; right > 0; right -= 2) { // up and down in columns of two
    if (right === 6) right = 5;
    for (let k = 0; k < n; k++) for (const x of [right, right - 1]) { const y = (right + 1) & 2 ? k : n - 1 - k; if (!fixed[y][x]) { dark[y][x] = Boolean((all[i >> 3] >> (7 - (i & 7))) & 1); i++; } }
  }
  const under = (mask) => { sign(mask); return dark.map((row, y) => row.map((on, x) => (fixed[y][x] ? on : on !== (MASKS[mask](x, y) === 0)))); };
  return MASKS.map((_, mask) => under(mask)).map((m) => [trouble(m), m]).reduce((a, b) => (b[0] < a[0] ? b : a))[1];
}
