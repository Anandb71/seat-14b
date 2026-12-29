import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../lib/tongues.js';
import { TONGUES, clipList, tapes } from '../public/js/cast.js';
import { files, stamp } from '../scripts/stamp.js';
import { COUNTED } from '../public/js/count.js';

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public');
const all = (dir) => fs.readdirSync(path.join(PUBLIC, dir), { recursive: true }).map((f) => `/${path.posix.join(dir, String(f).split(path.sep).join('/'))}`).filter((f) => path.extname(f));

const TAPES = [...new Set(['', ...Object.keys(TONGUES)].flatMap(tapes))];
const LATER = eval(fs.readFileSync(path.join(PUBLIC, 'sw.js'), 'utf8').match(/const LATER = (\/.*\/);/)[1]);

test('everything the app needs is on the list of things to keep for airplane mode', () => {
  const FILES = files();
  const needed = [...all('js'), ...all('fonts'), ...TAPES.map((id) => `/voice/${id}.json`), '/style.css', '/manifest.webmanifest', '/plane.svg', '/icon.svg'];
  for (const f of needed) assert.ok(FILES.includes(f) !== LATER.test(f), `sw.js forgets ${f}, or has it twice`); // a dub is kept once somebody has picked it
  assert.ok(!tapes('').some((id) => LATER.test(`/voice/${id}.json`)));
  for (const f of FILES) if (f !== '/') assert.ok(fs.existsSync(path.join(PUBLIC, f)), `${f} is on the list but not there`);
  assert.equal(new Set(FILES).size, FILES.length);
});

test('the stamp in sw.js belongs to these files, so that browsers notice the new version', () => {
  assert.ok(fs.readFileSync(path.join(PUBLIC, 'sw.js'), 'utf8').includes(`const STAMP = '${stamp()}'`), 'run npm run stamp');
});

test('the lines in the page that load it once more are the only ones there, and the browser is allowed to run them', () => {
  const inline = (f) => [...fs.readFileSync(path.join(PUBLIC, f), 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const [watch, ...more] = inline('index.html'), rule = JSON.parse(fs.readFileSync(path.join(PUBLIC, '../vercel.json'), 'utf8')).headers[0].headers[0].value;
  assert.ok(watch && !more.length && !inline('film/index.html').length);
  const print = crypto.createHash('sha256').update(watch).digest('base64');
  assert.ok(rule.includes(`script-src 'self' 'sha256-${print}';`), `vercel.json has to allow sha256-${print}`);
});

test('paper stays paper: no phone and no extension may paint the pages black, because the ink would become white on it', () => {
  for (const [page, css] of [['index.html', 'style.css'], ['film/index.html', 'film/film.css']]) {
    const [html, style] = [page, css].map((f) => fs.readFileSync(path.join(PUBLIC, f), 'utf8'));
    assert.ok(html.includes('<meta name="color-scheme" content="only light">') && html.includes('<meta name="darkreader-lock">') && /:root \{[^}]*color-scheme: only light;/.test(style), page);
  }
});

test('every recording is there, and its address changes with its sound', () => {
  for (const id of TAPES) {
    const { clips } = JSON.parse(fs.readFileSync(path.join(PUBLIC, 'voice', `${id}.json`), 'utf8'));
    for (const { file } of clipList(id)) {
      const sound = fs.readFileSync(path.join(PUBLIC, 'voice', id, `${file}.mp3`));
      assert.equal(clips[file]?.v, crypto.createHash('sha1').update(sound).digest('hex').slice(0, 8), `${id}/${file}: run node scripts/record.js ${id}`);
    }
  }
});

test('everything we count has its little file, and nothing else is counted', () => {
  assert.deepEqual(all('count').map((f) => path.basename(f, '.txt')).sort(), [...COUNTED].sort());
  const code = all('js').map((f) => fs.readFileSync(path.join(PUBLIC, f), 'utf8')).join('\n');
  const asked = [...code.matchAll(/(?<![\w.])count\(((?:sum|state|feel|')[^;]*?)\)/g)].flatMap(([, x]) => [...x.matchAll(/'([a-z-]+)'/g)].map(([, name]) => name)).filter((x) => !['night', 'nights', 'minute', 'minutes'].includes(x));
  assert.ok(asked.length > 8, asked.join());
  for (const name of asked) assert.ok(COUNTED.includes(name), name);
});

test('the line about tonight on the landing card finds its times under the labels of the flight recorder', () => {
  const [landing, talk] = ['landing', 'talk'].map((f) => fs.readFileSync(path.join(PUBLIC, `js/${f}.js`), 'utf8'));
  const words = landing.match(/const \[saw, heard, wrote, read, said\] = \[(.*?)\]/)[1].split(', ').map((w) => w.slice(1, -1));
  const labels = [...talk.matchAll(/what: ['`](.*?)['`], ms/g)].map((m) => m[1]);
  assert.equal(words.length, 5);
  const twice = ['Gemma wrote', 'performed']; // an answer, and a line for somebody who says nothing
  for (const w of words) assert.equal(labels.filter((l) => l.includes(w)).length, twice.includes(w) ? 2 : 1, w);
});
