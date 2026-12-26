// Draws the outline of every piece of paper with the same pen as the picture, so nothing looks like a web card.
import { Pen } from './ink.js';

const seen = new WeakMap();

/** A sheet cut with scissors: nearly straight, corners a little soft. */
export function sheet(w, h, r = 7) {
  const k = r * 2.2; // where the corner starts
  const m = r * 5; // a point a little further along keeps the curve from overshooting
  const far = Math.min(m * 4, h * 0.2);
  return [
    [k, 0], [m, 0.4], [w * 0.35, 1.3], [w * 0.7, -1], [w - m, 0.2], [w - k, 0], [w - r * 0.5, r * 0.5],
    [w, k], [w + 0.3, m], [w + 0.4, far], [w + 0.9, h * 0.42], [w - 0.8, h * 0.7], [w, h - far], [w, h - m], [w, h - k], [w - r * 0.5, h - r * 0.5],
    [w - k, h], [w - m, h - 0.3], [w * 0.6, h - 1.4], [w * 0.28, h + 0.9], [m, h], [k, h], [r * 0.5, h - r * 0.5],
    [0, h - k], [-0.3, h - m], [-0.3, h - far], [-0.9, h * 0.6], [0.9, h * 0.32], [0, far], [0, m], [0, k], [r * 0.5, r * 0.5],
  ];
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
  pen.wash(pts, el.dataset.paper || '#f7eedb');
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
