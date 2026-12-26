// The small map in the air: where you took off, where you land, and how far your breaths have brought you.
// On a laptop it hangs next to the seat sign. On a phone it is the line that the water of your breath rises to.

import { mix } from './ink.js';

const RED = '#b63a26';
let plane; // the one from the ticket, see plane.svg: 48 by 24, nose to the right

/**
 * far     0 to 1, how much of the way is flown
 * type    height of the letters. Everything else follows from it
 * strong  the water has reached the line
 * lift    pixels, because the water also lifts the plane
 */
export function drawWay(c, pen, { left, right, y, from, to, far, type = 14, strong = false, lift = 0 }) {
  c.font = `700 ${type}px "B612 Mono", monospace`;
  c.textBaseline = 'middle';
  c.fillStyle = pen.ink;
  c.textAlign = 'left';
  c.fillText(from, left, y + 1);
  c.textAlign = 'right';
  c.fillText(to, right, y + 1);
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';

  const a = left + c.measureText(from).width + type * 0.6;
  const b = right - c.measureText(to).width - type * 0.6;
  const size = type / 15; // of the plane
  const x = mix(a + 18 * size, b - 18 * size, far);
  const w = strong ? 5 : 3;
  const behind = x - 14 * size;
  const ahead = x + 20 * size;
  if (behind - a > 4) pen.line([[a, y], [behind, y]], w, { raw: true, amp: 0.3, taper: 0.1 });
  const dash = type * 1.5; // counted from the far end, so that they stand still while the plane eats them
  for (let end = b; end > ahead + 3; end -= dash * 1.6) pen.line([[Math.max(ahead, end - dash), y], [end, y]], w, { color: RED, raw: true, amp: 0.3, taper: 0.1 });

  plane ??= new Path2D('M8 12.4c8-1.5 13-1.9 18.300-1.800L18.900 2.300l3.200-.3 11.400 8.500c3.500.1 7 .6 7.100 1.700.1 1.200-3.500 1.700-7.100 1.800L22.300 22l-3.300-.2 7.200-8.100c-3.600 0-7-.1-10.200-.4l-3.700 3.300-2-.1 1.700-3.700z');
  c.save();
  c.translate(x, y - lift);
  c.scale(size, size);
  c.translate(-24, -12.2);
  c.fillStyle = pen.ink;
  c.fill(plane);
  c.restore();
}
