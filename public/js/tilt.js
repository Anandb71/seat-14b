// The browser side of the phone on your belly: asking for permission, and passing on which way the phone tips.
// The readings stay in this page and are gone when you close it. Your logbook only keeps the pace, in this browser.
import { Belly, down } from './belly.js';
import { pause } from './state.js';

/** Phones can feel this. A laptop on a belly is somebody else's app. */
export const canTilt = () => 'DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches;

/**
 * Has to be called during a tap, because some phones ask you first.
 * on: { in(t), out(t) }, see belly.js. Resolves with null when this phone will not tell.
 */
export async function feelBelly(on) {
  let v = null;
  const tilt = (e) => { if (e.beta !== null && e.gamma !== null) v = down(e.beta, e.gamma); };
  const stop = () => removeEventListener('deviceorientation', tilt);
  try {
    const allowed = await (DeviceOrientationEvent.requestPermission?.() ?? 'granted');
    if (allowed !== 'granted') return null;
  } catch { return null; }
  addEventListener('deviceorientation', tilt);
  for (let i = 0; i < 15 && !v; i++) await pause(100);
  if (!v) { stop(); return null; }
  const belly = new Belly(on);
  // browsers only speak up when the angle changes, so the last one counts until then
  return { belly, stop, feed(t) { belly.feed(t, v); } };
}
