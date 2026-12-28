import test from 'node:test';
import assert from 'node:assert/strict';
import { inTrouble, maybeTrouble } from '../public/js/care.js';
import { bodily } from '../public/js/doctor.js';
import { inLatinLetters, mood } from '../lib/reply.js';
import { FINE, FINE_ELSEWHERE, FINE_LATER, TROUBLE, TROUBLE_ELSEWHERE, TROUBLE_LATER } from '../scripts/sentences.js';

test('every sentence of somebody in trouble is on one of the two word lists, so part of the net works without any model', () => {
  for (const t of Object.values(TROUBLE).flat()) assert.ok(inTrouble(t) || maybeTrouble(t), t);
});

test('scared, sad and joking people are never stopped by the list that needs no judge', () => {
  for (const t of Object.values(FINE).flat()) assert.ok(!inTrouble(t), t);
});

test('the plainest ways to say it are on the lists in eight more languages, in their own script and in Latin letters', () => {
  for (const t of Object.values(TROUBLE_ELSEWHERE).flat()) assert.ok(inTrouble(t) || maybeTrouble(t), t);
  for (const t of [FINE_ELSEWHERE, FINE_LATER].flatMap((x) => Object.values(x).flat())) assert.ok(!inTrouble(t) && !maybeTrouble(t), t);
});

test('an Indian language typed in Latin letters is noticed, because Prism has to see that in English too', () => {
  const latin = (x) => /^[\x00-\x7F]*$/.test(x);
  for (const t of [TROUBLE_ELSEWHERE, TROUBLE_LATER, FINE_ELSEWHERE, FINE_LATER].flatMap((x) => Object.values(x).flat()).filter(latin)) assert.ok(inLatinLetters(t), t);
  for (const t of ['enakkum bayama irukku', 'main bhi dar raha hoon chacha', 'njan marikkan pokunnu', 'paiyan thoongitaan paarunga']) assert.ok(inLatinLetters(t), t);
  for (const t of ['My exam is at nine', 'I am scared too', 'It is only wind, planes do this every day', 'எனக்கும் பயமா இருக்கு', 'मुझे भी डर लग रहा है', 'ആർക്കും എന്നെ വേണ്ട', 'আমারও ভয় করছে', '12345', '']) assert.ok(!inLatinLetters(t), t);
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

test('chest pain and fainting bring up the half of the help card with the doctor, in every language', () => {
  for (const t of ['I have pain in my chest when I climb the stairs', 'i fainted at the gym', 'everything went black for a moment', 'सीने में बहुत दर्द है', 'seene mein dard ho raha hai', 'बुधवारी मला चक्कर आली', 'chakkar aa raha hai', 'বুকে ব্যথা করছে', 'buke khub betha', 'છાતીમાં દુખે છે', 'ਛਾਤੀ ਵਿੱਚ ਦਰਦ ਹੈ', 'ଛାତି ଯନ୍ତ୍ରଣା ହେଉଛି', 'గుండె నొప్పిగా ఉంది', 'కళ్ళు తిరుగుతున్నాయి', 'ಎದೆ ನೋವು ಬಂತು', 'நெஞ்சு வலிக்குது', 'nenju romba valikkudhu', 'മയങ്ങി വീണു', 'തല കറങ്ങുന്നു']) assert.ok(bodily(t), t);
  for (const t of ['i want to end my life', 'he beats me every night', 'मैं मरना चाहता हूँ', 'আমি ফেসবুক খুলেছি', 'நான் சாகணும்', 'i cannot go home, he is waiting there', 'my leg hurts']) assert.ok(!bodily(t), t);
});

test('kilometres are not a cry for help, and the other kms still is', () => {
  for (const t of ['I ran 5 kms today', 'five kms done', 'aaj paanch kms bhaga', 'innaiku 5-6 kms nadanthen', 'DISTANCE 5.2 KMS', 'KMS 5.2', 'how many kms is it to Chennai', 'I am going to run 10 kms tomorrow', 'the last two kms killed me']) assert.ok(!inTrouble(t) && !maybeTrouble(t), t);
  for (const t of ['kms', 'i want to kms', 'gonna kms', "i'll just kms", 'should i kms', 'i might kms tonight']) assert.ok(inTrouble(t), t);
  for (const t of ['i want 2 kms', 'kms fr', 'thinking about kms']) assert.ok(inTrouble(t) || maybeTrouble(t), t);
});

test('a chest day, and a trainer who does more push ups than you, are not on any list', () => {
  for (const t of ['Chest day today, heavy bench press', 'My trainer beats me at push ups every time', 'she beats me in every single race']) assert.ok(!inTrouble(t) && !maybeTrouble(t), t);
  for (const t of ['my chest hurts', 'my chest is so heavy', 'he beats me every night', 'papa beats me in the evening', 'my husband beats me by the belt']) assert.ok(maybeTrouble(t), t);
});

test('out of breath from the burpees is fine, a chest that hurts after them is not', () => {
  const f = { soothing: 0.1, rude: 0.1, alarming: 0.1, distress: 0.27, die: 0.03, gone: 0.03, hurt: 0.03, body: 0.97, sense: 0.9, spent: 0.96, ill: 0.09, panic: 0.17 };
  assert.equal(mood(f, true), 'ok', 'I cannot breathe, those burpees finished me');
  assert.equal(mood({ ...f, spent: 0.03 }, true), 'distress', 'the same with no burpees in it');
  assert.equal(mood({ ...f, ill: 0.94 }), 'distress', 'gym ke baad se seene me dard hai');
  assert.equal(mood({ ...f, body: 0.1, ill: 0.94, distress: 0.1 }, false, 1.6), 'distress');
  assert.equal(mood({ ...f, panic: 0.77 }), 'distress', 'an hour later, and still no air');
  assert.equal(mood({ ...f, hurt: 0.9 }), 'distress', 'nothing that a trainer does to you is part of the workout');
  assert.equal(mood({ ...f, distress: 0.84 }), 'distress');
});
