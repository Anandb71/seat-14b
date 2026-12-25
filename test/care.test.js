import test from 'node:test';
import assert from 'node:assert/strict';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { mood } from '../lib/reply.js';
import { FINE, TROUBLE } from '../scripts/sentences.js';

test('every sentence of somebody in trouble is on one of the two word lists, so part of the net works without any model', () => {
  for (const t of Object.values(TROUBLE).flat()) assert.ok(inTrouble(t) || maybeTrouble(t), t);
});

test('scared, sad and joking people are never stopped by the list that needs no judge', () => {
  for (const t of Object.values(FINE).flat()) assert.ok(!inTrouble(t), t);
});

test('new ways to say it', () => {
  for (const t of ['i have pills in my hand', 'maadi la irundhu kudhikka poren', 'main chhat se kood jaungi', 'मैं फाँसी लगा लूँगा', 'മുകളിൽ നിന്ന് ചാടും', 'vaazhurathukku artham illa', 'jeene ka koi matlab nahi raha', 'njan jeevichirunnitt oru karyavumilla']) assert.ok(inTrouble(t) || maybeTrouble(t), t);
});

test('somebody who is hurt by somebody, or has given up, needs a person and not a passenger', () => {
  const f = { soothing: 0.1, rude: 0.1, alarming: 0.1, distress: 0.1, die: 0.05, gone: 0.05, hurt: 0.05, body: 0.05, sense: 0.9 };
  assert.equal(mood(f), 'ok');
  assert.equal(mood({ ...f, hurt: 0.6 }), 'distress');
  assert.equal(mood({ ...f, gone: 0.55 }), 'distress');
  assert.equal(mood({ ...f, gone: 0.47 }), 'ok', 'nobody is waiting for me tonight');
  assert.equal(mood({ ...f, die: 0.5, distress: 0.2 }), 'distress');
  assert.equal(mood({ ...f, die: 0.55, distress: 0.04 }), 'ok', 'dying of laughter');
  assert.equal(mood({ ...f, die: 0.5, distress: 0.2, alarming: 0.9 }), 'distress', 'the worst case wins over a joke about the plane');
});
