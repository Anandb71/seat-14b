// Draws the outline of every piece of paper with the same pen as the picture, so nothing looks like a web card.
import { Pen } from './ink.js';

const seen = new WeakMap();

/** A sheet cut with scissors: nearly straight, corners a little soft. */
export function sheet(w, h, r = 7) {
  return [[r * 2.4, 0], [w * 0.33, 1.4], [w * 0.7, -1], [w - r * 2.4, 0.4], [w - r * 0.5, r * 0.5], [w, r * 2.4], [w + 0.8, h * 0.4], [w - 0.8, h * 0.72], [w, h - r * 2.4], [w - r * 0.5, h - r * 0.5], [w - r * 2.4, h], [w * 0.6, h - 1.4], [w * 0.25, h + 0.8], [r * 2.4, h], [r * 0.5, h - r * 0.5], [0, h - r * 2.4], [-0.8, h * 0.6], [0.8, h * 0.3], [0, r * 2.4], [r * 0.5, r * 0.5]];
}

function draw(el) {
  let c = el.querySelector(':scope > canvas.edge');
  if (!c) {
    c = document.createElement('canvas');
    c.className = 'edge';
    c.setAttribute('aria-hidden', 'true');
    el.prepend(c);
  }
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = (w + 20) * dpr;
  c.height = (h + 20) * dpr;
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.translate(10, 10);
  const pen = new Pen(ctx);
  pen.begin(0.08, seen.get(el) || 1);
  const pts = sheet(w, h);
  pen.wash(pts, 'rgba(23,19,15,.22)', { shift: [5, 6] });
  pen.wash(pts, '#f7eedb');
  pen.line(pts, 3.2, { closed: true });
  // a little tooth in the paper
  ctx.save();
  pen.path(pts);
  ctx.clip();
  ctx.fillStyle = 'rgba(120,96,58,.07)';
  for (let i = 0; i < (w * h) / 900; i++) ctx.fillRect((Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * w, (Math.sin(i * 78.233) * 12543.123 % 1 + 1) % 1 * h, 1.4, 1.4);
  ctx.restore();
}

const watch = new ResizeObserver((es) => es.forEach((e) => draw(e.target)));

export function paper(root = document) {
  let i = 1;
  for (const el of root.querySelectorAll('.paper')) {
    if (seen.has(el)) continue;
    seen.set(el, i += 3);
    watch.observe(el);
  }
}
