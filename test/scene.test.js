import test from 'node:test';
import assert from 'node:assert/strict';
import { frameFor } from '../public/js/scene.js';

// what the page inside a browser window really measures on laptops and screens, from a 720p laptop with a bookmarks bar upwards
const WINDOWS = [[1366, 768], [1366, 657], [1366, 641], [1366, 625], [1440, 789], [1440, 756], [1536, 730], [1536, 714], [1680, 939], [1920, 1080], [1920, 953], [1920, 937], [2560, 1300]];
const [HAIR, FINGERTIPS, BAR] = [218, 897, 922];

test('in an ordinary laptop window you see his hair, both hands and the bar under them', () => {
  for (const [w, h] of WINDOWS) {
    const f = frameFor(w, h);
    const y = (at) => (at - f.y) * f.k;
    const bar = Math.min(y(BAR), h - 36); // as in armrest() in main.js
    assert.ok(y(HAIR) > 12, `${w}x${h}: the hair starts at ${Math.round(y(HAIR))}`);
    assert.ok(bar - y(FINGERTIPS) > -14, `${w}x${h}: the bar at ${Math.round(bar)} lies on the fingers, they end at ${Math.round(y(FINGERTIPS))}`);
    assert.ok(bar + 26 <= h, `${w}x${h}: the bar is cut off`);
    assert.ok(f.y >= 0 && f.y * f.k + h <= 1000 * f.k + 0.5, `${w}x${h}: there is always a drawing behind everything`);
  }
});
